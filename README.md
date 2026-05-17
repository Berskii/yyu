# 个人网站(简历 + 音频 AI 算法展示)

中英双语个人站。Astro 静态站,部署到 GitHub Pages:**https://berskii.github.io/yyu/**

> 这是日常唯一需要看的文档。改内容**不需要懂前端、不需要改代码**,只动 Markdown 和 `public/demos/` 里的文件。

---

## 1. 本地预览

首次:确保已装 Node 20(本项目用 `.nvmrc` 标记)。

```bash
npm install        # 只需第一次
npm run dev        # 启动开发服务器
```

浏览器打开终端里给出的地址(注意带 `/yyu/` 前缀,如 `http://localhost:4321/yyu/`)。

构建 / 本地验收:

```bash
npm run build      # 生成静态站到 dist/
npm run preview    # 本地预览构建产物
npm run check      # 类型与内容检查(应 0 errors)
```

---

## 2. 加一个算法演示(零代码)

每个算法 = **2 个 Markdown 文件(中、英)** + **放在 `public/demos/<slug>/` 的音频/数据文件**。

### 步骤

1. 想一个英文短名作 `slug`(小写连字符),如 `noise-suppression`。
2. 在 `public/demos/<slug>/` 放入预先跑好的样本文件(用你的 C 程序离线产出):
   - **处理前/后对比类**(语音增强、AEC…):`<场景>-in.wav` 和 `<场景>-out.wav`。
   - **检测结果类**(命令词、唤醒…):`<场景>.wav` 和 `<场景>.events.json`。
3. 在 `src/content/demos/` 新建两个文件:`<slug>.en.md` 和 `<slug>.zh.md`,照抄已有文件改内容即可。
4. `npm run dev` 查看,新算法会自动出现在算法列表与详情页。**不用改任何代码。**

### `events.json` 格式(检测结果类)

```json
{
  "durationSec": 3.0,
  "events": [
    { "label": "你好助手", "startSec": 0.85, "endSec": 1.52, "score": 0.98, "type": "wakeword" }
  ]
}
```

`score`、`type` 可选。`startSec/endSec` 单位为秒。

### Markdown 字段说明(看现有文件即可照改)

- `slug`:中英两个文件必须**相同**(用于关联同一算法的两种语言)。
- `category` + `categoryLabel`:列表页按 `category` 自动分组;`categoryLabel` 给中英显示名。新分类直接写,无需登记。
- `order`:数字,控制排序。
- `demoMode`:保持 `static`(本期只用静态预渲染;`api`/`wasm` 是未来在线化预留,勿改)。
- `upload`:详情页“上传试用”区配置(可不写,默认开启、单个音频上传框)。
- 文件名后缀 `.en.md` / `.zh.md` 决定语言。

### “上传试用”区(用户上传音频 → 处理 → 看结果)

每个算法详情页在静态样本下方有一个“上传试用”区。**目前没有 C 可执行程序、没有后端,所以是浏览器内“假处理”**(去低频+衰减 / 伪造检测事件),仅用于打通并演示整条通路——结果带“占位演示”标记。

配置(`upload` 字段,内容驱动,零代码):

```yaml
upload:
  enabled: true            # 不想要上传区就设 false
  inputs:                  # 上传框列表;不写则默认单个 “音频文件”
    - key: audio
      label: { en: "Audio file", zh: "音频文件" }
```

**AEC 这类双路输入**:配两个上传框区分参考信号与麦克风信号(`mic` 为待处理主信号,`ref` 为参考):

```yaml
upload:
  enabled: true
  inputs:
    - key: ref
      label: { en: "Reference signal (ref)", zh: "参考信号 (ref)" }
    - key: mic
      label: { en: "Microphone signal (mic)", zh: "麦克风信号 (mic)" }
```

**接入真实 C 算法时**:只改一个文件 `src/lib/mockProcessor.ts`(顶部注释写了后端 `api` / 浏览器 `wasm` 两种替换方式与接口契约,见 `spec.md` 第 5 节)。展示组件无需改动,因为返回结构与离线样本同构。

---

## 3. 替换简历

编辑 `src/content/resume/en.md` 与 `src/content/resume/zh.md`(结构化字段,照现有占位内容改)。
可下载 PDF 放到 `public/resume/resume-en.pdf` 和 `public/resume/resume-zh.pdf`(覆盖占位文件)。

---

## 4. 改配色 / 样式

全站配色集中在 `src/styles/global.css` 顶部的 CSS 变量(`--bg`、`--accent` 等),改这里即可全站生效。一般不需要动其它地方。

---

## 5. 部署上线

1. 仓库:`git@github.com:Berskii/yyu.git`(用户 `Berskii`,仓库 `yyu` → 网址 `https://berskii.github.io/yyu/`;如改仓库名,需同步改 `astro.config.mjs` 的 `base`,改用户名则改 `site`)。
2. 仓库 Settings → Pages → Source 选 **GitHub Actions**。
3. 推送到 `main` 分支:

   ```bash
   git remote add origin git@github.com:Berskii/yyu.git   # 仅第一次
   git push -u origin main
   ```

4. 推送后自动触发 `.github/workflows/deploy.yml` 构建并部署。在仓库 Actions 页看进度,完成后访问 https://berskii.github.io/yyu/ 。
   也可在 Actions 页手动 “Run workflow” 重新部署。

---

## 6. 日常更新(改内容后上线)

> 一句话:**改内容文件 → push 到 `main` → 自动重新部署 → 网页更新**。不用懂前端、不用碰 `.astro` 代码。

改了下面任意"内容文件"之后:

- `src/content/resume/en.md` / `zh.md`(简历文字)
- `public/resume/resume-en.pdf` / `resume-zh.pdf`(简历 PDF)
- `src/content/demos/*.md`(算法描述)
- `public/demos/<slug>/` 下的音频 / `events.json`

执行:

```bash
npm run dev        # (建议)本地先看一眼,确认没问题
git add -A
git commit -m "更新简历"
git push           # 推到 main
```

push 到 `main` 后,`.github/workflows/deploy.yml` **自动触发**:重新构建并部署到 GitHub Pages。约 1–2 分钟后刷新 https://berskii.github.io/yyu/ 即可看到更新(必要时强制刷新 / 等浏览器缓存过期)。

注意:

1. **前提**:第 5 节"Pages 源设为 GitHub Actions"只需成功配置一次,之后每次 push 都自动生效。
2. **只有推 `main` 分支**才会触发部署;其它分支 push 不影响线上。
3. **进度与成败**:在 `https://github.com/Berskii/yyu` 的 **Actions** 标签页查看;构建失败时线上保持上一个成功版本不变。
4. 建议先 `npm run dev` 本地预览再 push,避免把排版错误推上线。

---

## 7. 进阶:加一种全新的展示类型(需要改代码)

仅当某算法的效果**既不是**“处理前/后音频对比”**也不是**“检测结果+时间点”时才需要。改动收敛在 3 处:

1. `src/content.config.ts`:给 `demo` 的可辨识联合加一个新的 `demoType` 分支。
2. 新增一个展示组件(仿照 `src/components/AudioCompare.astro` 或 `DetectionPlayer.astro`)。
3. `src/components/DemoRenderer.astro`:在 switch 里注册这个新 `type`。

其余代码不受影响。未来在线化(浏览器 WASM 或后端 API)的接口契约见 `spec.md` 第 5 节与 `src/lib/demoSource.ts` 顶部注释。

---

## 目录速查

| 路径 | 作用 |
|---|---|
| `src/content/resume/` | 简历内容(en/zh) |
| `src/content/demos/` | 算法演示内容(`<slug>.en.md` / `.zh.md`) |
| `public/demos/<slug>/` | 算法样本音频与 `events.json` |
| `public/resume/` | 可下载简历 PDF |
| `src/styles/global.css` | 全站配色/样式令牌 |
| `src/components/` | 展示组件(一般不用改) |
| `astro.config.mjs` | 站点 `site`/`base`/双语配置 |
| `spec.md` | 需求与设计的单一事实来源 |
