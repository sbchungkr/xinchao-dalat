# 추천관광지 페이지 컴포넌트 이관 가이드

SmartGuide DaNang v1 → v2.0 (React + Vite 웹앱) 이관용 파일입니다.

## 파일 구조

```
spots/
├── index.ts             # 모듈 진입점 (export)
├── SpotsPage.tsx        # 관광지 리스트 페이지
├── SpotsPage.css        # 리스트 페이지 스타일
├── SpotDetailPage.tsx   # 관광지 상세 페이지
├── SpotDetailPage.css   # 상세 페이지 스타일
├── spots-data.ts        # 16개 관광지 데이터
└── README.md            # 이 파일
```

## 기능

| 기능 | 설명 |
|-----|------|
| **관광지 리스트** | 16개 관광지 그리드 카드 표시 |
| **관광지 상세** | 각 관광지별 상세 정보 페이지 |
| **즐겨찾기** | 하트 버튼으로 즐겨찾기 토글 |
| **지도 연동** | Google Maps 연결 (지도 보기, 길찾기) |
| **반응형** | 2열(모바일) → 3열(태블릿) → 5열(데스크탑) |

## 16개 관광지 목록

| ID | 이름 | 카테고리 |
|---|------|---------|
| 1 | 한시장 | 시장 |
| 2 | 핑크성당 | 랜드마크 |
| 3 | 용다리 | 랜드마크 |
| 4 | 한강 유람선 | 액티비티 |
| 5 | 미케 비치 | 해변 |
| 6 | 선짜 야시장 | 시장 |
| 7 | 영응사 (린응사) | 사원 |
| 8 | 바나힐 | 테마파크 |
| 9 | 오행산 | 자연 |
| 10 | 안방 비치 | 해변 |
| 11 | 바구니배 체험 | 액티비티 |
| 12 | 호이안 올드타운 | 문화유산 |
| 13 | 소원배 (호이안) | 액티비티 |
| 14 | 미카즈키 온천 | 스파 |
| 15 | 핫스프링 파크 | 스파 |
| 16 | 미선 유적지 | 문화유산 |

## 사용법

### 1. 파일 복사

`spots/` 폴더를 v2.0 프로젝트의 `src/components/` 또는 `src/pages/`에 복사하세요.

### 2. 라우터 설정 (React Router 예시)

```tsx
import { SpotsPage, SpotDetailPage } from './components/spots';
import { useNavigate, useParams } from 'react-router-dom';

function SpotsListWrapper() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<string[]>([]);

  return (
    <SpotsPage
      primaryColor="#5DBDBD"
      favorites={favorites}
      onToggleFavorite={(id) => {
        setFavorites(prev => 
          prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
        );
      }}
      onSpotClick={(id) => navigate(`/spots/${id}`)}
    />
  );
}

function SpotDetailWrapper() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<string[]>([]);

  return (
    <SpotDetailPage
      spotId={id || "1"}
      primaryColor="#5DBDBD"
      isFavorite={favorites.includes(id || "")}
      onToggleFavorite={(id) => {
        setFavorites(prev => 
          prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
        );
      }}
      onBack={() => navigate(-1)}
    />
  );
}

// 라우터 설정
const routes = [
  { path: '/spots', element: <SpotsListWrapper /> },
  { path: '/spots/:id', element: <SpotDetailWrapper /> },
];
```

## Props

### SpotsPage Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `primaryColor` | string | `#5DBDBD` | 테마 색상 |
| `favorites` | string[] | `[]` | 즐겨찾기된 관광지 ID 배열 |
| `onToggleFavorite` | function | - | 즐겨찾기 토글 콜백 |
| `onSpotClick` | function | - | 관광지 카드 클릭 콜백 (상세페이지 이동) |

### SpotDetailPage Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `spotId` | string | required | 관광지 ID |
| `primaryColor` | string | `#5DBDBD` | 테마 색상 |
| `isFavorite` | boolean | `false` | 즐겨찾기 여부 |
| `onToggleFavorite` | function | - | 즐겨찾기 토글 콜백 |
| `onBack` | function | - | 뒤로가기 콜백 |

## 이미지 설정

`spots-data.ts`에서 이미지 경로를 실제 이미지로 변경하세요:

```ts
// 현재 (플레이스홀더)
image: "/images/spots/han-market.jpg"

// Vite 프로젝트에서 import 방식
import hanMarketImg from '@/assets/spots/han-market.jpg';
// ...
image: hanMarketImg
```

## 상세 페이지 정보

각 관광지 상세 페이지에는 다음 정보가 포함됩니다:

| 항목 | 설명 |
|-----|------|
| **히어로 이미지** | 상단 대형 이미지 (250px) |
| **설명** | 관광지 상세 설명 |
| **주요 포인트** | 4개 하이라이트 (체크 아이콘) |
| **주소** | 위치 정보 |
| **운영시간** | 오픈 시간 |
| **입장료** | 가격 정보 |
| **액션 버튼** | 지도에서 보기, 길찾기 |

## CSS 변수

```css
:root {
  --color-primary: #5DBDBD;
  --color-background-root: #FFFFFF;
  --color-background-secondary: #F0F0F0;
  --color-text-primary: #1A1A1A;
  --color-text-secondary: #666666;
  --radius-md: 16px;
  --radius-lg: 20px;
}
```

## 유틸리티 함수

```ts
import { 
  getSpotDetail,      // ID로 상세 정보 조회
  getSpotById,        // ID로 리스트 정보 조회
  getSpotsByCategory, // 카테고리별 필터링
  getAllCategories,   // 모든 카테고리 목록
} from './components/spots';

// 예시
const detail = getSpotDetail("1"); // 한시장 상세 정보
const beaches = getSpotsByCategory("해변"); // 해변 관광지들
```
