// 演示数据适配层(接缝)。组件只消费这里归一化出的 DemoResult,
// 与“数据从哪来”(静态样本 / 后端 API / 浏览器 WASM)解耦。
//
// 本期只实现 static。未来在线化时,只需补 api / wasm 两个分支,
// 返回相同的 DemoResult 形状,展示组件(AudioCompare / DetectionPlayer)零改动。
//
// ===========================================================================
// 在线化接口契约(标准交互 —— 本期定标准,api/wasm 未实现)
// ---------------------------------------------------------------------------
// 边界一:前端 ↔ 后端(demoMode==='api')
//   POST <apiEndpoint>  Content-Type: multipart/form-data
//     audio     : 音频文件(二进制)
//     algorithm : 演示 slug
//     options   : 可选 JSON 字符串(算法参数)
//   前端上传前必须按 entry.data.inputSpec 用 Web Audio API 转码归一化
//     (默认 16kHz / 单声道 / 16-bit PCM WAV,时长 ≤ maxDurationSec)。
//   响应 application/json,与静态样本同构:
//     audio-comparison : { type, outputAudioUrl, inputAudioUrl?, meta? }
//     detection-result : { type, durationSec, events:[{label,startSec,endSec,score?,type?}] }
//   状态码:200 / 400 / 413 / 415 / 422 / 504;错误体 { error:{ code,message } }。
//   慢算法预留异步:202 + { jobId } → GET <apiEndpoint>/jobs/{jobId} 轮询(本期组件按同步实现)。
//
// 边界二:后端 ↔ C 算法(后端实现约定,前端不关心细节)
//   薄包装,命令行传 I/O 路径:audio 类 `algo <in.wav> <out.wav>`,
//   detection 类 `algo <in.wav> <out.events.json>`。out.events.json 复用与
//   离线预渲染完全相同的 schema(见 DetectionEventsSchema),保证两端一致。
// ===========================================================================
import { z } from 'astro:content';
import type { CollectionEntry } from 'astro:content';
import { withBase } from './withBase';

// 检测事件 JSON 的 schema(离线 <name>.events.json 与未来在线响应同构)
export const DetectionEventsSchema = z.object({
  durationSec: z.number(),
  events: z
    .array(
      z.object({
        label: z.string(),
        startSec: z.number(),
        endSec: z.number(),
        score: z.number().optional(),
        type: z.string().optional(),
      }),
    )
    .default([]),
});
export type DetectionEvents = z.infer<typeof DetectionEventsSchema>;

// ---- 归一化结果:组件唯一消费的形状 ----
export interface AudioComparisonSample {
  label: string;
  inputUrl: string;
  outputUrl: string;
  note?: string;
}
export interface DetectionSample {
  label: string;
  audioUrl: string;
  detectionsUrl: string; // 组件 fetch 后用 DetectionEventsSchema 校验
  keywords: string[];
}
export type DemoResult =
  | {
      type: 'audio-comparison';
      samples: AudioComparisonSample[];
      showWaveform: boolean;
      showSpectrogram: boolean;
    }
  | { type: 'detection-result'; samples: DetectionSample[] };

type DemoEntry = CollectionEntry<'demos'>;

// 静态模式:把 frontmatter 里(相对 base 的)路径解析为可访问 URL。
function fromStatic(entry: DemoEntry): DemoResult {
  const d = entry.data.demo;
  if (d.demoType === 'audio-comparison') {
    return {
      type: 'audio-comparison',
      showWaveform: d.showWaveform,
      showSpectrogram: d.showSpectrogram,
      samples: d.samples.map((s) => ({
        label: s.label,
        inputUrl: withBase(s.inputAudio),
        outputUrl: withBase(s.outputAudio),
        note: s.note,
      })),
    };
  }
  return {
    type: 'detection-result',
    samples: d.samples.map((s) => ({
      label: s.label,
      audioUrl: withBase(s.audio),
      detectionsUrl: withBase(s.detectionsUrl),
      keywords: s.keywords,
    })),
  };
}

/**
 * 取某个演示的归一化结果。
 * @param entry     demos 集合条目
 * @param _userInput 未来 api/wasm 模式下用户上传的音频(本期未用)
 */
export async function getDemoResult(
  entry: DemoEntry,
  _userInput?: Blob,
): Promise<DemoResult> {
  switch (entry.data.demoMode) {
    case 'static':
      return fromStatic(entry);
    case 'api':
      // 未来实现:按上方“边界一”契约 POST entry.data.apiEndpoint,
      // 把响应映射为 DemoResult 并返回。
      throw new Error('demoMode "api" 尚未实现(接缝已预留,见本文件顶部契约)');
    case 'wasm':
      // 未来实现:加载 entry.data.wasmModule(Emscripten 产物),
      // 在浏览器内处理 _userInput,产出与静态同构的 DemoResult。
      throw new Error('demoMode "wasm" 尚未实现(接缝已预留)');
  }
}
