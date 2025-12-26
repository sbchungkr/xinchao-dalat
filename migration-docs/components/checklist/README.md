# 체크리스트 컴포넌트 이관 가이드

SmartGuide DaNang v1 → v2.0 (React + Vite 웹앱) 이관용 파일입니다.

## 파일 구조

```
checklist/
├── index.ts              # 모듈 진입점 (export)
├── ChecklistPage.tsx     # 메인 페이지 컴포넌트
├── ChecklistPage.css     # 스타일시트
├── checklist-data.ts     # 타입 정의 및 초기 데이터
├── useChecklist.ts       # 상태 관리 훅 (localStorage)
└── README.md             # 이 파일
```

## 사용법

### 1. 파일 복사

`checklist/` 폴더를 v2.0 프로젝트의 `src/components/` 또는 `src/pages/`에 복사하세요.

### 2. CSS 변수 설정

`design-tokens.css`를 프로젝트에 import하거나, 아래 CSS 변수들을 `:root`에 정의하세요:

```css
:root {
  --color-primary: #5DBDBD;
  --color-background-root: #FFFFFF;
  --color-background-secondary: #F0F0F0;
  --color-background-tertiary: #E6E6E6;
  --color-text-primary: #1A1A1A;
  --color-text-tertiary: #999999;
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 12px;
  --spacing-lg: 16px;
  --radius-xs: 8px;
  --radius-sm: 12px;
  --radius-md: 16px;
  --font-family-sans: 'Noto Sans KR', sans-serif;
}
```

### 3. 컴포넌트 import

```tsx
// 방법 1: 기본 import
import ChecklistPage from './components/checklist/ChecklistPage';

// 방법 2: named import
import { ChecklistPage, useChecklist } from './components/checklist';

// 사용
function App() {
  return (
    <ChecklistPage primaryColor="#5DBDBD" />
  );
}
```

### 4. 라우터 설정 (React Router)

```tsx
import { ChecklistPage } from './components/checklist';

const routes = [
  {
    path: '/checklist',
    element: <ChecklistPage />,
  },
];
```

## Props

### ChecklistPage

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `primaryColor` | string | `#5DBDBD` | 테마 색상 (체크박스, 프로그레스바 등) |

## 커스터마이징

### 아이콘 변경

`ChecklistPage.tsx`의 `Icons` 객체를 수정하거나, `lucide-react` 또는 `react-icons`로 교체하세요:

```tsx
import { Check, ChevronDown, ExternalLink, Edit3 } from 'lucide-react';

// 또는
import { FiCheck, FiChevronDown, FiExternalLink, FiEdit3 } from 'react-icons/fi';
```

### 데이터 소스 변경

API에서 데이터를 가져오려면 `useChecklist.ts`의 `loadData` 함수를 수정하세요:

```ts
const loadData = useCallback(async () => {
  setIsLoading(true);
  try {
    const response = await fetch('/api/checklist');
    const data = await response.json();
    setChecklist(data);
  } catch (error) {
    // 폴백: 기본 데이터 사용
    setChecklist(INITIAL_CHECKLIST);
  } finally {
    setIsLoading(false);
  }
}, []);
```

## UI 특징

- **준비 현황 카드**: 프로그레스바로 완료 진행률 표시
- **체크박스**: 탭하여 체크/해제, 완료 시 취소선
- **확장 가능 항목**: 세부 정보 및 외부 링크 표시
- **메모 섹션**: 추가 준비물 입력 (localStorage 저장)
- **다크모드**: `[data-theme="dark"]` 지원
- **반응형**: 모바일/태블릿/데스크탑 대응

## localStorage 키

| 키 | 용도 |
|----|------|
| `smartguide_checklist_data` | 체크리스트 데이터 캐시 |
| `smartguide_checklist_checked` | 체크 상태 저장 |
| `smartguide_checklist_memo` | 추가 메모 저장 |
