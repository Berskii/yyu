// 懒加载 wavesurfer 并把一个 <audio> 渲染成波形。
// 仅在浏览器调用;失败时静默返回(原生 <audio> 仍可用,渐进增强)。
export async function mountWaveform(
  container: HTMLElement,
  audio: HTMLAudioElement,
  color: string,
): Promise<void> {
  try {
    const { default: WaveSurfer } = await import('wavesurfer.js');
    const ws = WaveSurfer.create({
      container,
      media: audio, // 复用现有 <audio>,共享播放状态
      height: 56,
      waveColor: 'rgba(43,38,34,0.25)',
      progressColor: color,
      cursorColor: color,
      normalize: true,
    });
    // 容器出现波形后,隐藏原生控件外观由调用方控制
    void ws;
  } catch {
    /* 加载失败:保留原生 <audio>,不报错 */
  }
}
