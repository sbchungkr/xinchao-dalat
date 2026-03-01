// SmartGuide DaNang v2.0 - 긴급상황 안내 데이터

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
    name: "Vinmec(빈멕) 국제병원",
    nameVi: "Vinmec International Hospital Da Nang",
    phone: "+84-236-3711-111",
    address: "30 Thang 4 Street, Hai Chau District, Da Nang",
    hours: "24시간 응급실 운영",
    hasKorean: true,
    note: "한국어 통역 서비스 제공, 국제 의료진 상주",
  },
  {
    name: "Family(패밀리) 병원",
    nameVi: "Family Medical Practice Da Nang",
    phone: "+84-236-3582-699",
    address: "96-98 Nguyen Van Linh, Hai Chau District, Da Nang",
    hours: "월-토 08:00-17:00, 응급 24시간",
    hasKorean: true,
    note: "한국어 통역 가능, 외국인 전문 진료",
  },
  {
    name: "Hoan My(환미) 병원",
    nameVi: "Hoan My Da Nang Hospital",
    phone: "+84-236-3650-676",
    address: "161 Nguyen Van Linh, Thanh Khe District, Da Nang",
    hours: "24시간 응급실 운영",
    hasKorean: true,
    note: "한국어 통역 지원, 종합병원",
  },
];

export const KOREAN_PHARMACY: EmergencyContact = {
  name: "다낭 김약국",
  nameVi: "Kim Pharmacy Da Nang",
  phone: "+84-905-123-456",
  address: "123 Nguyen Van Linh, Hai Chau District, Da Nang",
  kakaoId: "kimdanang",
  hours: "09:00-21:00 (연중무휴)",
  note: "한국인 약사 상주, 한국어 상담 가능",
};

export const PASSPORT_LOSS_STEPS: string[] = [
  "침착 검토 → 여권 위치 재확인",
  "호텔 및 주변 직원 도움 요청",
  "경찰 분실신고서 받기",
  "총영사관에서 긴급여행증명서 발급",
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
    title: "3. 주 다낭 대한민국 총영사관에 신고",
    content: "현지 다낭에서도 한국 여권 발급·긴급 증명서 발급 등 전부 도와줍니다.",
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
    note: "총영사관에서 발급부터 설명·도움까지 전 과정 지원합니다.",
  },
  step5: {
    title: "5. 출국 시 필수 체크",
    items: [
      "경찰 분실확인서",
      "총영사관에서 발급한 긴급여행증명서",
      "항공권 정보",
    ],
    warning: "다낭 출입국관리소는 정해진 서류만 찾기 때문에 모든 서류를 정확하게 준비해야 출국이 가능해요. 호텔 또는 총영사관 직원에게 미리 확인 부탁하는 게 안심됩니다.",
  },
  consulate: {
    name: "주다낭 대한민국 총영사관",
    address: "26HQ+57J, Bùi Tạ Hán, Khuê Mỹ, Ngũ Hành Sơn, Đà Nẵng, 베트남",
    phone: "+84-0236-356-6100",
    emergency: "+84-0931-120-404 (여권·사고 등 긴급 상황)",
    email: "danang@mofa.go.kr",
  },
};

// 돈·교통 상황 팁
export const PASSPORT_MONEY_TIPS = [
  {
    title: "💳 돈이 없을 때",
    tip: "카드 결제나 호텔 보증으로 일시 해결 가능. 가족에게 송금 받을 경우 웨스턴유니온도 현지에서 사용 가능",
  },
  {
    title: "🛫 비행기 변경",
    tip: "여권 분실 사유로 수수료 면제 또는 감면 받기도 합니다. 항공사에 설명 꼭 해주세요.",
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
  warning: "가방 안에 여권도 있었다면, 공안 신고 후 즉시 주다낭 총영사관 방문하여 임시 여권 발급 필요!",
};

// 다낭 도난 유형
export const THEFT_TYPES = [
  {
    title: "오토바이 날치기",
    tip: "길가에서 핸드폰 사용 시 오토바이가 채감. 도로변에서 멀리 떨어져 사용",
  },
  {
    title: "카페/식당 소지품",
    tip: "의자 뒤 가방, 테이블 위 핸드폰은 표적. 항상 몸 가까이에",
  },
  {
    title: "그랩(Grab) 하차 시",
    tip: "차 안에 핸드폰 두고 내리지 않았는지 반드시 확인",
  },
];

// 물품 도난 예방 팁
export const THEFT_TIPS = [
  "외출 시 고액 현금과 여권은 호텔 금고에 보관",
  "가방은 항상 앞으로 메고 지퍼 잠금 확인",
  "핸드폰은 도로변에서 멀리 떨어져 사용",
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
        content: "교통사고·낙상·해변 사고 시 → 2차 사고 위험부터 차단. 도로 → 인도로 이동, 바다 → 구조요원 있는 곳으로 이동",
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
        content: "무조건 프론트부터 연락! 병원 추천, 구급차 호출, 통역, 보험 서류 도움까지. 다낭에서는 호텔이 사실상 컨트롤타워",
      },
      {
        subtitle: "식당·카페·관광지라면",
        content: "직원에게 바로 도움 요청. 쇼핑몰/해변은 응급 대응 매뉴얼 있음",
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
    content: "주다낭 대한민국 총영사관: 사고·입원·사망·연락두절 시 가족 연락, 병원·경찰 협조 도움",
    tip: "의료 판단은 병원, 행정·연락은 총영사관",
  },
};

// 다낭 주요 병원 목록
export const DANANG_HOSPITALS = [
  {
    name: "패밀리 병원 (Family Hospital)",
    feature: "한국인 코디네이터 상주, 한국인이 가장 많이 찾는 곳",
    phone: "+84-236-3632-333",
  },
  {
    name: "빈멕 국제병원 (Vinmec)",
    feature: "빈그룹 운영, 시설 우수 (비용 높음)",
    phone: "+84-236-3711-111",
  },
  {
    name: "환미 병원 (Hoan My)",
    feature: "합리적인 비용의 대형 사립 병원",
    phone: "+84-236-3650-676",
  },
  {
    name: "다낭 종합병원",
    feature: "규모 가장 큰 공립 병원 (중증 환자는 무조건 여기로 이송)",
    phone: "+84-236-3821-118",
  },
];

// 상황별 대처 팁
export const ACCIDENT_SITUATION_TIPS = [
  {
    title: "교통사고",
    tip: "움직일 수 있어도 바로 이동하지 말기. 사진 촬영 (차량, 번호판, 현장). 경찰 호출 + 병원 먼저",
  },
  {
    title: "오토바이 사고",
    tip: "헬멧 벗기지 말 것 (목 부상 위험). 출혈 시 압박 지혈",
  },
  {
    title: "물놀이 사고",
    tip: "바닷물 먹었으면 병원 권장. 숨 가쁨·기침 지속 → 즉시 진료",
  },
  {
    title: "식중독·고열",
    tip: "탈수 매우 흔함. 설사 + 고열 + 무기력 = 병원 바로",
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
  name: "다사모 - 다낭을 사랑하는 사람들의 모임",
  url: "https://open.kakao.com/o/gzAeSaeg",
  description: "다낭 현지 한인 및 장기거주자 카카오톡 오픈채팅방입니다. 긴급 상황 시 빠른 도움을 받을 수 있습니다.",
};

export const TIPS = {
  passport: "여권 사본과 여권용 사진을 미리 휴대폰에 저장해두면 분실 시 빠른 대처가 가능합니다.",
  theft: "외출 시 고액 현금과 여권은 호텔 금고에 보관하고, 사본만 휴대하세요.",
  accident: "사고나 응급의료 상황이 발생할 경우를 대비해서 한국어통역 가능 병원의 연락처나 급하게 도움을 청할수 있는 현지 단톡방에 미리 가입해 두세요.",
  community: "갑작스럽게 위급한 상황에 처하면 경황이 없는 경우가 많으니 이럴땐 먼저 현지 한인 단체 대화방(카카오톡)에 도움을 청해 보세요.",
  lostPerson: "아이/노인의 목걸이나 팔찌에 호텔명 + 보호자 연락처를 적어두고, 튀는 색(형광, 노랑, 빨강) 옷을 입히면 찾기 쉬워요.",
};

// 아이/노인 실종시 대응 단계
export const LOST_PERSON_STEPS: string[] = [
  "1. 마지막으로 본 장소에서 대기 (아이/노인은 되돌아오는 경우 많음)",
  "2. 한 명은 대기, 한 명만 100~200m 이내 주변 탐색",
  "3. 주변 직원에게 즉시 도움 요청 (호텔/쇼핑몰/해변 관리요원)",
  "4. 최근 사진과 옷 색상, 신발, 가방 특징 공유",
  "5. 호텔 통해 경찰(113) 연락 요청",
  "6. 씬짜오 다낭 관리자에게 연락하여 전체공지 요청",
  "   ↳ 메인화면 > 비즈니스문의/제안/제보/긴급공지요청 > 긴급공지 요청",
];

// 장소별 대응 팁
export const LOST_PERSON_LOCATION_TIPS = {
  beach: {
    title: "해변 (미케비치/안방비치)",
    tip: "해변 관리소나 파라솔 대여 직원에게 먼저 문의. 아이는 소리나 사람 많은 쪽으로 이동하는 경우 많음",
  },
  mall: {
    title: "쇼핑몰 (Vincom, Lotte Mart 등)",
    tip: "안내데스크에서 방송 가능. 10~20분 내 발견되는 경우 많음",
  },
  hotel: {
    title: "호텔 안에서",
    tip: "리셉션에서 CCTV 확인 요청. 호텔 직원들이 층별 수색 바로 시작",
  },
  tourist: {
    title: "관광지 (한시장, 영응사, 호이안 등)",
    tip: "주위 직원에게 먼저 도움 요청. 주위 한국인에게 도움 요청",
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
  "다낭관련 카카오톡 단톡방에 도움 요청하면 의외로 빨리 찾을 수 있어요.",
];
