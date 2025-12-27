// SmartGuide DaNang v2.0 - 추천업소 데이터 타입 및 초기 데이터
// React + Vite 웹앱용

export interface Place {
  id: string;
  name: string;
  category: PlaceCategory;
  rating: number;
  reviews: string;
  description: string;
  image: string;
  address?: string;
}

export interface PriceItem {
  name: string;
  price: string;
}

export interface PlaceDetail {
  name: string;
  category: PlaceCategory;
  rating: number;
  reviews: string;
  description: string;
  address: string;
  hours: string;
  phone: string;
  website?: string;
  mapUrl?: string;
  services: string[];
  image: string;
  priceList?: PriceItem[];
  priceListTitle?: string;
}

// 업소 카테고리 (12개)
export type PlaceCategory = 
  | "전체"
  | "호텔"
  | "식당"
  | "카페"
  | "마사지"
  | "쇼핑"
  | "아파트"
  | "약국"
  | "바이크렌탈"
  | "클럽"
  | "주점"
  | "마트";

export const CATEGORIES: PlaceCategory[] = [
  "전체", "호텔", "식당", "카페", "마사지", "쇼핑",
  "아파트", "약국", "바이크렌탈", "클럽", "주점", "마트"
];

// 업소 리스트 데이터 (14개)
export const PLACES: Place[] = [
  {
    id: "1",
    name: "헤라 스파 & 마사지",
    category: "마사지",
    rating: 4.7,
    reviews: "520개 리뷰",
    description: "한국식 서비스의 프리미엄 스파 경험",
    image: "/images/places/spa-massage.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "2",
    name: "하이산꽌 레스토랑",
    category: "식당",
    rating: 4.5,
    reviews: "1.2천개 리뷰",
    description: "바다 전망과 함께하는 신선한 해산물",
    image: "/images/places/seafood-restaurant.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "3",
    name: "퓨전 스위트 다낭",
    category: "호텔",
    rating: 4.6,
    reviews: "890개 리뷰",
    description: "스파가 포함된 모던 비치프론트 호텔",
    image: "/images/places/luxury-hotel.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "4",
    name: "43 팩토리 커피",
    category: "카페",
    rating: 4.8,
    reviews: "650개 리뷰",
    description: "인더스트리얼 분위기의 스페셜티 커피",
    image: "/images/places/industrial-cafe.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "5",
    name: "한시장",
    category: "쇼핑",
    rating: 4.2,
    reviews: "2.1천개 리뷰",
    description: "기념품과 현지 특산품이 가득한 전통시장",
    image: "/images/places/han-market.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "6",
    name: "마담란 레스토랑",
    category: "식당",
    rating: 4.4,
    reviews: "980개 리뷰",
    description: "우아한 분위기의 정통 베트남 요리",
    image: "/images/places/vietnamese-restaurant.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "7",
    name: "다낭 스카이라인 아파트",
    category: "아파트",
    rating: 4.5,
    reviews: "320개 리뷰",
    description: "장기 거주자를 위한 모던 아파트",
    image: "/images/places/modern-apartment.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "8",
    name: "파마시티 약국",
    category: "약국",
    rating: 4.3,
    reviews: "180개 리뷰",
    description: "한국어 가능한 직원이 있는 약국",
    image: "/images/places/pharmacy.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "9",
    name: "JP Motors Rental Shop",
    category: "바이크렌탈",
    rating: 4.6,
    reviews: "450개 리뷰",
    description: "합리적인 가격의 바이크 렌탈 서비스",
    image: "/images/places/motorbike-rental.jpg",
    address: "35 Phan Tôn, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng",
  },
  {
    id: "10",
    name: "스카이36 클럽",
    category: "클럽",
    rating: 4.4,
    reviews: "720개 리뷰",
    description: "다낭 최고층 루프탑 나이트클럽",
    image: "/images/places/rooftop-club.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "11",
    name: "한인타운 포차",
    category: "주점",
    rating: 4.2,
    reviews: "280개 리뷰",
    description: "한국식 포장마차 분위기의 주점",
    image: "/images/places/korean-bar.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "12",
    name: "Go마트 다낭점",
    category: "마트",
    rating: 4.5,
    reviews: "1.5천개 리뷰",
    description: "생필품부터 기념품까지 한번에",
    image: "/images/places/supermarket.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "13",
    name: "롯데마트 다낭점",
    category: "마트",
    rating: 4.6,
    reviews: "980개 리뷰",
    description: "한국 식품과 생필품이 가득한 마트",
    image: "/images/places/lotte-mart.jpg",
    address: "Da Nang, Vietnam",
  },
  {
    id: "14",
    name: "미국사장님 오토바이렌탈",
    category: "바이크렌탈",
    rating: 4.6,
    reviews: "30개 리뷰",
    description: "보증금 없이 저렴하게 렌탈 가능",
    image: "/images/places/bike-rental-2.jpg",
    address: "26 Lê Lộ, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng",
  },
];

// 업소 상세 데이터 (14개)
export const PLACES_DETAIL: Record<string, PlaceDetail> = {
  "1": {
    name: "헤라 스파 & 마사지",
    category: "마사지",
    rating: 4.7,
    reviews: "520개 리뷰",
    description: "헤라 스파는 한국식 서비스로 프리미엄 마사지와 스파 경험을 제공합니다. 숙련된 테라피스트들이 전통 베트남 마사지부터 현대적인 웰니스 테라피까지 다양한 서비스를 제공합니다.",
    address: "123 Vo Nguyen Giap, Son Tra, 다낭",
    hours: "오전 10:00 - 오후 11:00",
    phone: "+84 236 3888 888",
    website: "https://heraspa.vn",
    services: ["전신 마사지", "발 마사지", "페이셜 케어", "아로마테라피"],
    image: "/images/places/spa-massage.jpg",
    priceList: [
      { name: "전신 마사지 60분", price: "350,000 VND" },
      { name: "전신 마사지 90분", price: "500,000 VND" },
      { name: "발 마사지 60분", price: "200,000 VND" },
      { name: "아로마 테라피 90분", price: "600,000 VND" },
      { name: "페이셜 케어 60분", price: "450,000 VND" },
    ],
    priceListTitle: "추천 서비스",
  },
  "2": {
    name: "하이산꽌 레스토랑",
    category: "식당",
    rating: 4.5,
    reviews: "1.2천개 리뷰",
    description: "매일 잡아올린 신선한 해산물로 유명합니다. 바다 전망을 즐기며 베트남 해안 요리를 맛보세요. 특히 랍스터 구이, 찜 게, 소금 구이 생선이 인기입니다.",
    address: "456 Hoang Sa, Son Tra, 다낭",
    hours: "오전 11:00 - 오후 10:00",
    phone: "+84 236 3999 999",
    website: "https://haisanquan.vn",
    services: ["매장 식사", "프라이빗 룸", "바다 전망", "단체 예약"],
    image: "/images/places/seafood-restaurant.jpg",
    priceList: [
      { name: "랍스터 구이 (1kg)", price: "1,200,000 VND" },
      { name: "킹크랩 찜 (1kg)", price: "1,500,000 VND" },
      { name: "새우 소금구이 (500g)", price: "350,000 VND" },
      { name: "해산물 모듬 (2인)", price: "800,000 VND" },
      { name: "쌀국수 해산물", price: "120,000 VND" },
    ],
    priceListTitle: "추천 메뉴",
  },
  "3": {
    name: "퓨전 스위트 다낭",
    category: "호텔",
    rating: 4.6,
    reviews: "890개 리뷰",
    description: "매일 무료 스파 서비스가 포함된 모던 비치프론트 호텔입니다. 프라이빗 비치와 파노라마 오션 뷰로 완벽한 휴식을 즐기세요.",
    address: "Vo Nguyen Giap, My An, Ngu Hanh Son, 다낭",
    hours: "체크인: 오후 2시 | 체크아웃: 정오 12시",
    phone: "+84 236 3919 999",
    website: "https://fusionsuites.com",
    services: ["무료 스파", "수영장", "비치 액세스", "공항 픽업"],
    image: "/images/places/luxury-hotel.jpg",
  },
  "4": {
    name: "43 팩토리 커피",
    category: "카페",
    rating: 4.8,
    reviews: "650개 리뷰",
    description: "인더스트리얼 분위기의 스페셜티 커피 로스터스. 베트남 싱글 오리진 커피와 혁신적인 추출 방식으로 유명합니다. 커피 애호가라면 필수 방문!",
    address: "789 Tran Phu, Hai Chau, 다낭",
    hours: "오전 7:00 - 오후 10:00",
    phone: "+84 236 3777 777",
    website: "https://43factory.coffee",
    services: ["싱글 오리진 커피", "로스팅 투어", "원두 판매", "와이파이"],
    image: "/images/places/industrial-cafe.jpg",
    priceList: [
      { name: "베트남 드립커피", price: "45,000 VND" },
      { name: "카페 쓰어다 (연유커피)", price: "40,000 VND" },
      { name: "에스프레소", price: "55,000 VND" },
      { name: "카페라떼", price: "65,000 VND" },
      { name: "코코넛 커피", price: "70,000 VND" },
    ],
    priceListTitle: "추천 음료",
  },
  "5": {
    name: "한시장",
    category: "쇼핑",
    rating: 4.2,
    reviews: "2.1천개 리뷰",
    description: "다낭에서 가장 유명한 전통시장입니다. 기념품, 실크 제품부터 현지 간식, 신선한 농산물까지 모든 것을 찾을 수 있습니다. 현지 문화를 체험하기에 좋습니다.",
    address: "119 Tran Phu, Hai Chau 1, Hai Chau, 다낭",
    hours: "오전 6:00 - 오후 7:00",
    phone: "해당없음",
    services: ["기념품", "실크 제품", "현지 간식", "흥정 가능"],
    image: "/images/places/han-market.jpg",
  },
  "6": {
    name: "마담란 레스토랑",
    category: "식당",
    rating: 4.4,
    reviews: "980개 리뷰",
    description: "아름다운 분위기에서 정통 베트남 요리를 즐길 수 있습니다. 미꽝, 반쎄오 등 중부 베트남 특산 요리가 유명합니다.",
    address: "4 Bach Dang, Hai Chau, 다낭",
    hours: "오전 10:00 - 오후 10:00",
    phone: "+84 236 3561 561",
    website: "https://madamlan.com",
    services: ["채식 옵션", "에어컨", "영어 메뉴", "단체 환영"],
    image: "/images/places/vietnamese-restaurant.jpg",
    priceList: [
      { name: "미꽝 (Mì Quảng)", price: "65,000 VND" },
      { name: "반쎄오 (Bánh Xèo)", price: "80,000 VND" },
      { name: "분짜 (Bún Chả)", price: "75,000 VND" },
      { name: "쌀국수 (Phở)", price: "60,000 VND" },
      { name: "반미 (Bánh Mì)", price: "35,000 VND" },
    ],
    priceListTitle: "추천 메뉴",
  },
  "7": {
    name: "다낭 스카이라인 아파트",
    category: "아파트",
    rating: 4.5,
    reviews: "320개 리뷰",
    description: "한강(Han River) 전망의 고급 아파트입니다. 장기 거주자를 위한 풀옵션 원룸부터 패밀리 타입까지 다양한 유형을 제공합니다. 24시간 보안, 수영장, 헬스장 완비.",
    address: "88 Tran Hung Dao, Hai Chau, 다낭",
    hours: "관리실: 오전 8:00 - 오후 10:00",
    phone: "+84 236 3666 666",
    website: "https://skylineapartment.vn",
    services: ["풀옵션", "수영장", "헬스장", "24시간 보안"],
    image: "/images/places/modern-apartment.jpg",
    priceList: [
      { name: "스튜디오 (25㎡)", price: "8,000,000 VND/월" },
      { name: "원룸 (35㎡)", price: "10,000,000 VND/월" },
      { name: "1베드룸 (50㎡)", price: "15,000,000 VND/월" },
      { name: "2베드룸 (80㎡)", price: "22,000,000 VND/월" },
      { name: "펜트하우스 (120㎡)", price: "35,000,000 VND/월" },
    ],
    priceListTitle: "룸타입 & 월세",
  },
  "8": {
    name: "파마시티 약국",
    category: "약국",
    rating: 4.3,
    reviews: "180개 리뷰",
    description: "한국어 가능한 직원이 상주하는 대형 약국입니다. 처방전 없이 구매 가능한 일반 의약품과 건강식품, 화장품까지 다양하게 구비되어 있습니다. 한국 약품도 일부 취급합니다.",
    address: "256 Nguyen Van Linh, Hai Chau, 다낭",
    hours: "오전 7:30 - 오후 10:00",
    phone: "+84 236 3555 555",
    website: "https://pharmacity.vn",
    services: ["한국어 상담", "일반 의약품", "건강식품", "화장품"],
    image: "/images/places/pharmacy.jpg",
    priceList: [
      { name: "타이레놀 (10정)", price: "35,000 VND" },
      { name: "판피린 (감기약)", price: "45,000 VND" },
      { name: "정로환 (소화제)", price: "80,000 VND" },
      { name: "후시딘 (상처연고)", price: "55,000 VND" },
      { name: "비타민C (30정)", price: "120,000 VND" },
    ],
    priceListTitle: "인기 약품",
  },
  "9": {
    name: "JP Motors Rental Shop",
    category: "바이크렌탈",
    rating: 4.6,
    reviews: "450개 리뷰",
    description: "합리적인 가격으로 스쿠터와 오토바이를 렌탈할 수 있습니다. 신형 Honda, Yamaha 차량을 보유하고 있으며, 헬멧 무료 제공. 호텔 배달 서비스도 가능합니다.",
    address: "35 Phan Tôn, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng",
    hours: "오전 7:00 - 오후 9:00",
    phone: "+84 777 520 583",
    website: "https://jpmotorsrentalshop.com",
    mapUrl: "https://maps.app.goo.gl/8fCENfgzacetkKxHA",
    services: ["호텔 배달", "헬멧 무료", "보험 포함", "장기 할인"],
    image: "/images/places/motorbike-rental.jpg",
    priceList: [
      { name: "Honda Vision 110cc", price: "1,500,000 VND/월" },
      { name: "Honda Air Blade 125cc", price: "1,800,000 VND/월" },
      { name: "Yamaha NVX 155cc", price: "2,200,000 VND/월" },
      { name: "Honda SH 150cc", price: "3,000,000 VND/월" },
      { name: "Honda Winner X 150cc", price: "2,500,000 VND/월" },
    ],
    priceListTitle: "인기 오토바이 & 월렌탈",
  },
  "10": {
    name: "스카이36 클럽",
    category: "클럽",
    rating: 4.4,
    reviews: "720개 리뷰",
    description: "다낭 최고층 루프탑 나이트클럽입니다. 36층에서 다낭 시내와 한강의 야경을 감상하며 최신 EDM과 K-POP을 즐길 수 있습니다. 유명 DJ들의 라이브 공연도 정기적으로 진행됩니다.",
    address: "Novotel Danang Premier Han River, 36 Bach Dang, 다낭",
    hours: "오후 8:00 - 새벽 2:00",
    phone: "+84 236 3333 333",
    website: "https://sky36.vn",
    services: ["루프탑 바", "DJ 공연", "VIP 룸", "야경 명소"],
    image: "/images/places/rooftop-club.jpg",
  },
  "11": {
    name: "한인타운 포차",
    category: "주점",
    rating: 4.2,
    reviews: "280개 리뷰",
    description: "한국식 포장마차 분위기의 정통 한국 주점입니다. 삼겹살, 치킨, 부침개 등 다양한 안주와 함께 소주, 맥주를 즐길 수 있습니다. 한국인 사장님이 직접 운영하여 고향의 맛을 그대로 느낄 수 있습니다.",
    address: "123 An Thuong 4, Ngu Hanh Son, 다낭",
    hours: "오후 5:00 - 새벽 1:00",
    phone: "+84 236 3222 222",
    services: ["한국 소주", "삼겹살", "치킨", "노래방"],
    image: "/images/places/korean-bar.jpg",
  },
  "12": {
    name: "Go마트 다낭점",
    category: "마트",
    rating: 4.5,
    reviews: "1.5천개 리뷰",
    description: "다낭 최대 규모의 대형마트입니다. 생필품, 식료품부터 의류, 전자제품, 기념품까지 한 곳에서 모두 구매 가능합니다. 가격이 저렴하고 품질도 좋아 현지인과 관광객 모두에게 인기입니다.",
    address: "255-257 Hung Vuong, Thanh Khe, 다낭",
    hours: "오전 8:00 - 오후 10:00",
    phone: "+84 236 3111 111",
    website: "https://go.vn",
    services: ["대형마트", "기념품", "푸드코트", "무료 주차"],
    image: "/images/places/supermarket.jpg",
  },
  "13": {
    name: "롯데마트 다낭점",
    category: "마트",
    rating: 4.6,
    reviews: "980개 리뷰",
    description: "한국 대형마트 롯데마트의 베트남 지점입니다. 한국 식품, 과자, 라면 등 한국 제품이 풍부하게 구비되어 있어 한국인 여행객과 교민들에게 인기입니다. 품질 좋은 신선식품과 다양한 생활용품을 만나보세요.",
    address: "6 Nai Nam, Hai Chau, 다낭",
    hours: "오전 8:00 - 오후 10:00",
    phone: "+84 236 3650 555",
    website: "https://lottemart.vn",
    services: ["한국식품", "신선식품", "푸드코트", "무료 주차"],
    image: "/images/places/lotte-mart.jpg",
  },
  "14": {
    name: "미국사장님 오토바이렌탈",
    category: "바이크렌탈",
    rating: 4.6,
    reviews: "30개 리뷰",
    description: "미국 교포 사장님이 운영하는 친절한 오토바이 렌탈샵입니다. 신형 오토바이를 저렴한 가격에 보증금 없이 렌탈 가능합니다. 외국인 여행객에게 인기 있는 모델을 다양하게 보유하고 있으며, 친절한 서비스로 호평받고 있습니다.",
    address: "26 Lê Lộ, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Nẵng",
    hours: "오전 7:00 - 오후 9:00",
    phone: "+84 827 538 538",
    mapUrl: "https://www.google.com/maps/place/%EB%AF%B8%EA%B5%AD%EC%98%A4%ED%86%A0%EB%B0%94%EC%9D%B4%EB%8C%80%EC%97%AC/@16.0532863,108.2448883,21z",
    services: ["보증금 없음", "저렴한 가격", "신형 바이크", "친절한 서비스"],
    image: "/images/places/bike-rental-2.jpg",
    priceList: [
      { name: "Honda Vision 110cc", price: "120,000 VND/일" },
      { name: "Honda Air Blade 125cc", price: "150,000 VND/일" },
      { name: "Yamaha NVX 155cc", price: "180,000 VND/일" },
      { name: "Honda SH 150cc", price: "250,000 VND/일" },
    ],
    priceListTitle: "인기 오토바이 & 렌탈가격",
  },
};

// 업소 ID로 상세 정보 가져오기
export const getPlaceDetail = (id: string): PlaceDetail | null => {
  return PLACES_DETAIL[id] || null;
};

// 업소 ID로 리스트 정보 가져오기
export const getPlaceById = (id: string): Place | null => {
  return PLACES.find(place => place.id === id) || null;
};

// 카테고리별 업소 필터링
export const getPlacesByCategory = (category: PlaceCategory): Place[] => {
  if (category === "전체") return PLACES;
  return PLACES.filter(place => place.category === category);
};
