// SmartGuide DaNang v2.0 - 체크리스트 데이터 타입 및 초기 데이터
// React + Vite 웹앱용

export interface ChecklistLink {
  title: string;
  url: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  checked: boolean;
  expandable?: boolean;
  details?: string;
  links?: ChecklistLink[];
}

export interface ChecklistSection {
  id: string;
  title: string;
  icon: string;
  items: {
    id: string;
    text: string;
    checked: boolean;
  }[];
}

// 간단한 체크리스트 (v1 ChecklistScreen.tsx 기준)
export const INITIAL_CHECKLIST: ChecklistItem[] = [
  {
    id: "1",
    title: "여권 유효기간 확인",
    checked: false,
  },
  {
    id: "2",
    title: "비자 확인 (e-Visa/무비자)",
    checked: false,
    expandable: true,
    details: "베트남 e-Visa 신청이 필요한지 확인하세요",
    links: [{ title: "e-Visa 신청하기", url: "https://evisa.xuatnhapcanh.gov.vn" }],
  },
  {
    id: "3",
    title: "트래블 카드 준비",
    checked: false,
    expandable: true,
    details: "환전 수수료 절약을 위해 트래블 카드를 준비하세요",
  },
  {
    id: "4",
    title: "필수 앱 설치",
    checked: false,
    expandable: true,
    details: "여행 전 필수 앱들을 미리 설치하세요",
    links: [
      { title: "Grab 앱", url: "https://grab.com/download" },
      { title: "Google Maps", url: "https://maps.google.com" },
    ],
  },
  {
    id: "5",
    title: "호텔 예약 확인",
    checked: false,
  },
  {
    id: "6",
    title: "항공권 확인",
    checked: false,
  },
  {
    id: "7",
    title: "여행자 보험 가입",
    checked: false,
  },
  {
    id: "8",
    title: "수하물 규정 확인",
    checked: false,
    expandable: true,
    details: "액체류 100ml 이하. 베트남 입국 시 과일 반입 가능. 귀국 시 건어물/말린 과일만 가능.",
  },
];

// 섹션별 상세 체크리스트 (migration-docs/data/checklist.json 기준)
export const CHECKLIST_SECTIONS: ChecklistSection[] = [
  {
    id: "documents",
    title: "여권 및 서류",
    icon: "file-text",
    items: [
      { id: "passport", text: "여권 (유효기간 6개월 이상)", checked: false },
      { id: "passport-copy", text: "여권 사본", checked: false },
      { id: "flight-ticket", text: "항공권 예약 확인서", checked: false },
      { id: "hotel", text: "호텔 예약 확인서", checked: false },
      { id: "travel-insurance", text: "여행자 보험", checked: false },
      { id: "international-license", text: "국제운전면허증 (렌트 시)", checked: false },
      { id: "id-photos", text: "증명사진 (비자 발급용)", checked: false },
    ],
  },
  {
    id: "money",
    title: "현금 및 카드",
    icon: "credit-card",
    items: [
      { id: "cash-krw", text: "한국 원화 (환전용)", checked: false },
      { id: "cash-usd", text: "미국 달러 (현지 환전)", checked: false },
      { id: "credit-card", text: "신용카드 (Visa/Master)", checked: false },
      { id: "check-card", text: "체크카드", checked: false },
      { id: "emergency-cash", text: "비상금", checked: false },
    ],
  },
  {
    id: "electronics",
    title: "전자기기",
    icon: "smartphone",
    items: [
      { id: "phone", text: "스마트폰", checked: false },
      { id: "charger", text: "충전기 및 케이블", checked: false },
      { id: "adapter", text: "220V 어댑터 (한국과 동일)", checked: false },
      { id: "power-bank", text: "보조 배터리", checked: false },
      { id: "camera", text: "카메라", checked: false },
      { id: "earphones", text: "이어폰/헤드폰", checked: false },
      { id: "sim-card", text: "유심/eSIM (현지 구매 가능)", checked: false },
    ],
  },
  {
    id: "clothes",
    title: "의류 및 잡화",
    icon: "shopping-bag",
    items: [
      { id: "summer-clothes", text: "여름옷 (반팔, 반바지)", checked: false },
      { id: "cardigan", text: "가디건/얇은 겉옷", checked: false },
      { id: "swimsuit", text: "수영복", checked: false },
      { id: "underwear", text: "속옷 및 양말", checked: false },
      { id: "pajamas", text: "잠옷", checked: false },
      { id: "sneakers", text: "편한 운동화", checked: false },
      { id: "sandals", text: "샌들/슬리퍼", checked: false },
      { id: "hat", text: "모자", checked: false },
      { id: "sunglasses", text: "선글라스", checked: false },
    ],
  },
  {
    id: "toiletries",
    title: "세면도구 및 화장품",
    icon: "droplet",
    items: [
      { id: "sunscreen", text: "선크림 (SPF50+)", checked: false },
      { id: "basic-skincare", text: "기초화장품", checked: false },
      { id: "toothbrush", text: "칫솔 및 치약", checked: false },
      { id: "shampoo", text: "샴푸/바디워시 (소량)", checked: false },
      { id: "insect-repellent", text: "모기 기피제", checked: false },
      { id: "razor", text: "면도기", checked: false },
      { id: "contact-lens", text: "콘택트렌즈/용액", checked: false },
    ],
  },
  {
    id: "medicine",
    title: "의약품",
    icon: "plus-circle",
    items: [
      { id: "digestive", text: "소화제", checked: false },
      { id: "diarrhea-medicine", text: "지사제 (설사약)", checked: false },
      { id: "cold-medicine", text: "감기약", checked: false },
      { id: "pain-reliever", text: "진통제", checked: false },
      { id: "bandaid", text: "반창고", checked: false },
      { id: "allergy-medicine", text: "알레르기약", checked: false },
      { id: "prescription", text: "처방약 (필요시)", checked: false },
    ],
  },
  {
    id: "accessories",
    title: "여행 용품",
    icon: "briefcase",
    items: [
      { id: "backpack", text: "여행용 가방", checked: false },
      { id: "daypack", text: "데이백/크로스백", checked: false },
      { id: "umbrella", text: "우산/우비", checked: false },
      { id: "neck-pillow", text: "목베개", checked: false },
      { id: "eye-mask", text: "안대", checked: false },
      { id: "luggage-lock", text: "자물쇠", checked: false },
      { id: "waterproof-bag", text: "방수팩", checked: false },
      { id: "plastic-bags", text: "비닐백 (젖은 물건용)", checked: false },
    ],
  },
  {
    id: "apps",
    title: "앱 설치",
    icon: "download",
    items: [
      { id: "grab-app", text: "Grab (택시/음식배달)", checked: false },
      { id: "google-maps", text: "Google Maps", checked: false },
      { id: "papago", text: "파파고 (번역)", checked: false },
      { id: "kakaomap", text: "카카오맵", checked: false },
      { id: "indrive", text: "inDrive (차량 호출)", checked: false },
      { id: "agoda", text: "Agoda/Booking", checked: false },
    ],
  },
];

export const CHECKLIST_DESCRIPTION = "다낭 여행 전 필수 준비물 체크리스트입니다. 항목을 탭하여 체크하세요!";
