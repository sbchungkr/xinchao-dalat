# SmartGuide DaNang v2.0 - 디자인 가이드라인

## 프로젝트 개요
- **앱 이름**: SmartGuide DaNang (스마트가이드 다낭)
- **타겟 사용자**: 다낭을 방문하는 한국인 여행자
- **언어**: 한국어 (Korean)
- **디자인 컨셉**: iOS 26 Liquid Glass 스타일 + 터키색(Turquoise) 테마

## 디자인 시스템

### 색상 팔레트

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

### 타이포그래피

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

### 스페이싱 (간격)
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

### Border Radius (모서리 둥글기)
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

### 그림자 (Shadows)
```css
--shadow-card: 0px 2px 4px rgba(0, 0, 0, 0.08);
--shadow-button: 0px 2px 2px rgba(0, 0, 0, 0.1);
--shadow-elevated: 0px 4px 8px rgba(0, 0, 0, 0.12);
--shadow-modal: 0px 8px 24px rgba(0, 0, 0, 0.16);
```

## UI 컴포넌트 패턴

### 카드 컴포넌트
- Border Radius: 12-16px
- 배경색: 흰색 (#FFFFFF)
- 그림자: `0px 2px 4px rgba(0, 0, 0, 0.08)`
- 패딩: 16px

### 버튼
- **Primary Button**: 터키색 배경, 흰색 텍스트
- **Secondary Button**: 흰색 배경, 터키색 테두리/텍스트
- 높이: 52px
- Border Radius: 12px
- 최소 터치 영역: 44x44px

### 입력 필드
- 높이: 48px
- Border Radius: 12px
- 테두리: 1px solid #E0E0E0
- 포커스: 터키색 테두리

### 아이콘
- 라이브러리: Lucide React
- 기본 크기: 24px
- 탭바 아이콘: 활성(터키색) / 비활성(회색 #999)

## 반응형 레이아웃

### 브레이크포인트
- 모바일: < 768px
- 태블릿: 768px - 1024px
- 데스크톱: ≥ 1024px

### 그리드 시스템
- 관광지/장소/내 리스트: 데스크톱 5열, 태블릿 3열, 모바일 2열
- 가이드/팁: 데스크톱 2열, 모바일 1열

## 특수 기능

### 다크모드
- 시스템 설정 따르기 또는 수동 전환
- 모든 색상은 라이트/다크 버전 필요

### 즐겨찾기 (하트 버튼)
- 관광지/장소 저장 기능
- 로컬 스토리지 또는 백엔드 동기화

### 프리미엄 콘텐츠
- 왕관 아이콘으로 표시
- 크기: 22px
- 컨테이너: 30x30px
