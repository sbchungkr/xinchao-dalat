# SmartGuide DaNang v2.0 웹앱 마이그레이션 가이드

## 개요
SmartGuide DaNang v1 (React Native/Expo)에서 v2.0 (웹앱)으로 마이그레이션하기 위한 데이터 및 디자인 가이드 문서입니다.

## 프로젝트 정보
- **앱 이름**: SmartGuide DaNang (스마트가이드 다낭)
- **타겟 사용자**: 다낭을 방문하는 한국인 여행자
- **언어**: 한국어 (Korean)
- **디자인 컨셉**: iOS 26 Liquid Glass 스타일 + 터키색(Turquoise) 테마

---

## 1. 디자인 시스템

### 1.1 색상 팔레트

#### 메인 색상
| 색상 이름 | HEX 코드 | 용도 |
|---------|---------|------|
| Primary (터키색) | `#5DBDBD` | 버튼, 활성 상태, 헤더, 링크 |
| Primary Light | `#7DD4D4` | 그라데이션 상단 |
| Primary Dark | `#4AA3A3` | 호버/프레스 상태 |
| Secondary | `#F8F9FA` | 보조 배경색 |

#### 상태 색상
| 색상 이름 | HEX 코드 | 용도 |
|---------|---------|------|
| Success | `#4CAF50` | 체크마크, 성공 상태 |
| Error | `#F44336` | 오류 상태 |
| Warning | `#FF9800` | 경고 상태 |

#### 텍스트 및 배경
| 색상 이름 | HEX 코드 | 용도 |
|---------|---------|------|
| Text Primary | `#1A1A1A` | 주요 텍스트 |
| Text Secondary | `#666666` | 보조 텍스트 |
| Text Tertiary | `#999999` | 비활성 텍스트 |
| White | `#FFFFFF` | 배경, 버튼 텍스트 |
| Border | `#E0E0E0` | 테두리 |
| Card Shadow | `rgba(0, 0, 0, 0.08)` | 카드 그림자 |

#### 다크 모드
| 색상 이름 | HEX 코드 | 용도 |
|---------|---------|------|
| Background Root | `#1A1A1A` | 메인 배경 |
| Background Default | `#2A2C2E` | 카드 배경 |
| Background Secondary | `#353739` | 보조 배경 |
| Background Tertiary | `#404244` | 3차 배경 |
| Text (Dark) | `#ECEDEE` | 다크모드 텍스트 |

#### 브랜드 색상 (소셜 로그인)
| 브랜드 | HEX 코드 |
|-------|---------|
| Kakao Yellow | `#FEE500` |
| Google White | `#FFFFFF` |
| Apple Dark | `#1D1D1F` |

### 1.2 타이포그래피

#### 폰트 패밀리
```css
font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
```

#### 폰트 스케일
| 스타일 | 크기 | 굵기 | 용도 |
|-------|-----|-----|-----|
| H1 | 32px | 700 (Bold) | 페이지 제목 |
| H2 | 28px | 700 (Bold) | 섹션 제목 |
| H3 | 24px | 600 (SemiBold) | 서브 섹션 |
| H4 | 20px | 600 (SemiBold) | 카드 제목 |
| Body | 16px | 400 (Regular) | 본문 텍스트 |
| Small | 14px | 400 (Regular) | 캡션, 설명 |
| Link | 16px | 400 (Regular) | 링크 텍스트 |

### 1.3 스페이싱 (간격)

```css
--spacing-xs: 4px;
--spacing-sm: 8px;
--spacing-md: 12px;
--spacing-lg: 16px;
--spacing-xl: 20px;
--spacing-2xl: 24px;
--spacing-3xl: 32px;
--spacing-4xl: 40px;
--spacing-5xl: 48px;
--input-height: 48px;
--button-height: 52px;
```

### 1.4 Border Radius (모서리 둥글기)

```css
--radius-xs: 8px;
--radius-sm: 12px;
--radius-md: 16px;
--radius-lg: 20px;
--radius-xl: 24px;
--radius-2xl: 32px;
--radius-3xl: 50px;
--radius-full: 9999px;
```

### 1.5 그림자 (Shadows)

#### 카드 그림자
```css
box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);
```

#### 버튼 그림자
```css
box-shadow: 0px 2px 2px rgba(0, 0, 0, 0.1);
```

---

## 2. 네비게이션 구조

### 2.1 메인 탭 (4개)
1. **홈 (Home)** - 메인 대시보드
2. **내 리스트 (My List)** - 저장된 관광지/장소
3. **통역 (Translator)** - 번역 도구
4. **설정 (Settings)** - 프로필 및 설정

### 2.2 화면 목록

#### 홈 스택
- HomeScreen - 메인 대시보드
- ChecklistScreen - 여행 체크리스트
- WeatherScreen - 날씨 비교
- CurrencyScreen - 환율 계산기
- SpotsScreen - 관광지 목록
- SpotDetailScreen - 관광지 상세
- PlacesScreen - 추천 장소
- PlaceDetailScreen - 장소 상세
- TravelTipsScreen - 여행 팁
- LongTermResidentScreen - 장기거주자 가이드 (프리미엄)
- EmergencyScreen - 응급 정보
- AirportGuideScreen - 공항 가이드
- CommunityTipsScreen - 커뮤니티 팁
- SearchScreen - 검색

#### 통역 스택
- TranslatorScreen - 텍스트 번역
- ImageTranslatorScreen - 이미지 번역
- PhrasesScreen - 상황별 회화

---

## 3. 데이터 파일 구조

### 데이터 파일 목록
```
migration-docs/
├── data/
│   ├── spots.json           # 관광지 16개
│   ├── places.json          # 추천 장소 18개+
│   ├── phrases.json         # 상황별 회화 200개+
│   ├── travel-tips.json     # 여행 팁 12개 섹션
│   ├── long-term-guide.json # 장기거주 가이드 30개+ 카테고리
│   └── checklist.json       # 체크리스트 항목
├── styles/
│   └── design-tokens.css    # CSS 변수
└── MIGRATION_GUIDE.md       # 이 문서
```

---

## 4. UI 컴포넌트 패턴

### 4.1 카드 컴포넌트
- Border Radius: 12-16px
- 배경색: 흰색 (#FFFFFF)
- 그림자: `0px 2px 4px rgba(0, 0, 0, 0.08)`
- 패딩: 16px

### 4.2 버튼
- **Primary Button**: 터키색 배경, 흰색 텍스트
- **Secondary Button**: 흰색 배경, 터키색 테두리/텍스트
- 높이: 52px
- Border Radius: 12px
- 최소 터치 영역: 44x44px

### 4.3 입력 필드
- 높이: 48px
- Border Radius: 12px
- 테두리: 1px solid #E0E0E0
- 포커스: 터키색 테두리

### 4.4 아이콘
- 라이브러리: Feather Icons
- 기본 크기: 24px
- 탭바 아이콘: 활성(터키색) / 비활성(회색 #999)

---

## 5. 반응형 레이아웃

### 브레이크포인트
- 모바일: < 768px
- 태블릿: 768px - 1024px
- 데스크톱: ≥ 1024px

### 그리드 시스템
- 관광지/장소/내 리스트: 데스크톱 5열, 태블릿 3열, 모바일 2열
- 가이드/팁: 데스크톱 2열, 모바일 1열

---

## 6. 특수 기능

### 6.1 다크모드
- 시스템 설정 따르기 또는 수동 전환
- 모든 색상은 라이트/다크 버전 필요

### 6.2 즐겨찾기 (하트 버튼)
- 관광지/장소 저장 기능
- 로컬 스토리지 또는 백엔드 동기화

### 6.3 프리미엄 콘텐츠
- 왕관 아이콘으로 표시 (MaterialCommunityIcons "crown")
- 크기: 22px
- 컨테이너: 30x30px

---

## 7. 이미지 에셋

### 필요한 이미지
1. 앱 아이콘 및 로고
2. 관광지 사진 16개
3. 추천 장소 사진 18개+
4. 스플래시 스크린
5. 빈 상태 일러스트레이션

### 이미지 경로 (원본)
원본 이미지는 `attached_assets/` 및 `attached_assets/stock_images/` 폴더에 위치

---

## 8. API 연동 (선택사항)

### 백엔드 정보
- 서버: Express.js
- 데이터베이스: PostgreSQL (Drizzle ORM)
- 포트: 3001

### 주요 엔드포인트
- `GET /api/checklist` - 체크리스트 조회
- `POST /api/checklist/bulk` - 체크리스트 일괄 업데이트
- `GET /api/spots` - 관광지 목록
- `GET /api/places` - 장소 목록

---

## 마이그레이션 체크리스트

- [ ] 디자인 토큰 CSS 변수 적용
- [ ] JSON 데이터 파일 import
- [ ] 이미지 에셋 복사/호스팅
- [ ] 컴포넌트 구조 변환 (React Native → React/HTML)
- [ ] 네비게이션 라우팅 설정
- [ ] 다크모드 지원
- [ ] 반응형 레이아웃 적용
- [ ] 즐겨찾기 기능 구현
- [ ] (선택) 백엔드 API 연동
