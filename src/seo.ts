// 검색엔진·AI가 읽는 구조화데이터(JSON-LD). 화면에는 보이지 않는다.
// 회사 정보는 src/site.ts, 사람·서비스는 src/content.ts에서 가져오므로 그쪽만 고치면 여기도 따라 바뀐다.
import { SITE, url } from './site';
import { people, services } from './content';
import { plainLine, type Column } from './insights';

// 회사가 다루는 주제(검색·AI가 "무엇을 하는 회사인지" 판단하는 단서)
export const topics = [
  '병원 마케팅',
  '병원 브랜딩',
  '병원 전문 마케팅',
  '의료 마케팅',
  '치과 마케팅',
  '피부과 마케팅',
  '성형외과 마케팅',
  '네이버 플레이스 마케팅',
  '병원 블로그 마케팅',
  'AI 검색 최적화(GEO)',
  '의료광고 의료법 검수',
];

// 010-1234-5678 → +82-10-1234-5678 (구조화데이터 권장 표기)
const phoneIntl = SITE.contact.phone.replace(/^0/, '+82-');

const abs = (path: string, site: URL) => new URL(url(path), site).href;

// 모든 페이지 공통: 회사(병원 마케팅 전문 회사) + 웹사이트
export function baseSchema(site: URL) {
  const orgId = abs('/#organization', site);
  return [
    {
      '@context': 'https://schema.org',
      '@type': ['Organization', 'ProfessionalService'],
      '@id': orgId,
      name: SITE.name,
      alternateName: SITE.alternateNames,
      legalName: SITE.legal.company,
      description: SITE.description,
      url: abs('/', site),
      logo: { '@type': 'ImageObject', url: abs('/favicon-512.png', site), width: 512, height: 512 },
      image: abs(SITE.ogImage, site),
      telephone: phoneIntl,
      email: SITE.contact.email,
      contactPoint: { '@type': 'ContactPoint', contactType: '병원 브랜딩·마케팅 상담', telephone: phoneIntl, email: SITE.contact.email, url: SITE.contact.form, availableLanguage: 'ko' },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: SITE.contact.open,
        closes: SITE.contact.close,
      },
      // 회사가 직접 운영하는 다른 채널(네이버 블로그 주소를 site.ts에 넣으면 자동으로 이어진다)
      ...(SITE.naverBlog ? { sameAs: [SITE.naverBlog] } : {}),
      areaServed: { '@type': 'Country', name: '대한민국' },
      knowsAbout: topics,
      founder: people
        .filter((p) => p.role === '대표')
        .map((p) => ({ '@id': personId(p.name, site) })),
      employee: people.map((p) => ({ '@type': 'Person', '@id': personId(p.name, site), name: p.name, jobTitle: `${p.role} · ${p.title}`, description: `${p.tag}. 주요 경력: ${p.career.join(', ')} ${p.more}`, worksFor: { '@id': orgId } })),
      taxID: SITE.legal.businessNumber,
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: '병원 브랜딩·마케팅 서비스',
        itemListElement: services.items.map((s) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: s.title.replace(/\n/g, ' '), description: s.plain, provider: { '@id': orgId }, areaServed: '대한민국' },
        })),
      },
      ...(SITE.contact.address ? { address: { '@type': 'PostalAddress', streetAddress: SITE.contact.address, addressCountry: 'KR' } } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': abs('/#website', site),
      name: SITE.name,
      alternateName: SITE.alternateNames,
      url: abs('/', site),
      inLanguage: 'ko-KR',
      publisher: { '@id': orgId },
    },
  ];
}

// 질문과 답 목록(FAQPage). 반드시 화면에 보이는 질문·답과 같은 내용이어야 한다.
export const faqSchema = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

// 전체 칼럼 페이지(/insights/)의 글 목록. 글 전문은 개별 페이지에만 넣고, 여기서는 제목과 주소만 알려 원본이 어디인지 분명히 한다.
export const columnListSchema = (list: Column[], site: URL) => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  '@id': abs('/insights/#blog', site),
  url: abs('/insights/', site),
  name: '원장님 고민 · 병원 브랜딩 칼럼',
  inLanguage: 'ko-KR',
  publisher: { '@id': abs('/#organization', site) },
  blogPost: [...list]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((c) => ({
      '@type': 'BlogPosting',
      '@id': `${abs(`/insights/${c.slug}/`, site)}#article`,
      headline: c.title,
      url: abs(`/insights/${c.slug}/`, site),
      datePublished: c.date,
      author: { '@id': personId(authorName(c), site) },
    })),
});

// 페이지 위치(홈 > 현재 페이지)
export function breadcrumb(site: URL, items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: '홈', path: '/' }, ...items].map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path, site),
    })),
  };
}

// 사람마다 고정 주소(@id). 칼럼 글쓴이와 회사 대표가 같은 사람임을 검색·AI가 알 수 있게 이어 준다.
export const personId = (name: string, site: URL) => abs(`/#person-${encodeURIComponent(name)}`, site);

const authorName = (c: Column) => c.author.replace(/ ?(대표|이사)$/, '');
// 글쓴이가 대표 소개(content.ts의 people)에 있는 사람이면 그 정보를 찾는다
export const authorOf = (c: Column) => people.find((p) => p.name === authorName(c));

// 칼럼 한 편의 구조화데이터(누가, 언제, 무엇을 쓴 글인지). 칼럼 개별 페이지가 쓴다.
export function columnSchema(c: Column, site: URL) {
  const pageUrl = abs(`/insights/${c.slug}/`, site);
  const author = authorName(c);
  const person = authorOf(c);
  const photo = c.body.find((p) => p.startsWith('!img '))?.slice(5).split('|')[0]; // 글에 사진이 있으면 그 사진
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${pageUrl}#article`,
    headline: c.title,
    description: c.description,
    abstract: c.summary,
    datePublished: c.date,
    dateModified: c.updated ?? c.date,
    inLanguage: 'ko-KR',
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    articleSection: '원장님 고민',
    about: c.keywords,
    keywords: c.keywords.join(', '),
    isAccessibleForFree: true,
    isPartOf: { '@id': abs('/#website', site) },
    author: { '@type': 'Person', '@id': personId(author, site), name: author, url: abs('/#company', site), ...(person ? { jobTitle: `${person.role} · ${person.title}`, description: person.tag } : {}), worksFor: { '@id': abs('/#organization', site) } },
    publisher: { '@id': abs('/#organization', site) },
    image: abs(photo ?? SITE.ogImage, site),
    articleBody: c.body.map(plainLine).filter(Boolean).join('\n\n'),
  };
}
