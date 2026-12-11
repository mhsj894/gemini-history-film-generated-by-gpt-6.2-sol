# Gemini 进化史：从 1.0 到元素周期表

119 秒的原生 Canvas 2D 短片。每一幕从一件观众熟悉的事讲起，比如翻资料、找眼镜、做游戏，然后交代当时的模型和日期。片头、16 幕和片尾共用 120 BPM 时间轴。

转场在强拍前铺开，在强拍中心交接。光轨带出下一幕，时间线持续推进，字幕单独淡入淡出。香蕉四格板随手势向左离场，低谷与翻牌之间用短暂压暗衔接。

## 播放

- **[在线交互播放](https://mhsj894.github.io/gemini-history-film-generated-by-gpt-6.2-sol/)** · 打开网页点击播放，无需下载
- [高清成片](https://github.com/mhsj894/gemini-history-film-generated-by-gpt-6.2-sol/releases/download/v1.0.0/gemini-history.mp4)
- [离线交互预览](https://github.com/mhsj894/gemini-history-film-generated-by-gpt-6.2-sol/releases/download/v1.0.0/gemini-history-preview.html)
- [全片三节拍接触表](https://github.com/mhsj894/gemini-history-film-generated-by-gpt-6.2-sol/releases/download/v1.0.0/contact-sheet.png)
- [渲染报告](https://github.com/mhsj894/gemini-history-film-generated-by-gpt-6.2-sol/releases/download/v1.0.0/gemini-history-render.json) · [像素哈希核验](https://github.com/mhsj894/gemini-history-film-generated-by-gpt-6.2-sol/releases/download/v1.0.0/frame-check.json)
- [逐幕制作简报](briefs/README.md)

用 Chrome 或 Edge 直接打开离线 HTML。开发时可运行 `npm run server` 并打开 [本地交互预览](http://127.0.0.1:4173/)。底部可播放、暂停、拖动进度、逐帧查看或直接跳幕。首次播放会先合成配乐。空格控制播放，左右方向键逐帧查看。右侧可切换预览帧率。

## 重渲染

使用 Node 20.10+ 和已安装的 Chrome 或 Edge。工具自动选择可用的 FFmpeg 编码器。也可通过 `FILM_BROWSER` 或 `FILM_FFMPEG` 指定可执行文件。

```powershell
npm ci --cache .tmp/npm
npm run check
npm run sheet -- --thumb-width 480
npm run shot -- --time 80.65 --out out/stills/scene13.png
npm run render
npm run render -- --fps 60
node tools/standalone.mjs
```

默认成片写入 `out/gemini-history.mp4`，60 fps 版写入 `out/gemini-history-60fps.mp4`。`render` 按六秒区间并发生成视频并合入音轨。`encode` 可用同样的参数从已有区间缓存重新封装。使用 `--start` 和 `--duration` 可验证短段。

`src/beat/timeline.mjs` 定义画面、声音和导出的时长与节拍。`audio/synth.mjs` 离线生成统一的 48 kHz 立体声 Float32 PCM，预览读入 Web Audio，导出写成浮点 WAV 交给 FFmpeg。全部画面与音效均由代码绘制或合成，文字使用系统字体。

## 史料口径

胶片与红针用来说明 AI 从长资料里查找细节。价格、发布状态与测试成绩按对应时期、产品和模型版本表述。模拟调用次数、终端状态、示意走势及场记笑点用于叙事。 [Gemini 1.5 技术报告](https://storage.googleapis.com/cloud-samples-data/generative-ai/pdf/2403.05530.pdf#page=9) · [Gemini 1.5 Flash 更新](https://developers.googleblog.com/en/gemini-15-flash-updates-google-ai-studio-gemini-api/)

Argon 的 12 月 15 日场景展示 API 转接 Carbon。Live 的 0.39 秒标示首段音频延迟，70 多种语言归于 Live Translate。 [Argon 规格](https://aistudio.google.com/docs/models/gemini-4-argon) · [Live 发布](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/) · [Orchestrator 发布](https://antigravity.google/blog/gemini-4-hydrogen-in-google-antigravity/)
