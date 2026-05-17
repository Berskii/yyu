---
lang: en
slug: aec
name: Acoustic Echo Cancellation
tagline: Remove the far-end echo picked up by the microphone.
description: >-
  Placeholder description. Acoustic echo cancellation for full-duplex calls.
  Samples below are pre-rendered (before/after).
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
    - label: Speakerphone call
      inputAudio: demos/aec/echo-call-in.wav
      outputAudio: demos/aec/echo-call-out.wav
      note: Placeholder sample — replace with a real recording.
---
