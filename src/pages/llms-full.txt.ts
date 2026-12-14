// llms-full.txt: AI가 사이트 전체 글(칼럼 전문·성과 사례·원장님 고민 30가지)을 한 번에 읽도록 모은 파일(/llms-full.txt).
// 요약판은 /llms.txt. 내용은 각 데이터 파일에서 자동으로 가져오므로 따로 고칠 필요는 없다.
import type { APIRoute } from 'astro';
import { SITE, url } from '../site';
import { cases } from '../cases';
import { concerns } from '../concerns';
import { columns } from '../insights';

const one = (s: string) => s.replace(/\s*\n\s*/g, ' ').trim();
const line = (p: string) =>
  p.startsWith('!img ') ? '' : p.startsWith('% ') ? `- ${p.slice(2).split('|').filter(Boolean).join(' / ')}` : p.startsWith('## ') ? `\n${p}` : p.replace(/^-- /, '— ');

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(url(p), site).href;
  const out = [
    `# ${SITE.name} (루트, ROOTBXM) 전체 글`,
    '',
    `> ${SITE.description} 요약판: ${abs('/llms.txt')}`,
    '',
    '## 칼럼',
    '',
    ...[...columns].sort((a, b) => b.date.localeCompare(a.date)).flatMap((c) => [
      `### ${c.title}`,
      `- 주소: ${abs(`/insights/${c.slug}/`)}`,
      `- 글쓴이: ${c.author} (${SITE.name}) / 날짜: ${c.date}`,
      `- 요약: ${c.summary}`,
      '',
      ...c.body.map(line).filter(Boolean),
      '',
    ]),
    '## 병원 브랜딩·마케팅 성과 사례',
    '',
    ...cases.flatMap((c) => [
      `### ${c.label}: ${c.summary}`,
      `- 주소: ${abs(`/results/${c.slug}/`)}`,
      `- 문제: ${one(c.problem)}`,
      `- 해결: ${one(c.solution)}`,
      '',
    ]),
    '## 병원 원장님 고민 30가지와 해답',
    `(스물한 분 원장님 인터뷰에서 많이 나온 순서, ${abs('/concerns/')})`,
    '',
    ...concerns.flatMap((c) => [
      `### ${c.rank}위. ${c.title} (${c.category})`,
      `- 원장님 이야기(${c.who}): ${one(c.story)}`,
      `- 답: ${one(c.empathy)}`,
      ...c.actions.map((a, i) => `  ${i + 1}. ${one(a)}`),
      `- ${one(c.closing)}`,
      '',
    ]),
  ];
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
