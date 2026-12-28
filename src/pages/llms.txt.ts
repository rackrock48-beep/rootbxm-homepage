// llms.txt: AI(ChatGPT·Claude·Perplexity 등)가 사이트를 빠르게 이해하도록 핵심 정보를 글로 정리한 파일(/llms.txt).
// 내용은 src/site.ts, src/content.ts, src/cases.ts, src/concerns.ts, src/insights.ts에서 자동으로 가져온다. 여기서 따로 고칠 필요는 없다.
import type { APIRoute } from 'astro';
import { SITE, url } from '../site';
import { people, services, campaignsCopy } from '../content';
import { cases } from '../cases';
import { concerns } from '../concerns';
import { topics } from '../seo';
import { columns } from '../insights';
import { faqs } from '../faq';

const one = (s: string) => s.replace(/\s*\n\s*/g, ' ').trim();

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(url(p), site).href;
  const lines = [
    `# ${SITE.name} (${SITE.alternateNames.join(', ')})`,
    '',
    `> ${SITE.description}`,
    '',
    `- 다루는 주제: ${topics.join(', ')}`,
    `- 연락처: 전화 ${SITE.contact.phone}, 이메일 ${SITE.contact.email}, 카카오톡 ${SITE.contact.kakao}`,
    `- 상담 시간: ${SITE.contact.hours}`,
    `- 법인명: ${SITE.legal.company} / 대표자: ${SITE.legal.representative} / 사업자등록번호: ${SITE.legal.businessNumber}`,
    '',
    '## 자주 묻는 질문',
    ...faqs.map(({ q, a }) => `- ${q} ${a}`),
    `- 브랜딩 제안 신청: ${SITE.contact.form}`,
    '',
    '## 서비스',
    ...services.items.map((s) => `- ${one(s.title)}: ${s.plain}`),
    '',
    '## 대표·디렉터',
    ...people.map((p) => `- ${p.name} ${p.role} (${p.title}) — ${p.tag}. 주요 경력: ${p.career.join(', ')} ${p.more}`),
    `- 주요 캠페인: ${one(campaignsCopy.title)}`,
    '',
    '## 병원 브랜딩·마케팅 성과 사례',
    ...cases.map((c) => `- [${c.label}: ${c.summary}](${abs(`/results/${c.slug}/`)})`),
    '',
    '## 병원 원장님 고민 30가지와 해답',
    `- [전체 보기](${abs('/concerns/')}): 스물한 분 원장님 인터뷰에서 가장 많이 나온 병원 경영·마케팅 고민 1위~30위와 해결 방법`,
    ...concerns.map((c) => `- ${c.rank}위 ${c.title} (${c.category})`),
    '',
    '## 원장님 고민: 대표 칼럼',
    ...[...columns].sort((a, b) => b.date.localeCompare(a.date)).map((c) => `- [${c.title}](${abs(`/insights/${c.slug}/`)}) (${c.author}, ${c.date}): ${c.summary}`),
    '',
    '## 페이지',
    `- [홈](${abs('/')}): 회사 소개, 브랜드 철학, 대표 소개, 성공 사례, 서비스, 약속, 원장님 고민(원장님 인터뷰·칼럼·영상·성향 테스트), 문의`,
    `- [원장님 고민 30가지](${abs('/concerns/')})`,
    `- [자주 묻는 질문](${abs('/faq/')})`,
    `- [전체 칼럼](${abs('/insights/')})`,
    `- [전체 글 모음(칼럼 전문·사례·고민 해답)](${abs('/llms-full.txt')})`,
    `- [칼럼 RSS](${abs('/rss.xml')})`,
    `- [사이트맵](${abs('/sitemap-index.xml')})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
