// @ts-check
import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// 사이트맵에 적을 "최근 수정일". 칼럼은 글 파일의 고친 날짜(updated), 없으면 쓴 날짜(date)를 쓴다.
// 모든 페이지를 올린 날로 적으면 검색엔진이 날짜를 믿지 않게 되므로, 실제 날짜를 아는 페이지만 적는다.
const dir = new URL('./src/content/columns/', import.meta.url);
/** @type {Record<string, string>} */
const columnDates = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
  const front = readFileSync(new URL(f, dir), 'utf8').split(/^---\s*$/m)[1] ?? '';
  /** @param {string} k */
  const pick = (k) => front.match(new RegExp(`^${k}:\\s*["']?(\\d{4}-\\d{2}-\\d{2})`, 'm'))?.[1];
  const date = pick('updated') ?? pick('date');
  if (date) columnDates[f.replace(/\.md$/, '')] = date;
}
const newest = Object.values(columnDates).sort().at(-1);

// SITE_URL / BASE_PATH는 GitHub Actions(deploy.yml)가 저장소 설정에 맞춰 자동 주입한다.
// 로컬 개발 땐 비어 있어서 localhost 기준으로 동작.
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',
  vite: {
    plugins: [tailwindcss()]
  },

  // base 경로 빌드 시 홈이 "/repo"와 "/repo/"로 중복 등록되는 것 방지(canonical은 슬래시 있는 쪽)
  integrations: [
    sitemap({
      filter: (page) => page.endsWith('/'),
      serialize(item) {
        const slug = item.url.match(/\/insights\/([^/]+)\/$/)?.[1];
        // 첫 페이지와 전체 칼럼 페이지에는 칼럼 목록이 있어 가장 새 글의 날짜를 쓴다
        const isHome = new URL(item.url).pathname === (process.env.BASE_PATH || '').replace(/\/$/, '') + '/';
        const date = slug ? columnDates[slug] : isHome || item.url.endsWith('/insights/') ? newest : undefined;
        return date ? { ...item, lastmod: date } : item;
      },
    }),
  ]
});
