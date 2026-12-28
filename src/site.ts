// 회사 정보. 상호·설명·메뉴·연락처는 여기서만 바꾸면 전 페이지(상단 메뉴, 문의 섹션, 플로팅 버튼, 바닥글)에 반영된다.
// 각 섹션에 들어가는 글은 src/content.ts에 있다.
export const SITE = {
  name: 'ROOT Branding × Marketing',
  titleSuffix: '루트 ROOT BxM', // 검색 결과 제목 뒤에 붙는 짧은 이름(한글로 검색해도 알아보게)
  alternateNames: ['루트', 'ROOT', '루트BXM', 'ROOTBXM', 'ROOT BxM', '루트 브랜딩 마케팅'], // 검색·AI가 같은 회사로 알아볼 다른 이름
  description: '병원 전문 브랜딩·마케팅 회사 루트(ROOT BxM). 치과·피부과·성형외과 브랜딩부터 네이버 검색, AI 추천(GEO), 오프라인 광고, 의료법 검수까지 함께합니다.',
  locale: 'ko_KR',
  ogImage: '/og.jpg', // 1200x630 공유 이미지(카톡·SNS 링크 미리보기). public/og.jpg
  // 검색엔진 소유 확인 코드. 각 콘솔의 "HTML 태그" 방식에서 content="..." 값만 넣는다.
  verification: {
    google: 'ILMSA86LU_89iTWsY1R3Daj4VAyyfy5THyrGgLwkAeY',
    naver: 'a3d6db4af9e0f0b95608597cc82f470372bd7b91',
    // 다음 웹마스터도구 PIN 코드. robots.txt 맨 아래에 그대로 붙는다.
    daum: '#DaumWebMasterTool:72023541a0c755282e767d47303be80fe800b35a99e5c30fa831e2a3bebf12dd:WoYFtMaR84eZ7MaX1Xjw9A==',
  },
  // 상단 메뉴. 원페이지라 섹션 id로 이동한다. index.astro의 Section id와 맞춘다.
  nav: [
    { href: '/#results', label: '성공 사례' },
    { href: '/#company', label: '대표 소개' },
    { href: '/#conditions', label: '브랜드 철학' },
    { href: '/#services', label: '서비스' },
    { href: '/#insights', label: '원장님 고민' },
    { href: '/#contact', label: '문의' },
  ],
  // 네이버 블로그 주소. 넣으면 상단·바닥글 메뉴에 "네이버 블로그" 탭이 생긴다(비우면 숨김).
  naverBlog: '',
  contact: {
    phone: '010-9966-4156',
    kakao: 'https://open.kakao.com/o/srJjr8Fi', // 카카오톡 채널 주소. "문의하기" 버튼이 여기로 연결된다.
    form: 'https://tally.so/r/OQQvN7', // "우리 병원 브랜딩 제안 받기" 문의폼(Tally). 문의가 오면 rackrock48@gmail.com 으로 메일 알림
    email: 'brius525@naver.com',
    address: '', // 비워 두면 바닥글에서 주소 줄이 빠진다.
    hours: '평일 10:00 – 18:00 (주말·공휴일 휴무)',
    open: '10:00', // 검색·AI용 운영시간(평일). 위 hours를 바꾸면 같이 바꾼다
    close: '18:00',
  },
  // 바닥글 표기 사항
  legal: {
    brand: '루트 브랜딩 마케팅', // 상호명
    company: '봄삼(주)', // 법인명
    representative: '노규락, 주현아',
    businessNumber: '429-87-01803',
  },
};

// GitHub Pages는 https://아이디.github.io/저장소명/ 아래에서 서비스되므로 내부 링크는 반드시 url()로 감쌀 것.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path: string) => base + path;
