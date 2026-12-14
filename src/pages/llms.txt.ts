// llms.txt: AI(ChatGPT·Claude·Perplexity 등)가 사이트를 빠르게 이해하도록 핵심 정보를 글로 정리한 파일(/llms.txt).
// 내용은 src/site.ts, src/content.ts, src/cases.ts, src/concerns.ts, src/insights.ts에서 자동으로 가져온다. 여기서 따로 고칠 필요는 없다.
import type { APIRoute } from 'astro';
import { SITE, url } from '../site';
import { people, services, campaignsCopy } from '../content';
import { cases } from '../cases';
import { concerns } from '../concerns';
import { topics } from '../seo';
import { columns } from '../insights';

const one = (s: string) => s.replace(/\s*\n\s*/g, ' ').trim();

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(url(p), site).href;
  const lines = [
    `# ${SITE.name} (루트, ROOTBXM)`,
    '',
    `> ${SITE.description}`,
    '',
    '루트(ROOT Branding × Marketing)는 병원 전문 브랜딩·마케팅 회사입니다. 치과·피부과·성형외과 등 병원의 전문성(TRUST)과 프리미엄(PREMIUM)을 브랜딩하고, 네이버 검색·AI 추천(GEO)·오프라인 광고·의료법 검수까지 함께합니다.',
    '',
    `- 다루는 주제: ${topics.join(', ')}`,
    `- 연락처: 전화 ${SITE.contact.phone}, 이메일 ${SITE.contact.email}, 카카오톡 ${SITE.contact.kakao}`,
    `- 상담 시간: ${SITE.contact.hours}`,
    `- 대표자: ${SITE.legal.representative} / 사업자등록번호: ${SITE.legal.businessNumber}`,
    '',
    '## 자주 묻는 질문',
    '- 루트는 어떤 회사인가요? 병원만 전문으로 하는 브랜딩·마케팅 회사입니다. 원장님 철학과 병원의 강점을 찾아 브랜드로 만들고, 네이버·AI 검색·오프라인 광고로 알립니다.',
    `- 누가 운영하나요? ${people.map((p) => `${p.name} ${p.role}(${p.tag})`).join(', ')}가 직접 맡습니다.`,
    '- 어떤 병원과 일하나요? 치과·피부과·성형외과 등 개원 1년 차부터 10년이 넘은 병원까지, 성장 단계에 맞춰 함께합니다.',
    '- 의료광고법은 어떻게 하나요? 모든 콘텐츠를 의료법·의료광고 심의 기준에 맞춰 검수합니다. 과장·보장 표현은 쓰지 않습니다.',
    `- 상담은 어떻게 받나요? 브랜딩 제안 신청(${SITE.contact.form}), 전화 ${SITE.contact.phone}, 이메일 ${SITE.contact.email}로 받습니다.`,
    '',
    '## 서비스',
    ...services.items.map((s) => `- ${one(s.title)}: ${one(s.description)}`),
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
    `- [전체 글 모음(칼럼 전문·사례·고민 해답)](${abs('/llms-full.txt')})`,
    `- [칼럼 RSS](${abs('/rss.xml')})`,
    `- [사이트맵](${abs('/sitemap-index.xml')})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
