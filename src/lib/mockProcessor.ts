// ============================================================================
// 假处理器(MOCK)—— 打通“上传 → 处理 → 返回结果”整条通路。
//
// 现状:没有 C 可执行程序、没有后端,GitHub Pages 是纯静态站。
// 这里在浏览器内做“假处理”验证 UI/数据通路;它就是未来接真实算法的【唯一替换点】。
//
// 接真实算法时怎么改(契约见 spec.md 第 5 节 / demoSource.ts 顶部注释):
//   - 后端方案(demoMode='api'):把下面 process* 内的“假处理”换成
//       const fd = new FormData();
//       fd.append('algorithm', slug);
//       for (const [k,f] of Object.entries(inputs)) fd.append(k, f);
//       const r = await fetch(apiEndpoint, { method:'POST', body: fd });
//     再把响应 JSON 映射成下面的返回结构(结构已与离线样本同构)。
//   - 浏览器方案(demoMode='wasm'):把“假处理”换成调用 Emscripten 模块。
//   组件不需要改动,因为返回结构保持不变。
// ============================================================================

export interface AudioCompareResult {
  kind: 'audio-comparison';
  inputUrl: string; // 处理前(用户上传)
  outputUrl: string; // 处理后(假处理产出)
}
export interface DetectionResultData {
  kind: 'detection-result';
  audioUrl: string;
  durationSec: number;
  events: { label: string; startSec: number; endSec: number; score: number }[];
}
export type ProcessResult = AudioCompareResult | DetectionResultData;

function ac(): AudioContext {
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new Ctor();
}

async function decode(file: File): Promise<AudioBuffer> {
  const buf = await file.arrayBuffer();
  const ctx = ac();
  try {
    return await ctx.decodeAudioData(buf);
  } finally {
    void ctx.close();
  }
}

// AudioBuffer → 16-bit PCM WAV Blob
function encodeWav(buffer: AudioBuffer): Blob {
  const numCh = buffer.numberOfChannels;
  const sr = buffer.sampleRate;
  const frames = buffer.length;
  const interleaved = new Float32Array(frames * numCh);
  for (let ch = 0; ch < numCh; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < frames; i++) interleaved[i * numCh + ch] = data[i];
  }
  const bytesPerSample = 2;
  const dataSize = interleaved.length * bytesPerSample;
  const out = new DataView(new ArrayBuffer(44 + dataSize));
  const wstr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) out.setUint8(off + i, s.charCodeAt(i));
  };
  wstr(0, 'RIFF');
  out.setUint32(4, 36 + dataSize, true);
  wstr(8, 'WAVE');
  wstr(12, 'fmt ');
  out.setUint32(16, 16, true);
  out.setUint16(20, 1, true);
  out.setUint16(22, numCh, true);
  out.setUint32(24, sr, true);
  out.setUint32(28, sr * numCh * bytesPerSample, true);
  out.setUint16(32, numCh * bytesPerSample, true);
  out.setUint16(34, 16, true);
  wstr(36, 'data');
  out.setUint32(40, dataSize, true);
  let off = 44;
  for (let i = 0; i < interleaved.length; i++, off += 2) {
    const s = Math.max(-1, Math.min(1, interleaved[i]));
    out.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([out.buffer], { type: 'audio/wav' });
}

// 占位“处理”:做一个明显但无害的变换(衰减 + 轻微高通去低频嗡声),
// 让“处理后”与“处理前”可听出差别,以此证明通路连通。真实算法替换此函数体即可。
function fakeProcess(buffer: AudioBuffer): AudioBuffer {
  const ctx = ac();
  const out = ctx.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const src = buffer.getChannelData(ch);
    const dst = out.getChannelData(ch);
    let prev = 0;
    for (let i = 0; i < src.length; i++) {
      const hp = src[i] - prev; // 一阶差分:去直流/低频
      prev = src[i];
      dst[i] = hp * 0.6; // 衰减
    }
  }
  void ctx.close();
  return out;
}

/** audio-comparison 类:对主信号做假处理,返回前/后两个可播 URL。 */
export async function processAudioComparison(
  primary: File,
): Promise<AudioCompareResult> {
  const decoded = await decode(primary);
  const processed = fakeProcess(decoded);
  return {
    kind: 'audio-comparison',
    inputUrl: URL.createObjectURL(primary),
    outputUrl: URL.createObjectURL(encodeWav(processed)),
  };
}

/** detection 类:解析时长后伪造检测事件,返回音频与事件。 */
export async function processDetection(
  file: File,
  keyword: string,
): Promise<DetectionResultData> {
  const decoded = await decode(file);
  const dur = decoded.duration || 3;
  // 伪造 1~2 个事件,位置随时长分布
  const events = [
    { label: keyword || 'detected', startSec: +(dur * 0.25).toFixed(2), endSec: +(dur * 0.25 + 0.5).toFixed(2), score: 0.93 },
  ];
  if (dur > 4) {
    events.push({
      label: keyword || 'detected',
      startSec: +(dur * 0.7).toFixed(2),
      endSec: +(dur * 0.7 + 0.5).toFixed(2),
      score: 0.88,
    });
  }
  return {
    kind: 'detection-result',
    audioUrl: URL.createObjectURL(file),
    durationSec: +dur.toFixed(2),
    events,
  };
}
