// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// 站点配置。部署为 GitHub Pages 项目页:https://berskii.github.io/yyu/
// site = 域名根(用户 Berskii → berskii.github.io);base = 仓库子路径(仓库名 yyu)。
// 重要:站内所有链接/资源路径必须经 src/lib/withBase.ts 的 withBase() 加上 base 前缀,
// 否则在 GitHub Pages 上会 404(头号坑)。
export default defineConfig({
  site: 'https://berskii.github.io',
  base: '/yyu',
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'en', // 默认语言 en,无前缀(/);中文在 /zh/ 下
    locales: ['en', 'zh'],
    routing: { prefixDefaultLocale: false },
  },
  vite: { plugins: [tailwindcss()] },
});
