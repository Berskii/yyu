# 个人网站 spec

> 单一事实来源。实现遵循此文档;变更先改此文件。

## 1. 需求

- 中英双语个人网站:简历(占位内容,后续替换,可下载 PDF)+ 音频 AI 算法效果展示。
- 算法效果两种形态:音频处理前/后对比(增强、AEC…);检测结果+时间点(命令词、唤醒…)。
- 本期纯预渲染静态展示(作者本地用 C 程序跑出样本上传);预留 WASM / 后端 API 在线化接缝。
- 部署 GitHub Pages 项目页:https://berskii.github.io/yyu/ (仓库 git@github.com:Berskii/yyu.git)。
- 作者不懂前端:内容与代码分离,新增算法零代码,中文注释 + 中文 README。
- 可扩展:未来新算法只需加 Markdown + 音频文件;新输出形态有受控扩展点。

## 2. 技术栈

- Astro(静态)+ TypeScript(strict)+ Tailwind v4(@tailwindcss/vite)。
- Astro 内置 i18n:默认 en 无前缀,zh 在 /zh/。
- Content Collections + Zod:resume、demos 两个集合;demos 用 demoType 可辨识联合。
- wavesurfer.js:仅 client:visible 懒加载,渐进增强,绝不阻塞静态渲染。
- Node 20;npm;GitHub Actions 部署;site=https://berskii.github.io,base=/yyu。

## 3. 设计准则

- 内容/代码彻底分离:改内容只动 Markdown 与 public/demos/ 文件。
- category 自由字符串(非枚举);新增算法零代码;新输出形态仅在 3 处受控扩展(content.config.ts 的 demo 联合加分支、新增展示组件、DemoRenderer 注册)。
- 所有内部链接/资源经 withBase() 加 base 前缀(GitHub Pages 头号坑)。
- 视觉:左边栏+右内容布局;暖白+琥珀调设计令牌(--bg #FBF9F6 / --text #2B2622 / --sidebar-bg #F0EBE3 / --accent #C2683B / --border #E4DCCF)写入 global.css CSS 变量统一管理;按钮 8px 圆角、主实心强调/次描边,统一 .btn 类。
- 关键处中文注释;组件小而专一;可访问性(键盘可达、aria、focus 可见、JS 关闭仍可播音频)。
- 在线化接缝:demoMode 每条演示独立(static|api|wasm),组件只消费归一化 DemoResult。
- 在线化接口契约本期即定标准(不实现):前端按 inputSpec 转码归一化(默认16k/单声道/16bit WAV)→ multipart POST;响应 JSON 与离线 events.json 同构;后端薄包装 C 程序、文件路径 I/O、复用同一 JSON schema,保证预渲染与在线结果一致。

## 4. 里程碑(≤3)

- **M1 站点骨架与双语**:脚手架、配置、i18n、布局/边栏、简历页、占位内容、可本地跑通双语路由。
- **M2 算法演示与扩展性**:内容 schema、DemoRenderer、AudioCompare、DetectionPlayer、算法索引/详情页、占位音频跑通两种形态、扩展点文档化。
- **M3 部署与交付**:GitHub Actions 上线、base 路径全量核验、中文 README、最终双语线上验收。

## 4b. 在线上传试用(已实现:假处理打通通路)

- 算法详情页在静态预渲染样本下方增加“上传试用”区:用户上传音频 → 处理 → 展示结果。
- 现状无 C 可执行程序、无后端、纯静态站,故用浏览器内**假处理**(`src/lib/mockProcessor.ts`)打通整条 UI/数据通路;它是未来接真实算法的**唯一替换点**(替换为 `api` fetch 或 `wasm` 调用,组件零改动,因返回结构与离线样本同构)。
- 假处理行为:audio-comparison 类对主信号做无害变换(去低频+衰减)产出“处理后”;detection 类按音频时长伪造检测事件。
- 上传框内容驱动,零代码可调:schema `upload.inputs`(key + 中英 label),默认单路 `audio`。
- **AEC 特殊**:两路输入,用 `ref`(参考信号)与 `mic`(麦克风信号)两个上传框区分;`mic` 为待处理主信号,`ref` 为参考。其余算法单路。
- 真实算法接入即按下方第 5 节契约,把 mockProcessor 的处理体换成 api/wasm 实现。

## 5. 在线化接口契约(标准交互 —— 本期定标准,不实现)

### 边界一:前端 ↔ 后端(HTTP)

- `POST <apiEndpoint>`,跨域 → 后端开 CORS(允许站点 origin、POST、Content-Type)。
- 请求 `multipart/form-data`:`audio`(二进制)、`algorithm`(slug)、`options`(可选 JSON 字符串)。
- 前端按演示 `inputSpec` 用 Web Audio API 转码归一化(默认 16kHz/单声道/16-bit PCM WAV,≤ maxDurationSec)后再上传;不符后端返回 415。
- 响应 `application/json`,与静态样本同构:
  - audio-comparison:`{ "type":"audio-comparison", "outputAudioUrl", "inputAudioUrl?", "meta" }`(或 outputAudioBase64 兜底)。
  - detection-result:`{ "type":"detection-result", "durationSec", "events":[{label,startSec,endSec,score,type}] }`,与离线 `<name>.events.json` schema 完全一致。
- 状态码:200/400/413/415/422/504;错误体 `{ "error": { "code","message" } }`。
- 时延:同步;预留可选 `202 + {jobId}` + `GET <apiEndpoint>/jobs/{jobId}` 轮询。

### 边界二:后端 ↔ C 算法

- 后端薄包装,命令行参数传 I/O 路径:`algo <in.wav> <out.wav>`,或 detection 类 `algo <in.wav> <out.events.json>`。优先文件路径而非 stdin/stdout。
- 输出:audio 类产出 out.wav;detection 类产出 out.events.json(复用与离线预渲染完全相同的 JSON schema)。
- 隔离:每请求独立临时目录、超时杀进程、用后即删、限制并发。
- 一致性:离线预渲染与未来在线后端调用同一 C 二进制、同一 I/O 与 JSON schema。
