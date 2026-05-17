---
lang: zh
slug: wakeup
name: 语音唤醒
tagline: 低功耗常开唤醒词检测。
description: >-
  占位描述。常开唤醒词引擎。下方时间轴在预渲染音频上标注检测到的唤醒词。
category: detection
categoryLabel: { en: "Detection", zh: "识别" }
order: 4
demoMode: static
demo:
  demoType: detection-result
  samples:
    - label: "“你好助手”"
      audio: demos/wakeup/hey-assistant.wav
      detectionsUrl: demos/wakeup/hey-assistant.events.json
      keywords: ["你好助手"]
---
