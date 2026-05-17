---
lang: zh
slug: command-word
name: 命令词识别
tagline: 识别预定义的语音命令并标注时间点。
description: >-
  占位描述。低开销命令词识别。下方时间轴在预渲染音频上标注检测到的命令。
category: detection
categoryLabel: { en: "Detection", zh: "识别" }
order: 3
demoMode: static
demo:
  demoType: detection-result
  samples:
    - label: "“开灯”"
      audio: demos/command-word/lights-on.wav
      detectionsUrl: demos/command-word/lights-on.events.json
      keywords: ["开灯"]
---
