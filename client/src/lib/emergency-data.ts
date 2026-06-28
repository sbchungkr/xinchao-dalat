// SmartGuide Dalat v2.0 - 긴급상황 안내 데이터

export interface EmergencyContact {
  name: string;
  nameVi?: string;
  phone?: string;
  address?: string;
  note?: string;
  hours?: string;
  hasKorean?: boolean;
  kakaoId?: string;
}

export const EMERGENCY_NUMBERS = {
  police: "113",
  ambulance: "115",
  fire: "114",
  koreanEmbassy: "+84-24-3831-5110",
  emergencyHotline: "+82-2-3210-0404",
};

export const HOSPITALS: EmergencyContact[] = [
  {
    name: "람동성 종합병원",
    nameVi: "Bệnh viện Đa khoa tỉnh Lâm Đồng",
    phone: "115",
    address: "Đà Lạt, Lâm Đồng, Vietnam",
    hours: "응급은 115 또는 호텔 프론트를 통해 이송 요청",
    hasKorean: false,
    note: "달랏·람동 지역의 대표 공공 종합병원입니다. 중증·응급 상황은 먼저 115에 전화하고 현지 직원 도움을 받아 이동하세요.",
  },
  {
    name: "호안미 달랏 병원",
    nameVi: "Bệnh viện Hoàn Mỹ Đà Lạt",
    phone: "115",
    address: "Đà Lạt, Lâm Đồng, Vietnam",
    hours: "방문 전 호텔 프론트 또는 보험사에 운영 여부 확인",
    hasKorean: false,
    note: "달랏 시내에서 비교적 많이 이용되는 사립 병원입니다. 한국어 통역은 보장되지 않으니 번역앱과 여권·보험증서를 준비하세요.",
  },
  {
    name: "달랏 시내 클리닉/사립병원",
    nameVi: "Private clinics in Da Lat",
    phone: "115",
    address: "Da Lat city center, Lâm Đồng",
    hours: "경증 진료는 호텔·보험사 추천 병원 확인",
    hasKorean: false,
    note: "감기·장염·가벼운 상처는 시내 클리닉을 이용할 수 있지만, 교통사고·호흡곤란·심한 탈수는 바로 115 또는 종합병원으로 이동하세요.",
  },
];

export const KOREAN_PHARMACY: EmergencyContact = {
  name: "달랏 시내 약국 이용 가이드",
  nameVi: "Nhà thuốc tại Đà Lạt",
  phone: "115",
  address: "Da Lat city center, Lâm Đồng",
  kakaoId: "",
  hours: "약국별 상이, 야간에는 호텔 프론트에 문의",
  note: "한국어 약국 정보는 확인되지 않았습니다. 복용 중인 약은 영문 처방전·성분명을 함께 보여주세요.",
};

export const PASSPORT_LOSS_STEPS: string[] = [
  "침착 검토 → 여권 위치 재확인",
  "호텔 및 주변 직원 도움 요청",
  "경찰 분실신고서 받기",
  "주호치민 총영사관/영사콜센터에 연락",
  "그 서류로 출국",
];

// 여권 분실 상세 정보
export const PASSPORT_LOSS_DETAILS = {
  step1: {
    title: "1. 침착하게 먼저 확인",
    content: "여권은 잃어버린 것처럼 느껴도 호텔, 짐가방, 택시/그랩 좌석 아래 등에 두고 온 경우가 많아요.",
    tip: "최종으로 여권을 본 장소부터 다시 확인해보세요.",
  },
  step2: {
    title: "2. 가장 중요한 순서",
    items: [
      {
        subtitle: "호텔 프론트 및 주변 직원에게 즉시 알리기",
        content: "호텔 직원은 베트남어/현지 절차를 잘 알고, 경찰 신고나 영사관 연락을 같이 해줄 수 있어서 빠르게 진행돼요. CCTV 확인이나 식당·상점 연락도 도움 됩니다.",
      },
      {
        subtitle: "경찰 분실신고서 (Police Report) 받기",
        content: "여권 재발급 및 출국 절차에서 필수 서류. 호텔 직원이 같이 가주는 게 훨씬 수월해요.",
        phone: "베트남 경찰: 113 (긴급)",
      },
    ],
  },
  step3: {
    title: "3. 주호치민 대한민국 총영사관 또는 영사콜센터에 연락",
    content: "달랏에는 한국 총영사관이 없으므로 여권 분실·사고는 주호치민 총영사관 또는 영사콜센터를 통해 안내를 받는 것이 안전합니다.",
  },
  step4: {
    title: "4. 귀국용 문서 발급 받기",
    subtitle: "긴급여행증명서 (Emergency Travel Document)",
    content: "여권 대신 귀국용으로만 사용하는 문서. 1~2일 내 발급되는 경우가 많아요.",
    documents: [
      "경찰 분실확인서",
      "사진 1~2장",
      "항공권 정보",
      "여권 사본 (가능하면)",
    ],
    note: "달랏에서 바로 처리하기 어려운 경우 호치민 이동, 우편/대리 절차, 항공권 변경 여부를 공관과 먼저 확인하세요.",
  },
  step5: {
    title: "5. 출국 시 필수 체크",
    items: [
      "경찰 분실확인서",
      "총영사관에서 발급한 긴급여행증명서",
      "항공권 정보",
    ],
    warning: "베트남 출입국·공항 절차는 정해진 서류를 요구하므로 모든 서류를 정확하게 준비해야 합니다. 호텔, 항공사, 공관에 미리 확인하는 것이 안전합니다.",
  },
  consulate: {
    name: "주호치민 대한민국 총영사관 / 영사콜센터",
    address: "107 Nguyễn Du, District 1, Ho Chi Minh City, Vietnam",
    phone: "영사콜센터: +82-2-3210-0404",
    emergency: "긴급 상황은 영사콜센터 또는 총영사관 공식 홈페이지 최신 번호 확인",
    email: "공식 홈페이지에서 최신 이메일 확인",
  },
};

// 돈·교통 상황 팁
export const PASSPORT_MONEY_TIPS = [
  {
    title: "💳 돈이 없을 때",
    tip: "카드 결제나 호텔 보증으로 일시 해결 가능. 달랏 시내 은행/송금 취급 지점은 운영 시간이 짧을 수 있어 호텔 프론트에 먼저 문의하세요.",
  },
  {
    title: "🛫 비행기 변경",
    tip: "달랏공항 출발편 변경이 필요하면 항공사와 공관 안내를 함께 확인하세요. 여권 분실 사유를 설명하면 변경 수수료 안내를 받을 수 있습니다.",
  },
];

// 여권 분실 베트남어 표현
export const PASSPORT_PHRASE = {
  korean: "여권을 잃어버렸습니다. 한국 총영사관의 도움 필요해요.",
  vietnamese: "Tôi bị mất hộ chiếu. Tôi cần hỗ trợ từ tổng lãnh sự quán Hàn Quốc.",
};

export const THEFT_STEPS: string[] = [
  "디지털/금융 보안 조치 (기기 잠금, 카드 정지)",
  "현지 공안(경찰) 신고 → 폴리스 리포트 발급",
  "귀국 후 보험 청구 서류 준비",
  "여권도 도난 시 → 총영사관 방문",
];

// 물품 도난 상세 정보
export const THEFT_DETAILS = {
  step1: {
    title: "1. 디지털 및 금융 보안 (가장 먼저!)",
    content: "기기 도난 직후, 개인정보와 자산 보호를 위해 즉시 조치하세요.",
    items: [
      "아이폰: '나의 찾기(Find My)' → 분실 모드 + 데이터 원격 삭제",
      "안드로이드: '내 기기 찾기' → 기기 잠금 및 초기화",
      "한국 통신사에 SIM 카드 분실 신고 (소액결제 방지)",
      "신용카드 즉시 정지 (카드사 앱 또는 전화)",
      "삼성페이, 애플페이 서비스 정지",
    ],
  },
  step2: {
    title: "2. 현지 공안(경찰) 신고",
    content: "보험 청구를 위해 반드시 '폴리스 리포트(Bien Ban)'를 발급받으세요.",
    tips: [
      "사건 발생 구역의 관할 파출소(Phuong) 방문",
      "'잃어버렸다(Lost)'가 아닌 '도난당했다(Stolen)'로 기재",
      "베트남 공안은 영어가 안 통하는 경우 많음 → 호텔 직원 동행 권장",
    ],
  },
  step3: {
    title: "3. 귀국 후 보험 청구 준비",
    content: "현지에서 아래 서류를 챙겨오세요.",
    documents: [
      "폴리스 리포트 원본 (공안 직인 필수)",
      "도난 물품 목록 (영수증, 사진, 모델명, 구입 시기)",
      "경위서 (언제, 어디서, 어떻게 도난당했는지)",
    ],
  },
  warning: "가방 안에 여권도 있었다면, 공안 신고 후 즉시 주호치민 총영사관 또는 영사콜센터에 연락해 임시 여행문서 절차를 확인하세요.",
};

// 달랏 도난 유형
export const THEFT_TYPES = [
  {
    title: "오토바이 날치기",
    tip: "달랏 시내는 비교적 조용하지만 야시장·호수 주변 도로에서는 휴대폰을 도로 쪽으로 들고 사용하지 마세요.",
  },
  {
    title: "야시장/카페 소지품",
    tip: "달랏 야시장, 전망 카페, 식당에서는 의자 뒤 가방과 테이블 위 휴대폰을 항상 몸 가까이에 두세요.",
  },
  {
    title: "택시/그랩 하차 시",
    tip: "라라도/마일린/그랩 등 차량에서 내릴 때 휴대폰, 지갑, 여권 사본을 두고 내리지 않았는지 확인하세요.",
  },
];

// 물품 도난 예방 팁
export const THEFT_TIPS = [
  "외출 시 고액 현금과 여권은 호텔 금고에 보관",
  "가방은 항상 앞으로 메고 지퍼 잠금 확인",
  "달랏 야시장·쑤언흐엉 호수 주변에서는 휴대폰과 지갑을 안쪽 주머니에 보관",
];

export const ACCIDENT_STEPS: string[] = [
  "안전 확보",
  "115 또는 주변 도움 요청",
  "호텔·직원 통해 병원 이동",
  "국제병원 or 종합병원 진료",
  "보험 & 총영사관 활용",
];

// 사고/응급상황 상세 정보
export const ACCIDENT_DETAILS = {
  step1: {
    title: "1. 가장 먼저 할 일 (이 순서가 중요)",
    items: [
      {
        subtitle: "안전 확보",
        content: "교통사고·낙상·폭포/호수 사고 시 2차 사고 위험부터 차단하세요. 도로에서는 인도로 이동하고, 폭포·호수에서는 물가에서 떨어진 안전한 곳으로 이동하세요.",
      },
      {
        subtitle: "즉시 도움 요청",
        content: "구급차: 115 / 경찰: 113 / 소방: 114 (베트남 전국 공통)",
        tip: "영어 거의 안 통하는 경우 많음. 주변 베트남인이나 호텔 직원에게 전화 부탁하는 게 가장 빠름",
      },
    ],
  },
  step2: {
    title: "2. 혼자 해결하려고 하지 말고 이렇게 하세요",
    items: [
      {
        subtitle: "호텔·리조트 투숙 중이면",
        content: "무조건 프론트부터 연락하세요. 병원 추천, 115 호출, 택시/차량 연결, 번역 도움, 보험 서류 안내까지 달랏에서는 호텔이 가장 빠른 연결 창구가 됩니다.",
      },
      {
        subtitle: "식당·카페·관광지라면",
        content: "직원에게 바로 도움 요청. 폭포·케이블카·관광지·카페는 현장 직원이 가장 가까운 병원과 차량 연결을 알고 있는 경우가 많습니다.",
      },
    ],
  },
  step3: {
    title: "3. 국제병원 (외국인 친화)",
  },
  step4: {
    title: "4. 비용 & 보험 관련 (중요)",
    items: [
      {
        subtitle: "여행자보험이 있다면",
        content: "병원에서 여권 사본, 보험증서 요청. 일부 병원은 보험사에 직접 청구 불가 → 본인 결제 후 한국에서 청구",
      },
      {
        subtitle: "보험이 없다면",
        content: "응급치료는 선치료 후 비용 요구. 카드 결제 가능한 병원 많음",
      },
    ],
  },
  step5: {
    title: "5. 상황별 대처 요령",
  },
  step6: {
    title: "6. 한국인 여행자라면 추가로 할 것",
    content: "주호치민 대한민국 총영사관/영사콜센터: 사고·입원·사망·연락두절 시 가족 연락, 병원·경찰 협조 안내",
    tip: "의료 판단은 병원, 행정·연락은 총영사관",
  },
};

// 달랏 주요 병원 목록
export const DALAT_HOSPITALS = [
  {
    name: "람동성 종합병원",
    feature: "달랏·람동 지역 대표 공공 종합병원. 중증·응급 상황은 115로 이송 요청",
    phone: "115",
  },
  {
    name: "호안미 달랏 병원",
    feature: "달랏 시내 사립 병원. 운영 시간과 진료 가능 과목은 방문 전 확인",
    phone: "115",
  },
  {
    name: "시내 클리닉/사립병원",
    feature: "경증 진료용. 호텔 프론트나 보험사에 영어 가능 여부를 먼저 확인",
    phone: "호텔 문의",
  },
  {
    name: "호치민 대형 국제병원 후송",
    feature: "중증·수술·장기 입원이 필요한 경우 보험사와 협의해 호치민 후송을 검토",
    phone: "보험사/영사콜센터",
  },
];

// 상황별 대처 팁
export const ACCIDENT_SITUATION_TIPS = [
  {
    title: "교통사고",
    tip: "달랏은 언덕과 커브가 많아 오토바이 사고가 잦습니다. 움직일 수 있어도 바로 이동하지 말고 사진 촬영 후 경찰·보험사·병원 순서로 처리하세요.",
  },
  {
    title: "오토바이 사고",
    tip: "목·머리 통증이 있으면 헬멧을 억지로 벗기지 말고 115 또는 주변 직원에게 도움을 요청하세요.",
  },
  {
    title: "폭포/호수 사고",
    tip: "다딴라·프렌 폭포, 쑤언흐엉 호수 주변에서 미끄러짐·추락이 생기면 현장 직원에게 먼저 알리고 무리하게 이동하지 마세요.",
  },
  {
    title: "식중독·고열",
    tip: "달랏은 아침저녁 기온차가 커 감기·장염 증상이 겹치기 쉽습니다. 설사 + 고열 + 무기력 = 병원 바로",
  },
];

// 응급상황 베트남어 표현
export const ACCIDENT_PHRASES = [
  { korean: "사고 난 사람이 있어요. 구급차 불러주세요!", vietnamese: "Có người bị tai nạn. Xin gọi xe cấp cứu!" },
  { korean: "너무 아파요 / 숨쉬기 힘들어요 / 어지러워요", vietnamese: "Tôi rất đau / khó thở / chóng mặt." },
];

// 응급상황 소지품 팁
export const ACCIDENT_CHECKLIST = [
  "여권 사본",
  "보험증서 사진",
  "복용 중인 약 목록",
];

export const DASAMO_INFO = {
  name: "다사모 - 달랏을 사랑하는 사람들의 모임",
  url: "https://open.kakao.com/o/gzAeSaeg",
  description: "달랏 현지 한인 및 장기거주자 카카오톡 오픈채팅방입니다. 긴급 상황 시 병원·경찰·통역 연결 정보를 물어볼 수 있습니다.",
};

export const TIPS = {
  passport: "여권 사본과 여권용 사진을 미리 휴대폰에 저장해두면 분실 시 빠른 대처가 가능합니다.",
  theft: "외출 시 고액 현금과 여권은 호텔 금고에 보관하고, 사본만 휴대하세요.",
  accident: "달랏은 한국어 통역 병원이 제한적이므로, 응급 시 115·호텔 프론트·보험사·영사콜센터 순서로 연결할 수 있게 준비해 두세요.",
  community: "갑작스럽게 위급한 상황에 처하면 경황이 없는 경우가 많으니 이럴땐 먼저 현지 한인 단체 대화방(카카오톡)에 도움을 청해 보세요.",
  lostPerson: "아이/노인의 목걸이나 팔찌에 호텔명 + 보호자 연락처를 적어두고, 튀는 색(형광, 노랑, 빨강) 옷을 입히면 찾기 쉬워요.",
};

// 아이/노인 실종시 대응 단계
export const LOST_PERSON_STEPS: string[] = [
  "1. 마지막으로 본 장소에서 대기 (아이/노인은 되돌아오는 경우 많음)",
  "2. 한 명은 대기, 한 명만 100~200m 이내 주변 탐색",
  "3. 주변 직원에게 즉시 도움 요청 (호텔/야시장/관광지/카페 직원)",
  "4. 최근 사진과 옷 색상, 신발, 가방 특징 공유",
  "5. 호텔 통해 경찰(113) 연락 요청",
  "6. 씬짜오 달랏 관리자에게 연락하여 전체공지 요청",
  "   ↳ 메인화면 > 비즈니스문의/제안/제보/긴급공지요청 > 긴급공지 요청",
];

// 장소별 대응 팁
export const LOST_PERSON_LOCATION_TIPS = {
  beach: {
    title: "달랏 야시장/쑤언흐엉 호수",
    tip: "가장 마지막으로 본 지점에 한 명이 남고, 다른 한 명은 야시장 입구·호수 산책로·택시 승하차 지점을 순서대로 확인하세요.",
  },
  mall: {
    title: "쇼핑몰/마트 (GO!, Lotte Mart, Vincom 등)",
    tip: "안내데스크와 보안요원에게 사진을 보여주고 방송·CCTV 확인을 요청하세요.",
  },
  hotel: {
    title: "호텔 안에서",
    tip: "리셉션에서 CCTV 확인 요청. 호텔 직원들이 층별 수색 바로 시작",
  },
  tourist: {
    title: "관광지 (랑비앙산, 죽림선원, 다딴라 폭포 등)",
    tip: "입장권 매표소, 셔틀/지프 탑승장, 출구, 주차장 순서로 확인하고 현장 직원에게 사진을 공유하세요.",
  },
};

// 베트남어 도움 요청 문구
export const LOST_PERSON_PHRASES = {
  helpRequest: {
    korean: "제 아이 / 노인을 잃어버렸어요. 도와주세요.",
    vietnamese: "Tôi bị lạc mất con / người già. Xin giúp tôi với.",
  },
  callPolice: {
    korean: "제 아이가 길을 잃었어요. 경찰 불러주세요.",
    vietnamese: "Con tôi bị lạc. Xin giúp tôi gọi cảnh sát.",
  },
};

// 예방 조치
export const LOST_PERSON_PREVENTION = [
  "목걸이·팔찌에 호텔명 + 보호자 번호 기재",
  "핸드폰 주머니에 메모 (Hotel: ○○ Hotel, Phone: +82-10-XXXX-XXXX)",
  "튀는 색 옷 (형광, 노랑, 빨강) 입히기 - 모자보다 상의 색이 중요",
  "아이에게 '길 잃으면 경찰/유니폼 입은 사람에게 가' 알려주기",
];

// 아이/노인 실종 팁
export const LOST_PERSON_TIPS = [
  "아이/노인의 목걸이나 팔찌에 호텔명 + 보호자 연락처를 적어두고, 튀는 색(형광, 노랑, 빨강) 옷을 입히면 찾기 쉬워요.",
  "달랏관련 카카오톡 단톡방에 도움 요청하면 의외로 빨리 찾을 수 있어요.",
];
