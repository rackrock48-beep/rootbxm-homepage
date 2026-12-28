// 첫 페이지 원장님 고민 섹션(#insights)의 칼럼과 영상. 칼럼은 src/content/columns 폴더의 글 파일에서 읽고, 날짜순으로 자동 정렬된다.
// 본문 줄 규칙: "## " 소제목, "> " 크게 보이는 인용, "-- " 말한 사람, "1. " 번호 목록, "% 수치|항목|설명|출처" 숫자 카드, "!img 주소|설명" 사진.
// 영상은 유튜브 주소의 v= 뒤 11자리(youtubeId)만 넣으면 썸네일이 자동으로 나온다.

export type Column = {
  slug: string; // 주소 이름(영문·숫자·-). /insights/slug/
  title: string;
  summary: string; // 목록과 검색 결과에 나오는 두 줄 요약
  date: string; // 2026-11-24 형식
  author: string;
  updated?: string; // 크게 고친 날짜(없으면 date와 같다)
  seoTitle?: string; // 검색 결과에만 쓰는 제목(없으면 title)
  description: string; // 검색 결과에만 쓰는 80자 안팎 설명(없으면 summary 앞부분)
  keywords: string[]; // 글의 주제. 검색·AI용 정보와 '함께 읽을 글' 고르기에 쓴다
  body: string[];
  featured?: boolean; // true면 '핵심글'로 제목·요약과 함께 위에 고정된다(모든 글은 아래 제목 목록에도 나온다)
};

export type Video = {
  youtubeId: string;
  title: string;
  summary: string; // 썸네일 아래 짧은 설명(검색·AI가 읽는 글)
  date: string;
};

// 칼럼 글은 src/content/columns/주소이름.md 파일 하나가 한 편이다(관리자 글쓰기 페이지 /admin 에서 쓰면 이 폴더에 저장된다).
// 파일 맨 위 --- 사이에 제목·요약·날짜·글쓴이·핵심글 여부, 그 아래가 본문. 본문은 한 줄이 한 문단이다.
const files = import.meta.glob('./content/columns/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

// 맨 위 정보(--- 사이)를 읽는다. "키: 값" 한 줄씩. 따옴표로 감싼 값, true/false, 날짜를 처리한다
function readFront(text: string) {
  const m = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  const meta: Record<string, string | boolean> = {};
  if (!m) return { meta, body: text };
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    let v: string | boolean = kv[2].trim();
    if (/^".*"$/.test(v)) v = JSON.parse(v);
    else if (/^'.*'$/.test(v)) v = v.slice(1, -1).replace(/''/g, "'");
    else if (v === 'true' || v === 'false') v = v === 'true';
    meta[kv[1]] = v;
  }
  return { meta, body: m[2] };
}

// 본문 → 문단 목록. 빈 줄은 건너뛰고, 마크다운 이미지 ![설명](주소)는 사진 줄로 바꾼다
const toLines = (body: string) =>
  body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(/^!\[([^\]]*)\]\(([^)\s]+)[^)]*\)$/, (_, alt, src) => `!img ${src}|${alt}`))
    .map((l) => l.replace(/^\\(?=[#>%-]|\d+\.)/, ''));

// 본문 한 줄에서 줄 규칙 기호를 떼고 글만 남긴다(검색·AI용 정보에 쓴다)
export const plainLine = (p: string) =>
  p.startsWith('!img ') ? (p.split('|')[1] ?? '') : p.startsWith('% ') ? p.slice(2).split('|').filter(Boolean).join(' / ') : p.replace(/^(## |> |-- )/, '');

// 요약이 길면 문장 단위로 잘라 검색 결과용 설명으로 쓴다
const shorten = (s: string) => {
  let out = '';
  for (const part of s.split(/(?<=[.?!])\s+/)) {
    if (out && out.length + part.length > 100) break;
    out = out ? `${out} ${part}` : part;
  }
  return out;
};

export const columns: Column[] = Object.entries(files).map(([path, text]) => {
  const { meta, body } = readFront(text);
  return {
    slug: path.split('/').pop()!.replace(/\.md$/, ''),
    title: String(meta.title ?? ''),
    summary: String(meta.summary ?? ''),
    updated: meta.updated ? String(meta.updated).slice(0, 10) : undefined,
    seoTitle: meta.seoTitle ? String(meta.seoTitle) : undefined,
    description: String(meta.description || shorten(String(meta.summary ?? ''))),
    keywords: String(meta.keywords || '병원 마케팅, 병원 브랜딩').split(',').map((k) => k.trim()).filter(Boolean),
    date: String(meta.date ?? '').slice(0, 10),
    author: String(meta.author ?? '노규락 대표'),
    featured: meta.featured === true,
    body: toLines(body),
  };
});

export const videos: Video[] = [];

// 미리보기에서만 보이는 예시(사이트에는 올라가지 않는다). 실제 글이 들어오면 지운다.
const sampleColumns: Column[] = [
  {
    slug: 'sample',
    title: '(예시) 가격 경쟁에서 벗어나는 병원의 공통점',
    summary: '스물한 분의 원장님 인터뷰에서 반복해서 나온 고민을 바탕으로, 가격이 아닌 진료의 가치로 선택받는 병원의 기준을 정리했습니다.',
    description: '',
    keywords: [],
    date: '2026-11-24',
    author: '노규락 대표',
    body: ['예시 문단입니다. 실제 칼럼 원고가 들어갈 자리입니다.', '## 예시 소제목', '두 번째 예시 문단입니다.'],
  },
  {
    slug: 'sample-2',
    title: '(예시) AI가 추천하는 병원은 무엇이 다른가',
    summary: 'AI 검색이 병원을 추천할 때 읽는 정보와, 지금 병원 홈페이지에서 먼저 점검할 것들을 정리했습니다.',
    description: '',
    keywords: [],
    date: '2026-11-10',
    author: '노규락 대표',
    body: ['예시 문단입니다.'],
  },
];
const sampleVideos: Video[] = [
  { youtubeId: '', title: '(예시) 개원 1년 차, 브랜딩을 먼저 해야 하는 이유', summary: '예시 영상 설명입니다.', date: '2026-11-20' },
  { youtubeId: '', title: '(예시) 의료광고법을 지키며 신뢰를 쌓는 법', summary: '예시 영상 설명입니다.', date: '2026-11-05' },
];

const preview = import.meta.env.DEV && columns.length === 0 && videos.length === 0;
// 화면에서는 오래된 글이 위, 최신 글이 맨 아래로 오도록 날짜순으로 자동 정렬한다(배열에 넣는 순서는 상관없다). RSS는 따로 최신순이다
const oldestFirst = <T extends { date: string }>(list: T[]) => [...list].sort((a, b) => a.date.localeCompare(b.date));
export const shownColumns = oldestFirst(preview ? sampleColumns : columns);
export const shownVideos = oldestFirst(preview ? sampleVideos : videos);

// 함께 읽을 글: 주제가 많이 겹치는 글부터, 같으면 최신 글부터
export const relatedColumns = (c: Column, n = 3) => {
  const score = (o: Column) => o.keywords.filter((k) => c.keywords.includes(k)).length;
  return shownColumns
    .filter((o) => o.slug !== c.slug)
    .sort((a, b) => score(b) - score(a) || b.date.localeCompare(a.date))
    .slice(0, n);
};

// 화면에 날짜 대신 보이는 칼럼 번호. 오래된 글부터 '생각 1, 2, 3…'(날짜는 검색·RSS용으로만 남는다)
const numbered = [...columns].sort((a, b) => a.date.localeCompare(b.date)).map((c) => c.slug);
export const columnLabel = (slug: string) => `생각 ${numbered.indexOf(slug) + 1}`;
