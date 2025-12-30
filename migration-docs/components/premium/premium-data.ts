// SmartGuide DaNang v2.0 - 프리미엄/장기거주자용 정보 데이터
// React + Vite 웹앱용

export interface CategoryItem {
  title: string;
  description: string;
  icon?: string;
  link?: string;
}

export interface Category {
  id: string;
  title: string;
  icon: string;
  items: CategoryItem[];
  isPremium?: boolean;
  section: SectionType;
}

export type SectionType = 
  | "all"
  | "travel"
  | "essential"
  | "leisure"
  | "longstay"
  | "info"
  | "community";

export interface SectionFilter {
  id: SectionType;
  title: string;
  icon: string;
}

// 6개 섹션 필터
export const SECTION_FILTERS: SectionFilter[] = [
  { id: "all", title: "전체", icon: "grid" },
  { id: "travel", title: "여행코스", icon: "map" },
  { id: "essential", title: "생활필수", icon: "home" },
  { id: "leisure", title: "건강여가", icon: "heart" },
  { id: "longstay", title: "장기체류", icon: "briefcase" },
  { id: "info", title: "정보학습", icon: "book-open" },
  { id: "community", title: "커뮤니티", icon: "users" },
];

// 30+ 카테고리 데이터
export const CATEGORIES: Category[] = [
  {
    id: "monthly",
    title: "다낭 한달살기 가이드",
    icon: "home",
    isPremium: true,
    section: "travel",
    items: [
      { title: "숙소 구하기", description: "호텔, 원룸, 아파트 장기 렌탈" },
      { title: "식당 & 마트", description: "한식당, 로컬 마트, 배달앱" },
      { title: "취미 생활", description: "헬스장, 요가, 수영장 이용" },
      { title: "언어 학습", description: "베트남어 기초 회화" },
      { title: "오토바이 렌탈", description: "50cc, 전기 바이크 렌탈" },
    ],
  },
  {
    id: "courses",
    title: "유형별 여행코스",
    icon: "compass",
    section: "travel",
    items: [
      { title: "맛집 코스", description: "현지인 추천 맛집 투어 코스" },
      { title: "카페 코스", description: "인스타 감성 카페 투어" },
      { title: "힐링 코스", description: "스파, 마사지, 요가 힐링 여행" },
      { title: "액티비티 코스", description: "서핑, 스쿠버, 패러세일링" },
      { title: "카지노 코스", description: "다낭 카지노 가이드" },
      { title: "골프 코스", description: "골프장 소개 및 라운딩 팁" },
    ],
  },
  {
    id: "drive",
    title: "추천 드라이브 코스",
    icon: "navigation",
    section: "travel",
    items: [
      { title: "영응사 해변 드라이브", description: "다낭 → 영응사 → 인터컨티넨탈 해변" },
      { title: "하이번패스 코스", description: "다낭 → 하이번패스 → 랑코비치" },
      { title: "핫스프링파크 코스", description: "다낭 → 핫스프링파크 → 로컬마을" },
    ],
  },
  {
    id: "events",
    title: "시즌별 이벤트 & 축제",
    icon: "calendar",
    section: "travel",
    items: [
      { title: "뗏 (Tet) 설날", description: "음력 1~2월. 베트남 최대 명절. 많은 상점 휴무. 불꽃놀이, 꽃시장 볼거리." },
      { title: "국제불꽃축제", description: "6~7월 한강에서 개최. 각국 불꽃팀 경연. 무료 관람. 주변 교통 혼잡 주의." },
      { title: "호이안 등불축제", description: "매월 음력 14~15일 호이안 구시가지. 형형색색 등불, 배타기 체험. 저녁 방문 추천." },
      { title: "크리스마스 & 연말", description: "12월 성당, 호텔 장식 화려함. 핑크성당 인기 포토존. 연말 파티 클럽 다수." },
      { title: "독립기념일", description: "9월 2일 국경일. 공휴일로 일부 상점 휴무. 거리 퍼레이드, 불꽃놀이 있음." },
    ],
  },
  {
    id: "weather",
    title: "날씨 & 계절 가이드",
    icon: "cloud",
    section: "travel",
    items: [
      { title: "우기 & 건기", description: "건기: 2~8월 (맑음, 고온). 우기: 9~1월 (스콜, 태풍). 9~11월 가장 비 많음." },
      { title: "태풍 대비", description: "10~11월 태풍 시즌. 항공편 결항 가능. 숙소 고층 피하고, 비상식량 준비 권장." },
      { title: "계절별 여행 팁", description: "3~5월 해변 최적기. 6~8월 무더위 주의. 12~2월 선선하고 관광 성수기." },
      { title: "우기 여행 팁", description: "우기에도 오전 맑은 경우 많음. 우산/우비 필수. 실내 관광지 (바나힐, 박물관) 활용." },
    ],
  },
  {
    id: "hoian",
    title: "근교여행 호이안 가이드",
    icon: "map-pin",
    section: "travel",
    isPremium: true,
    items: [
      { title: "올드타운 관광", description: "입장권 12만동 (5개 명소 포함). 일본교, 복건회관, 풍흥고가 필수 코스. 낮에는 더워서 오후 4시 이후 방문 추천. 야간 등불거리 분위기 최고." },
      { title: "호이안 3대 맛집", description: "까오라우 (볶음 쌀국수) 4만동, 화이트로즈 (새우만두) 5만동, 반미푸옹 (반미) 3만동. 현지인 맛집은 줄 서서 대기. 점심시간 피하면 여유로움." },
      { title: "재단사 맞춤옷", description: "원피스 40~80만동, 정장 150~300만동, 아오자이 50~100만동. 1~2일 제작. 원단 선택 중요. 피팅 2회 이상 권장. 유명 재단사는 예약 필수." },
      { title: "안방비치", description: "호이안 해변 리조트 밀집 지역. 서핑 가능, 파도 좋음. 해변 레스토랑에서 해산물 식사. 선베드 10만동. 일몰 명소로 인기." },
      { title: "바구니배 체험", description: "코코넛숲 바구니배 투어 15~25만동. 뱃사공이 배 돌리기 묘기. 게잡이 체험 포함. 팁 5만동 정도. 오전 시원할 때 추천." },
      { title: "호이안 야시장", description: "저녁 6시부터 야시장 오픈. 등불 기념품, 수공예품 쇼핑. 흥정 필수 (50~70% 목표). 강변에서 소원등 띄우기 2만동." },
    ],
  },
  {
    id: "banahill",
    title: "바나힐 완벽가이드",
    icon: "sun",
    section: "travel",
    isPremium: true,
    items: [
      { title: "입장권 & 케이블카", description: "성인 85만동, 어린이 70만동 (온라인 예약 10% 할인). 케이블카 왕복, 놀이기구 무제한 포함. 식사 별도. 성수기 현장 구매시 대기 1시간 이상." },
      { title: "골든브릿지", description: "거대한 손 조형물이 다리를 받치는 인생샷 명소. 오전 9~10시 사람 적음. 오후는 대기줄 길어짐. 날씨 흐리면 안개로 시야 안 좋음." },
      { title: "놀이기구 가이드", description: "프리폴, 알파인코스터, 범퍼카, 회전목마 등 무료. 프리폴 스릴 만점, 알파인코스터 인기 1위. 대기시간 15~30분. 키 제한 있는 기구 확인." },
      { title: "식당 & 맥주", description: "푸드코트 뷔페 25~35만동, 단품 10~15만동. 맥주 페스티벌 기간 할인 행사. 프랑스 마을 카페에서 커피 한잔 추천. 물, 음료 가져가면 절약." },
      { title: "추천 코스 (6시간)", description: "오전 9시 입장 → 골든브릿지 (사진) → 프랑스마을 산책 → 점심 뷔페 → 놀이기구 → 알파인코스터 → 오후 3시 하산. 여유있게 8시간도 가능." },
      { title: "날씨 & 복장", description: "산 정상이라 시내보다 5~10도 낮음. 긴팔 또는 가디건 필수. 우기에는 우비 준비. 안개 끼면 골든브릿지 사진 어려움. 날씨 앱 체크 후 방문." },
    ],
  },
  {
    id: "restaurants",
    title: "다낭 맛집 TOP 30",
    icon: "coffee",
    section: "travel",
    isPremium: true,
    items: [
      { title: "해산물 맛집 BEST 5", description: "베만 (Be Man): 현지인 인기, 게 1kg 40만동, 저녁 웨이팅 1시간. 하이산꽌: 미케비치 바다뷰, 새우구이 필수. 반꾸옥: 조개구이 전문, 1인 15만동. 꽌94: 로컬 분위기, 가성비 최고. 랑짜이: 한국인 입맛, 마늘버터 새우 추천." },
      { title: "쌀국수 (퍼) 맛집", description: "퍼홍 (Pho Hong): 40년 전통, 4만동, 새벽부터 현지인 줄. 퍼29: 깔끔한 맛, 관광객 인기. 퍼리엔: 24시간 영업, 야식용. 퍼박: 소뼈 육수 진함, 현지인 단골. 아침 6시 오픈, 점심 전 품절 주의." },
      { title: "반미 맛집", description: "반미바 (Banh Mi Ba): 3만동에 푸짐한 양, 줄 서서 대기. 마담칸: 호이안 반미 퀸, 특제 소스. 반미휀: 속 재료 풍부, 테이크아웃 전용. 반미피닉스: 현지인 입소문, 2만동. 아침 식사로 최고." },
      { title: "분짜 & 분보 맛집", description: "분짜하노이: 숯불향 분짜 5만동, 하노이 스타일 정통. 분보후에: 매콤한 소고기 쌀국수 6만동, 레몬그라스 향. 분보남보: 건면 스타일, 비빔 추천. 분팃느엉: 숯불구이 돼지고기, 7만동. 좌석 좁음, 회전 빠름." },
      { title: "반쎄오 & 넴르이", description: "반쎄오바즈엉: 정통 베트남 부침개, 1장 4만동, 새우+고기 푸짐. 넴르이다낭: 직접 싸먹는 재미, 세트 8만동. 반꾸온: 쌀종이 말이, 담백한 맛 3만동. 채소와 소스 무한리필." },
      { title: "미꽝 & 까오라우", description: "미꽝1A: 다낭 대표 쌀국수, 국물 적고 면 쫄깃, 5만동. 미꽝바무이: 50년 전통, 현지인 맛집. 까오라우 (호이안): 호이안 가면 필수, 특유의 면발. 까오라우푸옹: 올드타운 인기, 4만동." },
      { title: "커피 & 카페 맛집", description: "콩카페: 코코넛 커피 필수, 인스타 감성. 하이랜드: 베트남 스타벅스급, 어디서나. 포미커피: 연유라떼 진함, 현지인 선호. 더커피하우스: 에어컨 시원, 노마드 작업용. 쓰어다 (사탕수수 주스) 1만동, 해변가 추천." },
      { title: "디저트 & 빙수", description: "쩨 (Che): 베트남 전통 디저트, 코코넛밀크+팥+젤리 3만동. 쩨바콩가이: 30가지 토핑 선택. 반플랜 (푸딩): 카라멜 풍미, 2만동. 아이스크림: 프랑지파니 고급 젤라또, 5만동. 망고빙수 현지 카페 8만동." },
      { title: "한식당 추천 TOP 5", description: "본가: 삼겹살 세트 25만동, 고기 질 좋음, 한인 1위. 고향집: 김치찌개 8만동, 집밥 느낌. 명동칼국수: 칼국수 7만동, 얼큰한 국물. 서울식당: 제육볶음 10만동. 한마음: 냉면 12만동, 여름 인기. 한인타운 밀집." },
      { title: "고급 레스토랑 TOP 3", description: "La Maison 1888: 미슐랭급 프렌치, 코스 150만동~, 인터컨 내부. Madame Lan: 고급 베트남 요리, 분위기 좋음, 세트 50만동. 논라쿠킹클래스: 요리 체험+식사, 80만동. 예약 필수." },
      { title: "루프탑 & 바", description: "스카이36: 노보텔 36층, 다낭 최고 전망, 칵테일 15만동~. 브릴리언트탑: 한강 야경, 맥주 5만동. 에덴루프탑: 미케비치 뷰, 선셋 타임 인기. 얼리버드 해피아워 30% 할인." },
      { title: "야시장 & 길거리 음식", description: "손짜야시장: 해산물 포장마차, 조개구이 1접시 5만동. 헬리오야시장: 관광객용, 다양한 메뉴. 반짱 (라이스페이퍼): 길거리 간식 2만동. 옥수수구이, 망고 스무디 1만동. 현금 준비 필수." },
    ],
  },
  {
    id: "medical",
    title: "의료 & 병원 가이드",
    icon: "plus-circle",
    section: "essential",
    items: [
      { title: "한국어 가능 병원", description: "패밀리메디컬 프랙티스, 빈멕 국제병원 등 한국어 통역 지원 병원. 다낭 패밀리메디컬은 24시간 응급 서비스 제공." },
      { title: "치과", description: "다낭치과, 스마일치과 등 한국인 전문 치과. 스케일링 30만동, 발치 50만동 수준. 예약 필수." },
      { title: "약국 이용법", description: "NHA THUOC (약국) 간판 찾기. 처방전 없이 대부분 약 구매 가능. 영어/한국어 약 이름 준비 권장." },
      { title: "응급상황 대처", description: "응급전화 115, 경찰 113. 빈멕병원 응급실 24시간 운영. 여행자보험 사본 항상 소지 권장." },
      { title: "건강검진 패키지", description: "빈멕, 패밀리메디컬에서 종합검진 가능. 가격 200~500만동. 결과 영문/한글 제공." },
      { title: "한의원 & 침술", description: "전통 베트남 침술원 다수. 1회 시술 15~30만동. 한국인 운영 한의원도 있음." },
    ],
  },
  {
    id: "finance",
    title: "금융 & 은행",
    icon: "credit-card",
    section: "essential",
    items: [
      { title: "은행 계좌 개설", description: "비자 소지자 계좌 개설 가능. Vietcombank, BIDV, Techcombank 추천. 여권, 비자, 거주지 증명 필요. 개설 수수료 약 10만동." },
      { title: "해외 송금", description: "Wise, 센트비(Sentbe) 가장 저렴. 은행 송금 수수료 높음. 100만원 송금시 Wise 약 5천원, 은행 약 3만원 차이." },
      { title: "세금 & 납부", description: "거주자 세금 5~35% 누진세. 자영업자 부가세 10%. 세금 납부는 온라인 뱅킹 또는 세무서 방문." },
      { title: "카드 사용 팁", description: "대부분 Visa/Master 가능. 현금 결제시 5~10% 할인 많음. ATM 출금 수수료 약 5~6만동." },
      { title: "모바일뱅킹", description: "Techcombank, VPBank 앱 영어 지원. 공과금, 전화요금 자동이체 설정 가능." },
    ],
  },
  {
    id: "telecom",
    title: "통신 & 인터넷",
    icon: "wifi",
    section: "essential",
    items: [
      { title: "장기 유심 요금제", description: "Viettel, Mobifone, Vinaphone 3사. 월 10만동~20만동으로 무제한 데이터. 여권 지참하여 대리점 방문." },
      { title: "유심 연장 방법", description: "앱으로 충전 또는 편의점에서 충전카드 구매. Momo, ZaloPay 앱으로 간편 충전 가능." },
      { title: "인터넷 설치", description: "FPT, Viettel, VNPT 3사. 월 20~40만동. 설치비 무료 또는 10만동 수준. 설치 1~3일 소요." },
      { title: "공유기 & 속도", description: "기본 제공 공유기 성능 낮음. 별도 구매 권장 (TP-Link 약 50만동). 100Mbps 기본, 200Mbps 업그레이드 가능." },
    ],
  },
  {
    id: "koreanfood",
    title: "한인 마트 & 식료품",
    icon: "shopping-cart",
    section: "essential",
    items: [
      { title: "한인마트", description: "한인마트 다낭점 (미케비치), K마트 (한강 근처). 라면, 김치, 고추장 등 한국 식품 구비. 한국보다 20~30% 비쌈." },
      { title: "배달앱", description: "Grab Food, ShopeeFood, Baemin Vietnam. 한식당 배달 가능. 배달비 1~3만동." },
      { title: "한식당 추천", description: "미케비치 한식거리, 용다리 인근 한식촌. 김치찌개 7~10만동, 삼겹살 세트 30만동 수준." },
      { title: "로컬마트 활용", description: "Big C, Lotte Mart, Go! 마트. 과일, 채소 저렴. Grab으로 대형마트 쇼핑 후 귀가." },
      { title: "정육점 & 해산물", description: "한시장 해산물 싱싱하고 저렴. 정육 그램당 가격 확인 필수. 흥정 가능." },
    ],
  },
  {
    id: "homeservice",
    title: "가사 서비스",
    icon: "tool",
    section: "essential",
    items: [
      { title: "청소 서비스", description: "정기 청소 월 100~200만동 (주 2~3회). 일회성 청소 20~30만동. 부동산 중개인 통해 연결 가능." },
      { title: "세탁 서비스", description: "세탁소 kg당 2~3만동. 드라이클리닝 별도 요금. Grab으로 픽업/배송 가능한 곳도 있음." },
      { title: "수리 업체", description: "에어컨, 전기, 배관 수리. 부동산 또는 건물 관리인 통해 연락. 출장비 10~20만동 + 수리비." },
      { title: "이사 서비스", description: "소형 이사 100~200만동, 대형 300~500만동. 한국인 이사업체 있음." },
      { title: "인테리어 업체", description: "한국인 운영 인테리어 업체 존재. 가구 제작, 리모델링 가능. 견적 무료." },
    ],
  },
  {
    id: "living",
    title: "생활 정보",
    icon: "shopping-bag",
    section: "essential",
    items: [
      { title: "대한민국 영사관", description: "긴급 연락처 및 위치" },
      { title: "가전제품", description: "전자제품 구매처" },
      { title: "오토바이 용품", description: "헬멧, 우의, 액세서리" },
      { title: "다이소", description: "생활용품 저렴하게 구매" },
      { title: "약국", description: "상비약 구매 및 처방" },
      { title: "유심 관리", description: "기한 확인 및 연장 방법" },
    ],
  },
  {
    id: "beauty",
    title: "미용 & 헤어샵",
    icon: "scissors",
    section: "essential",
    items: [
      { title: "한국인 헤어샵", description: "다낭 한인 미용실 다수 운영. 커트 15~25만동, 펌 80~150만동, 염색 50~100만동. 한국어 소통 가능하여 스타일 상담 편리. 미케비치, 한강 인근 집중 분포." },
      { title: "로컬 미용실", description: "베트남 로컬샵 커트 5~10만동으로 저렴. 언어 소통 어려움. 사진 준비 필수. 간단한 커트는 로컬샵도 괜찮음." },
      { title: "네일샵", description: "젤네일 20~40만동, 페디큐어 15~25만동. 세트 할인 많음. 위생 상태 확인 필수. 한국인 운영 샵은 50% 정도 비쌈." },
      { title: "피부관리샵", description: "페이셜 케어 30~50만동, 여드름 관리 40~60만동. 한국식 피부관리샵도 있음. 레이저 시술 가능한 클리닉은 별도." },
      { title: "왁싱 & 제모", description: "브라질리언 왁싱 25~40만동, 다리 왁싱 20~30만동. 위생 상태 꼭 확인. 1회용 도구 사용 여부 체크 권장." },
      { title: "남성 바버샵", description: "남성 전용 바버샵 증가 추세. 커트+면도 10~20만동. 클래식 스타일 전문. 예약 없이 방문 가능한 곳 많음." },
    ],
  },
  {
    id: "rentcar",
    title: "렌터카 & 픽업서비스",
    icon: "truck",
    section: "essential",
    items: [
      { title: "공항 픽업 서비스", description: "Grab 공항픽업 15~20만동, 호텔 픽업 무료~30만동, 한국인 픽업 서비스 25~40만동. 도착 시간 알려주면 게이트 앞 대기. 짐 많으면 7인승 요청." },
      { title: "골프장 픽업", description: "골프장 왕복 픽업 50~100만동 (거리별 상이). BRG, 몽고메리 등 주요 골프장 픽업 서비스. 사전 예약 필수. 새벽 티오프도 가능." },
      { title: "렌터카 (자가운전)", description: "4인승 하루 80~120만동, 7인승 120~180만동. 국제면허증 필수. 보험 포함 여부 확인. 베트남 교통법규 숙지 권장. 오토바이 많아 운전 주의." },
      { title: "기사포함 렌터카", description: "기사+차량 하루 150~250만동. 장거리 여행시 추천. 후에, 호이안, 바나힐 투어에 적합. 기사 식사비 별도 또는 포함 협의." },
      { title: "호이안 투어 차량", description: "다낭-호이안 왕복 차량 대절 80~120만동. 올드타운 드롭 후 자유여행, 지정 시간 픽업. 야시장까지 이용 가능." },
      { title: "후에 투어 차량", description: "다낭-후에 왕복 200~300만동. 하이번 패스 경유 또는 터널 경유 선택. 왕복 8~10시간 소요. 기사 점심 포함 협의." },
    ],
  },
  {
    id: "fitness",
    title: "헬스 & 운동시설",
    icon: "activity",
    section: "leisure",
    items: [
      { title: "헬스장", description: "캘리포니아 피트니스, 시티짐, 로컬 헬스장. 월 50~150만동. 장기 등록시 할인 많음." },
      { title: "수영장", description: "호텔 수영장 데이패스 10~20만동. 풀빌라 숙소 이용 추천. 공공 수영장 적음." },
      { title: "골프장", description: "BRG 다낭, 몽고메리링크스, 바나힐스 골프. 그린피 200~400만동. 캐디비 40~50만동 별도." },
      { title: "조깅코스", description: "미케비치 해변 (5km), 한강 산책로, 썬월드 공원. 이른 아침 또는 저녁 추천." },
      { title: "요가 & 필라테스", description: "외국인 대상 요가원 다수. 드롭인 20~30만동, 월정액 100~200만동." },
      { title: "축구 & 배드민턴", description: "풋살장 1시간 50만동 수준. 배드민턴장 예약 필수. 교민 동호회 활발." },
    ],
  },
  {
    id: "hobby",
    title: "취미 & 클래스",
    icon: "star",
    section: "leisure",
    items: [
      { title: "서핑", description: "미케비치 서핑스쿨 다수. 입문 레슨 60~100만동/2시간. 장비 렌탈 별도 20만동." },
      { title: "다이빙", description: "손트라반도, 참섬 다이빙 스팟. 체험 다이빙 150만동, 자격증 과정 800만동부터." },
      { title: "요리 클래스", description: "베트남 요리 클래스 30~50만동. 반미, 쌀국수, 스프링롤 만들기. 영어 진행." },
      { title: "동호회 활동", description: "골프, 축구, 러닝, 등산 동호회 활발. 카톡 단톡방, 페이스북 그룹 검색." },
      { title: "사진 & 미술", description: "사진 동호회, 미술 클래스 있음. 외국인 대상 영어 클래스도 운영." },
    ],
  },
  {
    id: "cafeworking",
    title: "카페 & 코워킹",
    icon: "coffee",
    section: "leisure",
    items: [
      { title: "노마드 카페 추천", description: "43 Factory, The Espresso Station, Cong Caphe. WiFi 빠르고 콘센트 많음. 아메리카노 4~6만동." },
      { title: "WiFi 속도", description: "대부분 카페 50~100Mbps. 스타벅스, 하이랜드 안정적. 호텔 라운지 무료 이용도 방법." },
      { title: "노트북 작업 에티켓", description: "피크타임(점심) 피하기. 음료 주문 후 2~3시간 이용 적절. 일부 카페 시간 제한 있음." },
      { title: "도서관 & 스터디카페", description: "다낭 공공도서관 외국인 이용 가능. 스터디카페 적음. 코워킹 스페이스가 대안." },
    ],
  },
  {
    id: "dating",
    title: "데이트 & 로맨스",
    icon: "sun",
    isPremium: true,
    section: "leisure",
    items: [
      { title: "데이트 코스", description: "썬월드 바나힐, 미케비치 선셋, 한강 야경, 호이안 등불거리. 로맨틱한 분위기 장소 다수." },
      { title: "레스토랑 추천", description: "스카이36 루프탑바, La Maison 1888, Madame Lan. 분위기 좋은 파인다이닝 15~50만동." },
      { title: "소셜 앱 활용", description: "틴더, 범블 외국인 많음. 프로필 사진 중요. 첫 만남은 공공장소에서." },
      { title: "문화 차이", description: "베트남 연애문화 보수적인 편. 가족 중시. 진지한 만남 원하는 경우 많음." },
    ],
  },
  {
    id: "entertainment",
    title: "유흥 & 엔터테인먼트",
    icon: "music",
    isPremium: true,
    section: "leisure",
    items: [
      { title: "골프장", description: "골프 예약 및 픽업 서비스" },
      { title: "카지노", description: "다낭 카지노 가이드" },
      { title: "클럽 & 바", description: "나이트라이프 정보" },
      { title: "마사지", description: "VIP 스파 & 마사지" },
      { title: "가라오케", description: "노래방 & 가라오케" },
    ],
  },
  {
    id: "massage",
    title: "마사지 & 스파 상세가이드",
    icon: "heart",
    section: "leisure",
    items: [
      { title: "로컬 마사지샵", description: "전신 마사지 1시간 15~25만동. 발마사지 1시간 10~15만동. 팁 2~5만동 별도. 미케비치, 한강변에 밀집. 호객행위 주의, 가격표 확인 후 입장." },
      { title: "프리미엄 스파", description: "헤라스파: 한국인 인기, 90분 50만동. 퀸스파: 청결하고 서비스 좋음, 60분 40만동. 예약 추천. 커플룸 별도 요금. 한국어 메뉴판 있음." },
      { title: "호텔 스파", description: "인터컨티넨탈 스파: 90분 150만동~, 최고급 시설. 하얏트 스파: 바다뷰, 120분 200만동. 숙박객 할인 있음. 사전 예약 필수. 팁 포함." },
      { title: "발마사지 전문", description: "로컬 발마사지샵 1시간 10만동부터. 지압 강도 조절 가능. 에어컨 시원한 곳 선택. 한국인 많이 찾는 곳은 가격 조금 높음." },
      { title: "타이 마사지", description: "타이 전통 마사지 1시간 20~30만동. 스트레칭 위주, 근육통에 효과. 강도 세니 약하게 요청 가능. 편한 옷 제공됨." },
      { title: "마사지 팁 & 주의사항", description: "팁은 서비스 만족시 3~5만동 적당. 귀중품 라커 보관. 서비스 범위 사전 확인 필수. 영수증 요청하면 제공. 불편하면 즉시 말하기." },
    ],
  },
  {
    id: "visa",
    title: "비자런",
    icon: "file-text",
    section: "longstay",
    items: [
      { title: "라오바오 비자런", description: "방법, 소요 시간, 비용 안내" },
      { title: "버스 이용", description: "대중교통 비자런 가이드" },
      { title: "린비자", description: "대행 서비스 이용 방법" },
      { title: "개인 렌트", description: "직접 차량 렌트 비자런" },
    ],
  },
  {
    id: "legal",
    title: "법률 & 행정",
    icon: "file",
    section: "longstay",
    items: [
      { title: "거주증 발급", description: "장기 비자 소지자 거주증(TRC) 발급 가능. 이민국 방문 또는 대행. 발급비 약 100만동." },
      { title: "공증 & 번역", description: "공증사무소에서 서류 공증. 번역 공증 1장 10~20만동. 한국 대사관 영사 확인 가능." },
      { title: "대사관 & 영사관", description: "주호치민 대사관 관할. 다낭 영사관 긴급 여권 발급 가능. 예약 필수 (02-36-357-9876)." },
      { title: "노동 허가증", description: "베트남 취업시 노동허가증 필수. 발급 2~3개월 소요. 고용주 스폰서 필요." },
      { title: "운전면허 전환", description: "한국 면허증 → 베트남 면허 전환 가능. 건강검진, 서류 준비 후 교통국 방문. 1~2주 소요." },
    ],
  },
  {
    id: "realestate",
    title: "부동산 & 렌탈",
    icon: "key",
    section: "longstay",
    items: [
      { title: "부동산 중개", description: "외국인 전문 부동산" },
      { title: "바이크 렌탈", description: "K바이크 등 장기 렌탈" },
      { title: "장기 거주 원룸", description: "월세 원룸 정보" },
      { title: "아파트", description: "가족 단위 아파트" },
      { title: "풀빌라", description: "프라이빗 풀빌라 렌탈" },
    ],
  },
  {
    id: "business",
    title: "비즈니스 & 원격근무",
    icon: "briefcase",
    section: "longstay",
    items: [
      { title: "코워킹 스페이스", description: "Toong, Dreamplex, Hub 등. 일일권 20~30만동, 월정액 200~400만동. 미케비치, 한강 인근 다수." },
      { title: "법인 설립", description: "외국인 법인 설립 가능. 컨설팅 업체 통해 진행 권장. 설립비 2000~5000만동. 1~3개월 소요." },
      { title: "세무 & 회계", description: "외국인 대상 세무사, 회계사 있음. 월 세무대행 100~300만동. 영어 서비스 가능." },
      { title: "비즈니스 비자", description: "DN 비자 (비즈니스), DT 비자 (투자자). 스폰서 기업 필요. 발급 1~2주." },
      { title: "은행 법인계좌", description: "법인 등록 후 계좌 개설 가능. Vietcombank, Sacombank 외국인 친화적. 서류 준비 많음." },
    ],
  },
  {
    id: "insurance",
    title: "보험 & 안전",
    icon: "shield",
    section: "longstay",
    items: [
      { title: "여행자보험", description: "한국 출국 전 가입 필수. 삼성화재, DB손보, 현대해상 등. 1개월 3~10만원대. 코로나 포함 확인." },
      { title: "현지 보험", description: "장기 체류시 현지 건강보험 가입 가능. Bao Viet, PVI 등. 연 500만~2000만동." },
      { title: "사기 주의사항", description: "택시 바가지, 환전 사기, 가짜 투어 주의. Grab 이용 권장. 환전은 공식 환전소에서." },
      { title: "안전 수칙", description: "귀중품 조심, 야간 외출시 주의. 오토바이 사고 가장 많음. 헬멧 필수 착용." },
      { title: "분실물 대처", description: "여권 분실시 영사관 연락. 카드 분실시 즉시 정지. 경찰 신고서(Police Report) 발급받기." },
    ],
  },
  {
    id: "education",
    title: "교육",
    icon: "book-open",
    section: "info",
    items: [
      { title: "대학교 어학당", description: "다낭대학교 베트남어 과정" },
      { title: "어학원", description: "한국인 대상 베트남어 학원" },
    ],
  },
  {
    id: "vietnamese",
    title: "베트남어 기초회화",
    icon: "message-circle",
    section: "info",
    items: [
      { title: "필수 표현 10가지", description: "Xin chao (씬짜오/안녕), Cam on (깜언/감사), Bao nhieu (바오니에우/얼마), Ngon (응온/맛있다), Khong (콩/아니오)" },
      { title: "숫자 & 가격", description: "Mot(1) Hai(2) Ba(3) Bon(4) Nam(5) Sau(6) Bay(7) Tam(8) Chin(9) Muoi(10). 10만동 = Muoi Ngan" },
      { title: "발음 요령", description: "성조 6개 주의. 글자 그대로 발음하면 통하지 않음. 유튜브 발음 강의 참고 권장." },
      { title: "베트남어 학원", description: "다낭대 어학당, 한국인 운영 학원 있음. 주 3회 월 200~400만동. 1:1 과외도 가능." },
      { title: "학습 앱", description: "Duolingo, Ling, Simply Learn Vietnamese. 기초 학습에 유용. 무료~월 1만원대." },
    ],
  },
  {
    id: "shopping",
    title: "쇼핑 & 면세",
    icon: "package",
    section: "info",
    items: [
      { title: "쇼핑몰", description: "빈컴플라자, 롯데마트, 빅C, 인디라마트. 브랜드 의류, 전자제품, 생활용품 구매 가능." },
      { title: "면세점", description: "다낭 공항 면세점 규모 작음. 인천공항 면세가 더 저렴한 경우 많음. 담배, 주류 면세 한도 확인." },
      { title: "택스리펀드", description: "200만동 이상 구매시 VAT 환급 가능. 공항 환급 창구 이용. 영수증, 택스리펀드 양식 필요." },
      { title: "로컬 시장", description: "한시장, 꼰시장 기념품 저렴. 흥정 필수 (처음 가격의 50~70% 목표). 현금 준비." },
      { title: "온라인 쇼핑", description: "Shopee, Lazada 베트남 대표 쇼핑앱. 배송 2~5일. 현금결제(COD) 가능." },
    ],
  },
  {
    id: "transport",
    title: "교통",
    icon: "truck",
    section: "info",
    items: [
      { title: "버스 터미널", description: "시외버스 이용 안내" },
      { title: "기차 예약", description: "vexere.com 이용법", link: "https://vexere.com" },
    ],
  },
  {
    id: "social",
    title: "소셜 & 커뮤니티",
    icon: "users",
    section: "community",
    items: [
      { title: "소셜 앱", description: "틴더, 미프, 헬로톡 활용법" },
      { title: "다낭 당근마켓", description: "개인 거래 플랫폼 (3일 주기)" },
      { title: "교민 할인샵", description: "씬짜오 다낭 10~30% 할인" },
    ],
  },
  {
    id: "guide",
    title: "개별 여행 가이드",
    icon: "user-check",
    section: "community",
    items: [
      { title: "베트남인 가이드", description: "현지인 가이드 연결" },
      { title: "한국인 가이드", description: "한국인 가이드 서비스" },
      { title: "한국어 통역", description: "비즈니스 통역 서비스" },
    ],
  },
  {
    id: "pets",
    title: "반려동물 동반 가이드",
    icon: "heart",
    section: "community",
    items: [
      { title: "펫프렌들리 숙소", description: "일부 아파트, 풀빌라 반려동물 허용. 사전 확인 필수. 추가 보증금 요구 가능." },
      { title: "동물병원", description: "다낭 펫 클리닉, 아시아펫 등. 예방접종, 건강검진 가능. 검진비 30~50만동." },
      { title: "검역 절차", description: "한국에서 반입시 광견병 항체검사, 건강증명서 필수. 베트남 도착 후 검역소 확인." },
      { title: "펫샵 & 용품", description: "PetMart, 로컬 펫샵 다수. 사료, 간식 한국보다 저렴. 수입 브랜드는 비슷하거나 비쌈." },
      { title: "펫시터 서비스", description: "외국인 대상 펫시터 있음. 하루 30~50만동. 카톡/Zalo로 예약." },
    ],
  },
];

// 섹션별 카테고리 필터링
export const getCategoriesBySection = (section: SectionType): Category[] => {
  if (section === "all") return CATEGORIES;
  return CATEGORIES.filter(cat => cat.section === section);
};

// 카테고리 ID로 조회
export const getCategoryById = (id: string): Category | null => {
  return CATEGORIES.find(cat => cat.id === id) || null;
};

// 프리미엄 카테고리만 필터링
export const getPremiumCategories = (): Category[] => {
  return CATEGORIES.filter(cat => cat.isPremium);
};

// 섹션별 카테고리 개수
export const getCategoriesCountBySection = (): Record<SectionType, number> => {
  const counts: Record<SectionType, number> = {
    all: CATEGORIES.length,
    travel: 0,
    essential: 0,
    leisure: 0,
    longstay: 0,
    info: 0,
    community: 0,
  };
  
  CATEGORIES.forEach(cat => {
    if (cat.section in counts) {
      counts[cat.section as SectionType]++;
    }
  });
  
  return counts;
};
