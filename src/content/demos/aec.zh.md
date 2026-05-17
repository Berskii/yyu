---
lang: zh
slug: aec
name: 回声消除 (AEC)
tagline: 消除麦克风拾取到的远端回声。
description: >-
  占位描述。用于全双工通话的声学回声消除。下方样本为预渲染的处理前/后对比。
category: enhancement
categoryLabel: { en: "Enhancement", zh: "增强" }
order: 2
demoMode: static
upload:
  enabled: true
  inputs:
    - key: ref
      label: { en: "Reference signal (ref)", zh: "参考信号 (ref)" }
    - key: mic
      label: { en: "Microphone signal (mic)", zh: "麦克风信号 (mic)" }
demo:
  demoType: audio-comparison
  showWaveform: true
  showSpectrogram: false
  samples:
    - label: 免提通话
      inputAudio: demos/aec/echo-call-in.wav
      outputAudio: demos/aec/echo-call-out.wav
      note: 占位样本 —— 请替换为真实录音。
---
