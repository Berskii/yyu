// 内容模型:两个集合 resume(简历)与 demos(算法演示)。
// 关键设计:
//  - 内容与代码分离:加/改算法只动 src/content/demos/*.md 与 public/demos/<slug>/。
//  - category 是自由字符串(非枚举):新增算法分类零代码改动。
//  - demo 用 demoType 可辨识联合:决定渲染哪个展示组件(见 DemoRenderer)。
//  - demoMode(static|api|wasm):未来在线化按算法独立开关,本期只用 static。
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const localeEnum = z.enum(['en', 'zh']);

// ---- 简历 ----
const resume = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/resume' }),
  schema: z.object({
    lang: localeEnum,
    fullName: z.string(),
    title: z.string(),
    summary: z.string(),
    email: z.string().email().optional(),
    location: z.string().optional(),
    links: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
    pdfUrl: z.string().optional(), // 相对 base,如 resume/resume-en.pdf
    experience: z
      .array(
        z.object({
          role: z.string(),
          org: z.string(),
          start: z.string(),
          end: z.string().default('Present'),
          bullets: z.array(z.string()).default([]),
        }),
      )
      .default([]),
    skills: z.array(z.string()).default([]),
    education: z
      .array(z.object({ degree: z.string(), school: z.string(), year: z.string() }))
      .default([]),
  }),
});

// ---- 演示输出形态一:音频处理前/后对比(增强、AEC、降噪…）----
const audioComparison = z.object({
  demoType: z.literal('audio-comparison'),
  samples: z
    .array(
      z.object({
        label: z.string(),
        inputAudio: z.string(), // demos/<slug>/<name>-in.wav
        outputAudio: z.string(), // demos/<slug>/<name>-out.wav
        note: z.string().optional(),
      }),
    )
    .min(1),
  showWaveform: z.boolean().default(true),
  showSpectrogram: z.boolean().default(false),
});

// ---- 演示输出形态二:检测结果 + 时间点(命令词、唤醒、VAD…）----
const detectionResult = z.object({
  demoType: z.literal('detection-result'),
  samples: z
    .array(
      z.object({
        label: z.string(),
        audio: z.string(), // demos/<slug>/<name>.wav
        detectionsUrl: z.string(), // demos/<slug>/<name>.events.json
        keywords: z.array(z.string()).default([]),
      }),
    )
    .min(1),
});

// ---- 算法演示 ----
const demos = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: './src/content/demos',
    // 同一算法的 <slug>.en.md 与 <slug>.zh.md 若按文件名都会得到相同 id 而互相覆盖。
    // 用 slug+lang 生成唯一 id(保持内容平铺在一个文件夹,便于维护)。
    generateId: ({ data }) => `${data.slug}-${data.lang}`,
  }),
  schema: z.object({
    lang: localeEnum,
    slug: z.string(), // 跨语言共享 id(同一算法的中英文用同一个 slug)
    name: z.string(),
    tagline: z.string(),
    description: z.string(),
    category: z.string(), // 自由字符串(非枚举):新增算法零代码
    categoryLabel: z.object({ en: z.string(), zh: z.string() }).optional(),
    order: z.number().default(0),
    coverImage: z.string().optional(),
    // ---- 未来在线化接缝(本期只用 'static',勿改其它)----
    demoMode: z.enum(['static', 'api', 'wasm']).default('static'),
    apiEndpoint: z.string().url().optional(), // demoMode==='api' 时用
    wasmModule: z.string().optional(), // demoMode==='wasm' 时用
    apiMaxUploadMb: z.number().default(10),
    // 该算法要求的输入音频规格;未来在线化时前端按此转码后再上传
    inputSpec: z
      .object({
        sampleRate: z.number().default(16000),
        channels: z.number().default(1),
        bitDepth: z.number().default(16),
        format: z.enum(['wav']).default('wav'),
        maxDurationSec: z.number().default(30),
      })
      .default({}),
    // ---- 在线上传试用(内容驱动,零代码可调每个算法的上传框)----
    // enabled: 是否在详情页显示“上传试用”区。
    // inputs:  上传框列表。默认单路 audio;AEC 设为 ref + mic 两路。
    //   key 仅作标识(audio/ref/mic);label 是中英显示名。
    upload: z
      .object({
        enabled: z.boolean().default(true),
        inputs: z
          .array(
            z.object({
              key: z.string(),
              label: z.object({ en: z.string(), zh: z.string() }),
            }),
          )
          .default([{ key: 'audio', label: { en: 'Audio file', zh: '音频文件' } }]),
      })
      .default({}),
    // ---- 可辨识联合:决定渲染哪个展示组件 ----
    demo: z.discriminatedUnion('demoType', [audioComparison, detectionResult]),
  }),
});

export const collections = { resume, demos };
