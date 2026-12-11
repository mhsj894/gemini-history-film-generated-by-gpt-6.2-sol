import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { ROOT } from './serve.mjs';

const browserPaths = [
  process.env.FILM_BROWSER,
  ...[process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]
    .filter(Boolean)
    .flatMap(root => [
      join(root, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      join(root, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
    ]),
];

async function findBrowser() {
  for (const path of browserPaths.filter(Boolean)) {
    try {
      await access(path);
      return path;
    } catch {
      continue;
    }
  }
  throw new Error('Chrome or Edge was not found. Set FILM_BROWSER to its executable path.');
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url);
    const openTimeout = setTimeout(() => {
      socket.close();
      reject(new Error('Chrome DevTools WebSocket did not open'));
    }, 8000);
    const pending = new Map();
    let id = 0;
    socket.addEventListener('open', () => {
      clearTimeout(openTimeout);
      resolve({
        close: () => socket.close(),
        call(method, params = {}) {
          return new Promise((accept, fail) => {
            const current = ++id;
            const timer = setTimeout(() => {
              pending.delete(current);
              fail(new Error(`${method} exceeded its timeout`));
            }, 90_000);
            pending.set(current, { accept, fail, timer });
            socket.send(JSON.stringify({ id: current, method, params }));
          });
        },
      });
    }, { once: true });
    socket.addEventListener('message', event => {
      const { id: current, result, error } = JSON.parse(event.data);
      const task = pending.get(current);
      if (!task) return;
      pending.delete(current);
      clearTimeout(task.timer);
      if (error) task.fail(new Error(error.message));
      else task.accept(result);
    });
    socket.addEventListener('close', () => {
      for (const task of pending.values()) {
        clearTimeout(task.timer);
        task.fail(new Error('Chrome DevTools connection closed'));
      }
      pending.clear();
    });
    socket.addEventListener('error', () => {
      clearTimeout(openTimeout);
      reject(new Error(`Could not connect to ${url}`));
    }, { once: true });
  });
}

async function nativeBrowser(executable, profile, args, url) {
  const child = spawn(executable, [...args, '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], {
    windowsHide: true,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  child.on('error', () => {});
  let stderr = '';
  child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-3000); });
  let client;
  try {
    const portFile = join(profile, 'DevToolsActivePort');
    const deadline = Date.now() + 15_000;
    let port;
    while (!port && Date.now() < deadline && child.exitCode === null) {
      try {
        [port] = (await readFile(portFile, 'utf8')).trim().split(/\r?\n/);
      } catch {
        await delay(50);
      }
    }
    if (!port) throw new Error(`Chrome did not open its local DevTools port. ${stderr}`);
    const response = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(8000) });
    const target = (await response.json()).find(item => item.type === 'page');
    client = await connect(target.webSocketDebuggerUrl);
    const navigate = await client.call('Page.navigate', { url });
    if (navigate.errorText) throw new Error(navigate.errorText);
    return {
      async evaluate(fn, ...params) {
        const expression = `(${fn.toString()})(...${JSON.stringify(params)})`;
        const reply = await client.call('Runtime.evaluate', {
          expression,
          returnByValue: true,
          awaitPromise: true,
        });
        if (reply.exceptionDetails) {
          throw new Error(reply.exceptionDetails.exception?.description ?? reply.exceptionDetails.text);
        }
        return reply.result.value;
      },
      async close() {
        client.close();
        child.kill();
      },
    };
  } catch (error) {
    client?.close();
    child.kill();
    throw error;
  }
}

const puppeteer = (await import('puppeteer-core').catch(() => null))?.default;

export async function openFilm(url) {
  const executable = await findBrowser();
  const profiles = join(ROOT, '.tmp', 'browser');
  await mkdir(profiles, { recursive: true });
  const profile = await mkdtemp(join(profiles, 'capture-'));
  const args = [
    '--headless=new', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update',
    '--disable-renderer-backgrounding', '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows', '--mute-audio', '--window-size=1920,1080',
    '--force-color-profile=srgb',
  ];
  let browser;
  let page;
  try {
    if (puppeteer) {
      try {
        browser = await puppeteer.launch({
          executablePath: executable, userDataDir: profile, args,
          timeout: 15_000, protocolTimeout: 90_000,
        });
        const tab = (await browser.pages())[0] ?? await browser.newPage();
        await tab.goto(url, { waitUntil: 'domcontentloaded' });
        page = { evaluate: (fn, ...params) => tab.evaluate(fn, ...params), close: () => browser.close() };
      } catch (error) {
        await browser?.close().catch(() => {});
        console.warn(`Puppeteer startup failed. Trying direct DevTools. ${error.message}`);
      }
    }
    page ??= await nativeBrowser(executable, profile, args, url);
    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
      try {
        const ready = await page.evaluate(() => window.__film?.ready === true && Boolean(window.__film.canvas));
        if (ready) return page;
      } catch (error) {
        if (!/context was destroyed|Cannot find context/i.test(error.message)) throw error;
      }
      await delay(75);
    }
    throw new Error(`Film did not initialize at ${url}`);
  } catch (error) {
    await page?.close().catch(() => {});
    throw error;
  }
}

export async function frame(page, time, fps, type = 'image/png') {
  const data = await page.evaluate(async (seconds, rate, encoding) => {
    const film = window.__film;
    await film.renderAt(seconds, rate);
    return film.canvas.toDataURL(encoding, 0.985).split(',')[1];
  }, time, fps, type);
  return Buffer.from(data, 'base64');
}
