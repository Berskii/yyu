// i18n 辅助:从 URL 取语言、取翻译函数、生成带语言前缀的站内路径。
import { ui, defaultLang, type Lang, type UIKey } from './ui';

const BASE = import.meta.env.BASE_URL;

function baseNoSlash(): string {
  return BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
}

// 从当前 URL 判断语言:/yyu/zh/... → zh,否则 en(默认无前缀)
export function getLangFromUrl(url: URL): Lang {
  const path = url.pathname.replace(baseNoSlash(), '');
  const seg = path.split('/').filter(Boolean)[0];
  return seg === 'zh' ? 'zh' : defaultLang;
}

// 取翻译函数:t('nav.home')
export function useTranslations(lang: Lang) {
  return function t(key: UIKey): string {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

// 生成站内路径(已含 base + 语言前缀)。
// localizePath('/resume', 'zh') → /yyu/zh/resume ; ('/resume','en') → /yyu/resume
export function localizePath(path: string, lang: Lang): string {
  const rel = path.startsWith('/') ? path : `/${path}`;
  const langPrefix = lang === defaultLang ? '' : `/${lang}`;
  return `${baseNoSlash()}${langPrefix}${rel === '/' ? '' : rel}` || '/';
}

// 取“另一种语言下的同一页面”路径,供语言切换用。
export function switchLangPath(url: URL, target: Lang): string {
  const stripped = url.pathname
    .replace(baseNoSlash(), '')
    .replace(/^\/(zh)(?=\/|$)/, ''); // 去掉已有语言前缀
  const route = stripped === '' ? '/' : stripped;
  return localizePath(route, target);
}
