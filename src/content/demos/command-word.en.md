---
lang: en
slug: command-word
name: Command-Word Recognition
tagline: Detect predefined voice commands with timestamps.
description: >-
  Placeholder description. Low-footprint command-word recognition. The timeline
  below marks detected commands on the pre-rendered audio.
category: detection
categoryLabel: { en: "Detection", zh: "识别" }
order: 3
demoMode: static
demo:
  demoType: detection-result
  samples:
    - label: "\"lights on\""
      audio: demos/command-word/lights-on.wav
      detectionsUrl: demos/command-word/lights-on.events.json
      keywords: ["lights on"]
---
