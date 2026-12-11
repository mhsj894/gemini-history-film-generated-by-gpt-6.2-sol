import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(root, 'out/gemini-history-preview.html');
const htmlEntry = resolve(root, 'index.html');
const html = await readFile(htmlEntry, 'utf8');
const styleTag = /<link rel="stylesheet" href="([^"]+)">/;
const scriptTag = /<script type="module" src="([^"]+)"><\/script>/;
const style = html.match(styleTag)?.[1];
const entry = html.match(scriptTag)?.[1];
if (!style || !entry) throw new Error('The HTML entry must declare one stylesheet and one module entry.');

const statements = [];
const modules = new Map();
const stack = new Set();
const quoted = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const importStatements = code =>
  [...code.matchAll(/^[ \t]*import(?:[ \t]+(?<binding>[^'";\r\n]+?)[ \t]+from)?[ \t]*(["'])(?<path>[^"'\r\n]+)\2[ \t]*;?/dgm)];

function localFile(from, name) {
  if (!name.startsWith('./') && !name.startsWith('../')) {
    throw new Error(`Only relative project dependencies are supported (${name}).`);
  }
  const file = resolve(dirname(from), name);
  const location = relative(root, file);
  if (location === '..' || location.startsWith(`..${sep}`) || isAbsolute(location)) {
    throw new Error(`Module dependency is outside the project (${name}).`);
  }
  return file;
}

// A file-origin module worker cannot portably load separate Blob modules.
// Keep its smaller named-import graph in a single Blob with isolated scopes.
async function workerURL(entryFile) {
  const scopes = [];
  const namespaces = new Map();
  async function scope(file, parents) {
    if (parents.includes(file)) throw new Error(`Cyclic worker dependency at ${relative(root,file)}.`);
    if (namespaces.has(file)) return namespaces.get(file);
    let code = await readFile(file, 'utf8');
    for (const statement of importStatements(code)) {
      const {binding,path} = statement.groups;
      if (!/^\{[\w\s,$]+\}$/.test(binding)) {
        throw new Error(`Expected a named worker import in ${relative(root,file)}.`);
      }
      const dependency = await scope(localFile(file,path), [...parents,file]);
      code = code.replace(statement[0], () => `const ${binding} = ${dependency};`);
    }
    const exports = [];
    code = code.replace(/^export (?=(?:const|let|function|class) ([\w$]+))/gm, (_, name) => {
      exports.push(name);
      return '';
    });
    const id = `scope${scopes.length}`;
    scopes.push(`const ${id} = (() => {\n${code}\nreturn { ${exports.join(', ')} };\n})();`);
    namespaces.set(file, id);
    return id;
  }

  await scope(entryFile, []);
  const id = `m${statements.length}`;
  statements.push(`  const ${id} = URL.createObjectURL(new Blob([${quoted(scopes.join('\n'))}], {type: 'text/javascript'}));`);
  return id;
}

async function moduleURL(file) {
  if (stack.has(file)) throw new Error(`Cyclic module dependency at ${relative(root, file)}.`);
  if (modules.has(file)) return modules.get(file);
  stack.add(file);
  const code = await readFile(file, 'utf8');
  const imports = importStatements(code);
  const workerURLs = [...code.matchAll(/new Worker\(\s*new URL\(\s*(["'])(?<path>[^"'\r\n]+)\1\s*,\s*import\.meta\.url\s*\)\s*,\s*\{\s*type\s*:\s*["']module["']\s*\}\s*\)/dg)];
  const references = [
    ...imports.map(match => ({
      name: match.groups.path,
      start: match.indices.groups.path[0]-1,
      end: match.indices.groups.path[1]+1,
    })),
    ...workerURLs.map(match => ({
      name: match.groups.path,
      start: match.indices[0][0],
      end: match.indices[0][1],
      worker: true,
    })),
  ].sort((a,b) => a.start-b.start);

  const segments = [];
  let cursor = 0;
  for (const {name,start,end,worker} of references) {
    const target = localFile(file, name);
    const dependency = await (worker ? workerURL(target) : moduleURL(target));
    const url = `JSON.stringify(${dependency})`;
    segments.push(quoted(code.slice(cursor, start)), worker ? `'new Worker(' + ${url} + ')'` : url);
    cursor = end;
  }
  segments.push(quoted(code.slice(cursor)));
  const id = `m${statements.length}`;
  statements.push(`  const ${id} = URL.createObjectURL(new Blob([${segments.join(', ')}], {type: 'text/javascript'}));`);
  modules.set(file, id);
  stack.delete(file);
  return id;
}

const css = await readFile(localFile(htmlEntry, style), 'utf8');
if (/\b(?:url\s*\(|@import\b)/i.test(css)) throw new Error('The stylesheet must be self-contained.');
const entryURL = await moduleURL(localFile(htmlEntry, entry));
const bootstrap = [
  '<script type="module">',
  ...statements,
  `  await import(${entryURL});`,
  '</script>',
].join('\n');
const standalone = html
  .replace(styleTag, () => `<style>\n${css}\n  </style>`)
  .replace(scriptTag, () => bootstrap);
await mkdir(dirname(out), {recursive:true});
await writeFile(out, standalone, 'utf8');
console.log(out);
