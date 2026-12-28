// RSS(/rss.xml): 새 칼럼을 네이버 서치어드바이저·구글 등에 알리는 글 목록. 네이버 서치어드바이저의 "RSS 제출"에 이 주소를 넣는다.
// 내용은 src/insights.ts의 칼럼에서 자동으로 만든다. 여기서 따로 고칠 필요는 없다.
import type { APIRoute } from 'astro';
import { SITE, url } from '../site';
import { columns, plainLine } from '../insights';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rfc822 = (d: string) => new Date(`${d}T09:00:00+09:00`).toUTCString();

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(url(p), site).href;
  const list = [...columns].sort((a, b) => b.date.localeCompare(a.date));
  const items = list
    .map((c) => {
      const link = abs(`/insights/${c.slug}/`);
      // 소제목은 h2, 인용은 blockquote로 넣어 글의 짜임이 그대로 전해지게 한다
      const html = c.body
        .filter((p) => plainLine(p))
        .map((p) => {
          const tag = p.startsWith('## ') ? 'h2' : p.startsWith('> ') ? 'blockquote' : 'p';
          return `<${tag}>${esc(plainLine(p))}</${tag}>`;
        })
        .join('');
      return `    <item>
      <title>${esc(c.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${rfc822(c.date)}</pubDate>
      <author>${esc(SITE.contact.email)} (${esc(c.author)})</author>
      ${c.keywords.map((k) => `<category>${esc(k)}</category>`).join('')}
      <description>${esc(c.summary)}</description>
      <content:encoded><![CDATA[${html}]]></content:encoded>
    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE.name)} 원장님 고민</title>
    <link>${abs('/insights/')}</link>
    <atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml" />
    <description>병원 전문 브랜딩·마케팅 회사 루트(ROOT) 대표가 직접 쓰는 병원 브랜딩·마케팅 칼럼</description>
    <language>ko</language>
    ${list[0] ? `<lastBuildDate>${rfc822(list[0].date)}</lastBuildDate>` : ''}
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
