// 给站内路径加上部署 base 前缀(GitHub Pages 头号坑:不加会 404)。
// 用法:withBase('/resume') 或 withBase('demos/aec/x.wav')。
// 规则:内容 frontmatter 里路径写成相对(不以 / 开头)即可,这里统一拼前缀。
const BASE = import.meta.env.BASE_URL; // 形如 "/yyu/"(末尾可能带或不带 /)

export function withBase(path: string): string {
  // 外链直接返回
  if (/^https?:\/\//.test(path)) return path;
  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  const rel = path.startsWith('/') ? path : `/${path}`;
  return `${base}${rel}`;
}
