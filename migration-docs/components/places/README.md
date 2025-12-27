# 추천업소 페이지 컴포넌트 이관 가이드

SmartGuide DaNang v1 → v2.0 (React + Vite 웹앱) 이관용 파일입니다.

## 파일 구조

```
places/
├── index.ts              # 모듈 진입점 (export)
├── PlacesPage.tsx        # 업소 리스트 페이지
├── PlacesPage.css        # 리스트 페이지 스타일
├── PlaceDetailPage.tsx   # 업소 상세 페이지
├── PlaceDetailPage.css   # 상세 페이지 스타일
├── places-data.ts        # 14개 업소 데이터
└── README.md             # 이 파일
```

## 기능

| 기능 | 설명 |
|-----|------|
| **업소 리스트** | 14개 업소 그리드 카드 표시 |
| **카테고리 필터** | 12개 카테고리 탭 (전체 포함) |
| **업소 상세** | 각 업소별 상세 정보 페이지 |
| **즐겨찾기** | 하트 버튼으로 즐겨찾기 토글 |
| **가격표** | 업소별 추천 메뉴/서비스 가격 |
| **외부 연동** | 카카오톡, 구글맵, Grab 연결 |
| **반응형** | 2열(모바일) → 3열(태블릿) → 5열(데스크탑) |

## 12개 카테고리

| 카테고리 | 업소 수 |
|---------|--------|
| 전체 | 14개 |
| 호텔 | 1개 |
| 식당 | 2개 |
| 카페 | 1개 |
| 마사지 | 1개 |
| 쇼핑 | 1개 |
| 아파트 | 1개 |
| 약국 | 1개 |
| 바이크렌탈 | 2개 |
| 클럽 | 1개 |
| 주점 | 1개 |
| 마트 | 2개 |

## 14개 업소 목록

| ID | 업소명 | 카테고리 |
|---|-------|---------|
| 1 | 헤라 스파 & 마사지 | 마사지 |
| 2 | 하이산꽌 레스토랑 | 식당 |
| 3 | 퓨전 스위트 다낭 | 호텔 |
| 4 | 43 팩토리 커피 | 카페 |
| 5 | 한시장 | 쇼핑 |
| 6 | 마담란 레스토랑 | 식당 |
| 7 | 다낭 스카이라인 아파트 | 아파트 |
| 8 | 파마시티 약국 | 약국 |
| 9 | JP Motors Rental Shop | 바이크렌탈 |
| 10 | 스카이36 클럽 | 클럽 |
| 11 | 한인타운 포차 | 주점 |
| 12 | Go마트 다낭점 | 마트 |
| 13 | 롯데마트 다낭점 | 마트 |
| 14 | 미국사장님 오토바이렌탈 | 바이크렌탈 |

## 사용법

### 1. 파일 복사

`places/` 폴더를 v2.0 프로젝트의 `src/components/` 또는 `src/pages/`에 복사하세요.

### 2. 라우터 설정 (React Router 예시)

```tsx
import { PlacesPage, PlaceDetailPage } from './components/places';
import { useNavigate, useParams } from 'react-router-dom';

function PlacesListWrapper() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<string[]>([]);

  return (
    <PlacesPage
      primaryColor="#5DBDBD"
      favorites={favorites}
      onToggleFavorite={(id) => {
        setFavorites(prev => 
          prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
        );
      }}
      onPlaceClick={(id) => navigate(`/places/${id}`)}
    />
  );
}

function PlaceDetailWrapper() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<string[]>([]);

  return (
    <PlaceDetailPage
      placeId={id || "1"}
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
  { path: '/places', element: <PlacesListWrapper /> },
  { path: '/places/:id', element: <PlaceDetailWrapper /> },
];
```

## Props

### PlacesPage Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `primaryColor` | string | `#5DBDBD` | 테마 색상 |
| `favorites` | string[] | `[]` | 즐겨찾기된 업소 ID 배열 |
| `onToggleFavorite` | function | - | 즐겨찾기 토글 콜백 |
| `onPlaceClick` | function | - | 업소 카드 클릭 콜백 (상세페이지 이동) |

### PlaceDetailPage Props

| Prop | Type | Default | 설명 |
|------|------|---------|------|
| `placeId` | string | required | 업소 ID |
| `primaryColor` | string | `#5DBDBD` | 테마 색상 |
| `isFavorite` | boolean | `false` | 즐겨찾기 여부 |
| `onToggleFavorite` | function | - | 즐겨찾기 토글 콜백 |
| `onBack` | function | - | 뒤로가기 콜백 |

## 상세 페이지 정보

각 업소 상세 페이지에는 다음 정보가 포함됩니다:

| 항목 | 설명 |
|-----|------|
| **히어로 이미지** | 상단 대형 이미지 (220px) |
| **평점 배지** | 별점 + 숫자 표시 |
| **리뷰 수** | "520개 리뷰" 형식 |
| **설명** | 업소 상세 설명 |
| **서비스** | 제공 서비스 태그 리스트 |
| **가격표** | 추천 메뉴/서비스 가격 (옵션) |
| **주소** | 위치 정보 |
| **운영시간** | 오픈 시간 |
| **전화번호** | 연락처 |
| **웹사이트** | 공식 웹사이트 (옵션) |
| **액션 버튼** | 카톡문의, 위치보기, Grab |

## 외부 연동

| 버튼 | 기능 |
|-----|------|
| **카톡문의** | 카카오톡 오픈챗 열기 |
| **위치보기** | 구글맵에서 업소 위치 검색 |
| **Grab** | Grab 앱으로 목적지 설정 |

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
  getPlaceDetail,       // ID로 상세 정보 조회
  getPlaceById,         // ID로 리스트 정보 조회
  getPlacesByCategory,  // 카테고리별 필터링
} from './components/places';

// 예시
const detail = getPlaceDetail("1"); // 헤라 스파 상세 정보
const restaurants = getPlacesByCategory("식당"); // 식당 업소들
```
