export const WIDTH = 1920;
export const HEIGHT = 1080;
export const BPM = 120;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const INTRO = 5;
export const SCENE_DURATION = 3 * BAR;
export const OUTRO = INTRO + 16 * SCENE_DURATION;
export const DURATION = OUTRO + 9 * BAR;

const chapters = [
  ['2023.12', 'Gemini 1.0', 'AI 开始能看、能听', [
    '聊天时，你可以把照片、录音和视频也发给 AI。', '不过，剪刀石头布的演示经过剪辑，引起了争议。',
  ]],
  ['2024.02–06', 'Gemini 1.5 Pro', '长材料里也能找细节', [
    '以前要分段贴的长资料，现在可以整份交给 AI。', '就像大海捞针，从一堆材料里找出你要的那一句。',
  ]],
  ['2024.05', 'Gemini 1.5 Flash', '日常用 AI 更便宜了', [
    '问些日常问题，可以用更快、更便宜的版本。', '它偶尔还是会胡说，比如建议在披萨里加胶水。',
  ]],
  ['2024.05–12', 'Project Astra  /  2.0 Flash', '对着镜头，就能问', [
    '把镜头转向桌面，问一句「我的眼镜在哪儿？」', '它能看桌面、记位置，你还可以随时打断。',
  ]],
  ['2024.12–2025.02', '2.0 Thinking  /  Deep Research', 'AI 开始帮你查资料', [
    '找资料要翻很多网页。这些网页，AI 可以先帮你看。', '它再整理成报告，附上出处，方便你核对。',
  ]],
  ['2025.03–05', 'Gemini 2.5 Pro', '一句话变成小游戏', [
    '你说「做个弹球游戏」，AI 就写出一版能玩的。', '那年春天，Gemini 还冲到了两张公开评测榜的第一。',
  ]],
  ['2025.05–07', 'Veo 3  /  2.5 Deep Think', 'AI 视频有了声音', [
    '海浪拍岸时有浪声，画里的人说话时有对白。', '声音可以和画面一起生成，省下后期配音的工夫。',
  ]],
  ['2025.08–10', 'Nano Banana  /  Computer Use', '既能改图，也能点网页', [
    '戴墨镜、换头盔，画里的香蕉始终是同一根。', '接着，AI 学会看屏幕、点按钮，替你操作网页。',
  ]],
  ['2025.11–12', 'Gemini 3  /  Antigravity  /  CLI', 'AI 开始分头干活', [
    '做软件得写代码、跑测试、找出哪里出了错。', 'AI 开始把这些活儿分给几个助手，再把结果合在一起。',
  ]],
  ['2026.05–09', 'Gemini 3.5 → 3.8', '对手抢走了风头', [
    '两小时的视频，AI 能自己快进，翻到你想看的那一段。', '这时别家的 AI 也在进步，聚光灯很快转了过去。',
  ]],
  ['2026.09–10', 'Gemini 4', '版本号变成了分工表', [
    '大家原本都在追下一个版本号。', '谷歌开始用化学元素起名，每一款擅长不同的活。',
  ]],
  ['2026.10.13', 'Gemini 4 Argon', '能一口气写得更长', [
    '写长报告、写长程序，AI 一次能给出更多内容。', '首发款很快交棒，开发者的请求会转给下一款。',
  ]],
  ['2026.11.10', 'Gemini 4 Carbon', '难题拆开，一步步查', [
    '遇上科学或数学难题，它可以把问题拆成几步。', '多花点时间检查每一步，再把结果拼起来。',
  ]],
  ['2026.11.12', 'Gemini 4 Hydrogen', '小动作交给快手', [
    '查资料、填表、点按钮，一件事常常有许多小步骤。', '让反应快的 AI 跑这些步骤，办事少等一会儿。',
  ]],
  ['2026.11.18', 'Gemini 4 Neon', '网页从能用到好看', [
    '一句话可以变成能点、能玩的网页，里面还有动画。', '比如眼前这只鹈鹕，骑着车就进了网页。',
  ]],
  ['2026.12', 'Orchestrator  /  Gemini 4 Live', 'AI 会分工，也更好聊了', [
    '遇到复杂任务，擅长思考的 AI 定计划，手快的动手做。', '开口对话也能少等，还能边听边翻译 70 多种语言。',
  ]],
];

export const SECTIONS = Object.freeze([
  Object.freeze({ id: 'intro', start: 0, duration: INTRO, title: '片头', date: '', index: 0 }),
  ...chapters.map(([date, title, kicker, captions], i) => Object.freeze({
    id: `scene${String(i + 1).padStart(2, '0')}`,
    start: INTRO + i * SCENE_DURATION, duration: SCENE_DURATION,
    index: i + 1, date, title, kicker, captions: Object.freeze(captions),
  })),
  Object.freeze({ id: 'outro', start: OUTRO, duration: DURATION - OUTRO, title: '元素周期表展墙', date: '', index: 17 }),
]);

export const INTRO_CAPTIONS = [
  '这是谷歌的 AI 助手 Gemini。',
  '三年里，它从跟你聊天，变成了能帮你做事的助手。',
];
export const OUTRO_CAPTIONS = [
  '三年里，AI 从回答问题，走到了看资料、做图和写程序。',
  '氢跑小任务，碳花时间解难题。',
  '氖把点子做成网页，氩擅长写长内容。',
  '现在，可以让几个各有所长的 AI 一起把一件事做完。',
];

export const CUES = Object.freeze({
  introReveal: 3, firstGate: INTRO, clap: 7.2, sonar: 13.5, io: 19.0,
  duplex: 25.0, press: 31.0, arcade: 37.0, wave: 42.0, click: 52.65,
  terminal: 55.0, winter: 61.0, fracture: 67.5, argon: 73.0, argonOff: 74.55,
  carbon: 79.5, hydrogen: 85.0, neon: 91.0, meow: 97.0,
  elements: [105.0, 107.0, 109.0, 110.0], lastChime: 117.5,
});

export function clamp(x, lo = 0, hi = 1) { return Math.min(hi, Math.max(lo, x)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function smooth(t) { const x = clamp(t); return x * x * (3 - 2 * x); }
export function easeOut(t) { return 1 - (1 - clamp(t)) ** 3; }
export function phase(t, start, end) { return clamp((t - start) / (end - start)); }
export function sectionAt(time) {
  if (time < INTRO) return SECTIONS[0];
  if (time >= OUTRO) return SECTIONS[17];
  return SECTIONS[1 + Math.floor((time - INTRO) / SCENE_DURATION)];
}
export function beatAt(time) {
  const section = sectionAt(time);
  const t = time - section.start;
  const pickup = section.index === 0 && t < 1;
  const offset = section.index === 0 ? Math.max(0, t - 1) : t;
  return { section, pickup, bar: 1 + Math.floor(offset / BAR), beat: 1 + Math.floor(offset % BAR / BEAT) };
}
export function contactTimes() {
  return SECTIONS.slice(1, 17).map(({ start }) => [start + 1, start + 3, start + 5]);
}
