// SmartGuide DaNang v2.0 - 긴급상황 안내 데이터
// React + Vite 웹앱용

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

// 긴급 전화번호
export const EMERGENCY_NUMBERS = {
  police: "113",
  ambulance: "115",
  fire: "114",
  koreanEmbassy: "+84-24-3831-5110",
  emergencyHotline: "+82-2-3210-0404",
};

// 한국어 통역 가능 병원 (3개)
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

// 한국인 직원 약국
export const KOREAN_PHARMACY: EmergencyContact = {
  name: "다낭 김약국",
  nameVi: "Kim Pharmacy Da Nang",
  phone: "+84-905-123-456",
  address: "123 Nguyen Van Linh, Hai Chau District, Da Nang",
  kakaoId: "kimdanang",
  hours: "09:00-21:00 (연중무휴)",
  note: "한국인 약사 상주, 한국어 상담 가능",
};

// 여권 분실시 대처 방법
export const PASSPORT_LOSS_STEPS: string[] = [
  "1. 분실 즉시 현지 경찰서(공안)에 신고하여 분실 증명서 발급",
  "2. 주 베트남 대한민국 대사관/영사관에 연락",
  "3. 여권 분실 신고 및 여행증명서 발급 신청",
  "4. 필요서류: 여권용 사진 2매, 신분증 사본, 분실 증명서",
  "5. 여행증명서 발급까지 약 1-3일 소요 (긴급 시 당일 가능)",
];

// 물품 도난시 대처 방법
export const THEFT_STEPS: string[] = [
  "1. 가까운 경찰서(공안)에 즉시 신고 - 영문 신고서 요청",
  "2. 보험 청구를 위한 신고 접수증(Police Report) 수령",
  "3. 신용카드 분실 시 즉시 카드사에 분실 신고",
  "4. 여권 분실 시 대사관/영사관에 추가 신고",
  "5. 호텔 투숙 시 호텔 보안팀에도 신고",
];

// 사고/응급 의료 상황 대처 방법
export const ACCIDENT_STEPS: string[] = [
  "1. 즉시 응급 전화 115 (구급차) 또는 113 (경찰) 연락",
  "2. 근처 한국어 가능 병원으로 이동 (택시 또는 그랩 이용)",
  "3. 여행자 보험 긴급 연락처로 사고 통보",
  "4. 교통사고 시 반드시 경찰 신고 후 현장 보존",
  "5. 경미한 부상: 약국(Nha Thuoc)에서 기본 치료",
];

// 다사모 커뮤니티 정보
export const DASAMO_INFO = {
  name: "다사모 - 다낭을 사랑하는 사람들의 모임",
  url: "https://open.kakao.com/o/gzAeSaeg",
  description: "다낭 현지 한인 및 장기거주자 카카오톡 오픈채팅방입니다. 긴급 상황 시 빠른 도움을 받을 수 있습니다.",
};

// 팁 메시지
export const TIPS = {
  passport: "여권 사본과 여권용 사진을 미리 휴대폰에 저장해두면 분실 시 빠른 대처가 가능합니다.",
  theft: "외출 시 고액 현금과 여권은 호텔 금고에 보관하고, 사본만 휴대하세요.",
  community: "갑작스럽게 위급한 상황에 처하면 경황이 없는 경우가 많습니다. 이럴땐 당황하지 말고 제일 먼저 현지 한인 단체 대화방(카카오톡)에 도움을 청하세요.",
};
