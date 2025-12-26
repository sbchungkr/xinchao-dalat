// SmartGuide DaNang v2.0 - 추천관광지 데이터 타입 및 초기 데이터
// React + Vite 웹앱용

export interface Spot {
  id: string;
  name: string;
  description: string;
  category: string;
  mapUrl?: string;
  image: string;
}

export interface SpotDetail {
  name: string;
  description: string;
  highlights: string[];
  address: string;
  hours: string;
  price: string;
  mapUrl: string;
  image: string;
}

// 관광지 카테고리
export type SpotCategory = 
  | "시장" 
  | "랜드마크" 
  | "액티비티" 
  | "해변" 
  | "사원" 
  | "테마파크" 
  | "자연" 
  | "문화유산" 
  | "스파";

// 16개 관광지 리스트 데이터
export const SPOTS: Spot[] = [
  {
    id: "1",
    name: "한시장",
    description: "다낭 최대 재래시장, 기념품과 로컬 음식의 천국",
    category: "시장",
    mapUrl: "https://maps.google.com/?q=Han+Market+Da+Nang",
    image: "/images/spots/han-market.jpg",
  },
  {
    id: "2",
    name: "핑크성당",
    description: "분홍빛 외관이 아름다운 다낭 대성당",
    category: "랜드마크",
    mapUrl: "https://maps.google.com/?q=Da+Nang+Cathedral",
    image: "/images/spots/pink-cathedral.jpg",
  },
  {
    id: "3",
    name: "용다리",
    description: "주말 밤마다 불을 뿜는 다낭의 상징적인 다리",
    category: "랜드마크",
    mapUrl: "https://maps.google.com/?q=Dragon+Bridge+Da+Nang",
    image: "/images/spots/dragon-bridge.jpg",
  },
  {
    id: "4",
    name: "한강 유람선",
    description: "야경을 감상하며 한강을 유람하는 로맨틱한 체험",
    category: "액티비티",
    mapUrl: "https://maps.app.goo.gl/p1UtCt1GCdqK7vhZ9",
    image: "/images/spots/han-river-cruise.jpg",
  },
  {
    id: "5",
    name: "미케 비치",
    description: "베트남에서 가장 아름다운 해변 중 하나",
    category: "해변",
    mapUrl: "https://maps.google.com/?q=My+Khe+Beach+Da+Nang",
    image: "/images/spots/my-khe-beach.jpg",
  },
  {
    id: "6",
    name: "선짜 야시장",
    description: "현지 음식과 기념품을 즐길 수 있는 야시장",
    category: "시장",
    mapUrl: "https://maps.google.com/?q=Son+Tra+Night+Market",
    image: "/images/spots/son-tra-night-market.jpg",
  },
  {
    id: "7",
    name: "영응사 (린응사)",
    description: "67m 높이의 해수관음상이 있는 사원",
    category: "사원",
    mapUrl: "https://maps.google.com/?q=Linh+Ung+Pagoda+Da+Nang",
    image: "/images/spots/linh-ung-pagoda.jpg",
  },
  {
    id: "8",
    name: "바나힐",
    description: "구름 위를 걷는 듯한 환상적인 산악 리조트",
    category: "테마파크",
    mapUrl: "https://maps.google.com/?q=Ba+Na+Hills+Da+Nang",
    image: "/images/spots/ba-na-hills.jpg",
  },
  {
    id: "9",
    name: "오행산",
    description: "동굴과 탑이 있는 다섯 개의 대리석 산",
    category: "자연",
    mapUrl: "https://maps.google.com/?q=Marble+Mountains+Da+Nang",
    image: "/images/spots/marble-mountains.jpg",
  },
  {
    id: "10",
    name: "안방 비치",
    description: "조용하고 평화로운 로컬 해변",
    category: "해변",
    mapUrl: "https://maps.google.com/?q=An+Bang+Beach",
    image: "/images/spots/an-bang-beach.jpg",
  },
  {
    id: "11",
    name: "바구니배 체험",
    description: "전통 바구니배를 타고 코코넛 숲을 탐험",
    category: "액티비티",
    mapUrl: "https://maps.google.com/?q=Cam+Thanh+Coconut+Village",
    image: "/images/spots/basket-boat.jpg",
  },
  {
    id: "12",
    name: "호이안 올드타운",
    description: "유네스코 세계문화유산으로 지정된 아름다운 고대 도시",
    category: "문화유산",
    mapUrl: "https://maps.google.com/?q=Hoi+An+Ancient+Town",
    image: "/images/spots/hoi-an-old-town.jpg",
  },
  {
    id: "13",
    name: "소원배 (호이안)",
    description: "호이안 강에서 등불과 함께 소원을 비는 체험",
    category: "액티비티",
    mapUrl: "https://maps.google.com/?q=Hoi+An+Lantern+Boat",
    image: "/images/spots/hoi-an-lantern-boat.jpg",
  },
  {
    id: "14",
    name: "미카즈키 온천",
    description: "일본식 온천과 워터파크를 즐길 수 있는 리조트",
    category: "스파",
    mapUrl: "https://maps.google.com/?q=Mikazuki+Resort+Da+Nang",
    image: "/images/spots/mikazuki-resort.jpg",
  },
  {
    id: "15",
    name: "핫스프링 파크",
    description: "자연 온천과 머드 스파를 즐길 수 있는 공원",
    category: "스파",
    mapUrl: "https://maps.google.com/?q=Nui+Than+Tai+Hot+Spring",
    image: "/images/spots/hot-spring-park.jpg",
  },
  {
    id: "16",
    name: "미선 유적지",
    description: "참파 왕국의 유적지, 유네스코 세계문화유산",
    category: "문화유산",
    mapUrl: "https://maps.google.com/?q=My+Son+Sanctuary",
    image: "/images/spots/my-son-sanctuary.jpg",
  },
];

// 16개 관광지 상세 데이터
export const SPOTS_DETAIL: Record<string, SpotDetail> = {
  "1": {
    name: "한시장",
    description: "한시장은 다낭 최대의 재래시장으로, 기념품, 의류, 로컬 음식 등 다양한 상품을 저렴하게 구입할 수 있습니다. 베트남 현지 분위기를 느끼며 쇼핑하기 좋은 곳입니다.",
    highlights: ["기념품 쇼핑", "로컬 음식", "의류/액세서리", "흥정 체험"],
    address: "119 Tran Phu, Hai Chau, 다낭",
    hours: "오전 6:00 - 오후 7:00",
    price: "무료 입장",
    mapUrl: "https://maps.google.com/?q=Han+Market+Da+Nang",
    image: "/images/spots/han-market.jpg",
  },
  "2": {
    name: "핑크성당",
    description: "핑크성당(다낭 대성당)은 1923년 프랑스 식민지 시대에 지어진 아름다운 분홍색 외관의 성당입니다. 다낭의 대표적인 포토존으로 유명합니다.",
    highlights: ["분홍빛 외관", "프랑스 건축", "포토존", "종탑 감상"],
    address: "156 Tran Phu, Hai Chau, 다낭",
    hours: "미사 시간 외 자유 관람",
    price: "무료",
    mapUrl: "https://maps.google.com/?q=Da+Nang+Cathedral",
    image: "/images/spots/pink-cathedral.jpg",
  },
  "3": {
    name: "용다리",
    description: "용다리는 한강을 가로지르는 다낭의 상징적인 다리입니다. 매주 토요일과 일요일 밤 9시에 용의 입에서 불과 물을 뿜는 장관을 볼 수 있습니다.",
    highlights: ["불쇼 (토/일 밤 9시)", "야간 조명", "강변 산책", "야경 포인트"],
    address: "An Hai Trung, Son Tra, 다낭",
    hours: "불쇼: 토/일 오후 9:00 (약 15분)",
    price: "무료",
    mapUrl: "https://maps.google.com/?q=Dragon+Bridge+Da+Nang",
    image: "/images/spots/dragon-bridge.jpg",
  },
  "4": {
    name: "한강 유람선",
    description: "한강 유람선을 타고 다낭의 아름다운 야경을 감상할 수 있습니다. 용다리, 송한교 등 다낭의 주요 다리들을 배에서 바라보는 로맨틱한 체험입니다.",
    highlights: ["야경 감상", "용다리 조망", "로맨틱 분위기", "선상 음료"],
    address: "Bach Dang 거리 선착장, 다낭",
    hours: "오후 6:00 - 오후 10:00",
    price: "약 15만동 (약 8,000원)",
    mapUrl: "https://maps.app.goo.gl/p1UtCt1GCdqK7vhZ9",
    image: "/images/spots/han-river-cruise.jpg",
  },
  "5": {
    name: "미케 비치",
    description: "미케 비치는 포브스가 세계에서 가장 럭셔리한 해변 중 하나로 선정한 다낭의 아름다운 백사장 해변입니다. 맑은 물과 부드러운 모래가 특징입니다.",
    highlights: ["일출 감상", "수상 스포츠", "해산물 식당", "맑은 바다"],
    address: "Phuoc My, Son Tra, 다낭",
    hours: "24시간 개방",
    price: "무료",
    mapUrl: "https://maps.google.com/?q=My+Khe+Beach+Da+Nang",
    image: "/images/spots/my-khe-beach.jpg",
  },
  "6": {
    name: "선짜 야시장",
    description: "선짜 야시장은 저녁마다 열리는 활기찬 야시장으로, 다양한 로컬 음식과 기념품을 즐길 수 있습니다. 현지인들의 생활을 엿볼 수 있는 곳입니다.",
    highlights: ["로컬 음식", "기념품 쇼핑", "현지 분위기", "저렴한 가격"],
    address: "Mai Hac De, Son Tra, 다낭",
    hours: "오후 5:00 - 오후 11:00",
    price: "무료 입장",
    mapUrl: "https://maps.google.com/?q=Son+Tra+Night+Market",
    image: "/images/spots/son-tra-night-market.jpg",
  },
  "7": {
    name: "영응사 (린응사)",
    description: "손짜 반도의 린응사에는 베트남에서 가장 높은 67m의 해수관음상이 있습니다. 도시와 해안선의 멋진 전망을 감상할 수 있는 불교 성지입니다.",
    highlights: ["67m 해수관음상", "바다 전망", "불교 건축", "손짜 반도"],
    address: "Hoang Sa, Tho Quang, Son Tra, 다낭",
    hours: "오전 6:00 - 오후 9:00",
    price: "무료",
    mapUrl: "https://maps.google.com/?q=Linh+Ung+Pagoda+Da+Nang",
    image: "/images/spots/linh-ung-pagoda.jpg",
  },
  "8": {
    name: "바나힐",
    description: "바나힐은 다낭 서쪽 산맥에 위치한 산악 리조트입니다. 세계에서 가장 긴 케이블카를 타고 정상에 올라가면 골든 브릿지, 프랑스 마을 등을 즐길 수 있습니다.",
    highlights: ["골든 브릿지", "프랑스 마을", "판타지 파크", "케이블카"],
    address: "An Son, Hoa Ninh, Hoa Vang, 다낭",
    hours: "오전 7:00 - 오후 10:00",
    price: "약 85만동 (약 45,000원)",
    mapUrl: "https://maps.google.com/?q=Ba+Na+Hills+Da+Nang",
    image: "/images/spots/ba-na-hills.jpg",
  },
  "9": {
    name: "오행산",
    description: "오행산(마블 마운틴)은 다섯 개의 대리석과 석회암 언덕으로 이루어져 있습니다. 동굴, 터널, 불교 사원 등을 탐험할 수 있으며 정상에서 멋진 전망을 즐길 수 있습니다.",
    highlights: ["동굴 탐험", "파노라마 전망", "고대 사원", "엘리베이터"],
    address: "Hoa Hai, Ngu Hanh Son, 다낭",
    hours: "오전 7:00 - 오후 5:30",
    price: "4만동 (약 2,200원)",
    mapUrl: "https://maps.google.com/?q=Marble+Mountains+Da+Nang",
    image: "/images/spots/marble-mountains.jpg",
  },
  "10": {
    name: "안방 비치",
    description: "안방 비치는 호이안 근처의 조용하고 평화로운 해변입니다. 미케 비치보다 한적하여 여유롭게 휴식을 취하기 좋은 곳입니다.",
    highlights: ["조용한 해변", "로컬 분위기", "해산물 식당", "일출 감상"],
    address: "An Bang, Cam An, Hoi An",
    hours: "24시간 개방",
    price: "무료",
    mapUrl: "https://maps.google.com/?q=An+Bang+Beach",
    image: "/images/spots/an-bang-beach.jpg",
  },
  "11": {
    name: "바구니배 체험",
    description: "깜탄 코코넛 마을에서 전통 바구니배(통보이)를 타고 코코넛 숲 사이를 탐험합니다. 뱃사공의 묘기와 함께 베트남 전통 체험을 즐길 수 있습니다.",
    highlights: ["바구니배 탑승", "코코넛 숲", "뱃사공 묘기", "전통 체험"],
    address: "Cam Thanh, Hoi An",
    hours: "오전 7:00 - 오후 5:00",
    price: "약 15만동 (약 8,000원)",
    mapUrl: "https://maps.google.com/?q=Cam+Thanh+Coconut+Village",
    image: "/images/spots/basket-boat.jpg",
  },
  "12": {
    name: "호이안 올드타운",
    description: "호이안 올드타운은 유네스코 세계문화유산으로 지정된 베트남 중부의 역사적인 도시입니다. 밤에는 수천 개의 등불이 켜져 환상적인 분위기를 연출합니다.",
    highlights: ["일본 다리", "등불 거리", "맞춤 옷 가게", "투본강"],
    address: "호이안, 꽝남성",
    hours: "24시간 (올드타운 티켓 필요)",
    price: "12만동 (약 6,500원)",
    mapUrl: "https://maps.google.com/?q=Hoi+An+Ancient+Town",
    image: "/images/spots/hoi-an-old-town.jpg",
  },
  "13": {
    name: "소원배 (호이안)",
    description: "호이안 강에서 등불과 함께 소원을 비는 로맨틱한 체험입니다. 작은 배를 타고 등불을 강에 띄우며 소원을 빌 수 있습니다.",
    highlights: ["등불 소원", "로맨틱 분위기", "야간 체험", "사진 촬영"],
    address: "Thu Bon River, Hoi An",
    hours: "오후 5:00 - 오후 10:00",
    price: "약 5만동 (약 2,700원)",
    mapUrl: "https://maps.google.com/?q=Hoi+An+Lantern+Boat",
    image: "/images/spots/hoi-an-lantern-boat.jpg",
  },
  "14": {
    name: "미카즈키 온천",
    description: "미카즈키 리조트는 일본식 온천과 워터파크를 즐길 수 있는 복합 리조트입니다. 다양한 온천풀과 스파 시설을 갖추고 있습니다.",
    highlights: ["일본식 온천", "워터파크", "스파", "바다 전망"],
    address: "Vo Nguyen Giap, Son Tra, 다낭",
    hours: "오전 9:00 - 오후 10:00",
    price: "약 45만동 (약 24,000원)",
    mapUrl: "https://maps.google.com/?q=Mikazuki+Resort+Da+Nang",
    image: "/images/spots/mikazuki-resort.jpg",
  },
  "15": {
    name: "핫스프링 파크",
    description: "누이탄따이 핫스프링 파크는 자연 온천과 머드 스파를 즐길 수 있는 자연 테마파크입니다. 산속의 아름다운 자연 경관과 함께 힐링할 수 있습니다.",
    highlights: ["자연 온천", "머드 스파", "폭포", "자연 경관"],
    address: "Hoa Phu, Hoa Vang, 다낭",
    hours: "오전 8:00 - 오후 5:00",
    price: "약 50만동 (약 27,000원)",
    mapUrl: "https://maps.google.com/?q=Nui+Than+Tai+Hot+Spring",
    image: "/images/spots/hot-spring-park.jpg",
  },
  "16": {
    name: "미선 유적지",
    description: "미선 유적지는 4세기부터 13세기까지 존재했던 참파 왕국의 힌두교 사원 유적입니다. 유네스코 세계문화유산으로 지정되어 있습니다.",
    highlights: ["참파 유적", "힌두교 사원", "유네스코 유산", "역사 탐방"],
    address: "Duy Phu, Duy Xuyen, Quang Nam",
    hours: "오전 6:00 - 오후 5:00",
    price: "15만동 (약 8,000원)",
    mapUrl: "https://maps.google.com/?q=My+Son+Sanctuary",
    image: "/images/spots/my-son-sanctuary.jpg",
  },
};

// 관광지 ID로 상세 정보 가져오기
export const getSpotDetail = (id: string): SpotDetail | null => {
  return SPOTS_DETAIL[id] || null;
};

// 관광지 ID로 리스트 정보 가져오기
export const getSpotById = (id: string): Spot | null => {
  return SPOTS.find(spot => spot.id === id) || null;
};

// 카테고리별 관광지 필터링
export const getSpotsByCategory = (category: SpotCategory): Spot[] => {
  return SPOTS.filter(spot => spot.category === category);
};

// 모든 카테고리 목록
export const getAllCategories = (): SpotCategory[] => {
  const categories = new Set(SPOTS.map(spot => spot.category as SpotCategory));
  return Array.from(categories);
};
