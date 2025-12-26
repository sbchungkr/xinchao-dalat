# Smart Tour Guide-DN 2.0 - 다낭 여행 가이드

## 프로젝트 개요
다낭 여행을 위한 종합 가이드 웹앱입니다. 한국어 UI와 Noto Sans KR 폰트를 사용하여 한국인 여행자를 위해 최적화되어 있습니다.

## 기술 스택
- **프론트엔드**: React + Vite + TypeScript
- **스타일링**: Tailwind CSS + shadcn/ui
- **백엔드**: Express.js
- **상태 관리**: TanStack Query (React Query)
- **라우팅**: Wouter

## 프로젝트 구조
```
client/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn/ui 컴포넌트
│   │   ├── header.tsx       # 헤더 네비게이션
│   │   ├── hero.tsx         # 히어로 섹션
│   │   ├── destination-card.tsx
│   │   ├── restaurant-card.tsx
│   │   ├── accommodation-card.tsx
│   │   ├── category-section.tsx
│   │   ├── featured-section.tsx
│   │   ├── footer.tsx
│   │   └── theme-provider.tsx
│   ├── pages/
│   │   ├── home.tsx         # 홈페이지
│   │   ├── attractions.tsx  # 인기 명소
│   │   ├── restaurants.tsx  # 맛집
│   │   ├── accommodations.tsx # 숙박
│   │   └── transport.tsx    # 교통 정보
│   ├── hooks/
│   ├── lib/
│   ├── App.tsx
│   └── index.css
server/
├── routes.ts    # API 엔드포인트
├── storage.ts   # 인메모리 스토리지 + 시드 데이터
└── index.ts
shared/
└── schema.ts    # 데이터 스키마 (Drizzle + Zod)
```

## API 엔드포인트
- `GET /api/destinations` - 모든 관광지 목록
- `GET /api/destinations/:id` - 특정 관광지 상세
- `GET /api/restaurants` - 모든 맛집 목록
- `GET /api/restaurants/:id` - 특정 맛집 상세
- `GET /api/accommodations` - 모든 숙박 시설 목록
- `GET /api/accommodations/:id` - 특정 숙박 시설 상세

## 주요 기능
1. **홈페이지**: 히어로 섹션, 카테고리 탐색, 추천 명소/맛집/숙박
2. **인기 명소**: 다낭의 주요 관광지 리스트
3. **맛집**: 현지 맛집 및 레스토랑 정보
4. **숙박**: 호텔, 리조트, 호스텔 정보
5. **교통**: 다낭 교통 수단 정보

## 디자인 특징
- 한국어 UI (Noto Sans KR 폰트)
- 다크 모드 지원
- 반응형 디자인 (모바일/태블릿/데스크톱)
- 모던하고 깔끔한 UI/UX

## 실행 방법
```bash
npm run dev
```

## 환경 변수
- `SESSION_SECRET`: 세션 암호화 키 (설정됨)
