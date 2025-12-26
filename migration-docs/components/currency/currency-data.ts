// SmartGuide DaNang v2.0 - 환율/환전/ATM 데이터 타입 및 초기 데이터
// React + Vite 웹앱용

export interface ExchangeLocation {
  id: string;
  name: string;
  description: string;
  address: string;
  image: string;
  mapUrl: string;
}

export interface TravelCard {
  id: string;
  name: string;
  network: string;
  description: string;
  atmSearchQuery: string;
}

export interface ExchangeRates {
  KRW_USD: number;
  KRW_VND: number;
  USD_VND: number;
}

export interface RateDisplay {
  krwPerUsd: number;
  vndPerKrw: number;
  vndPerUsd: number;
}

export interface CurrencyAmounts {
  usd: number;
  krw: number;
  vnd: number;
}

// 기본 환율 (API 실패 시 사용)
export const DEFAULT_EXCHANGE_RATES: ExchangeRates = {
  KRW_USD: 1 / 1475,
  KRW_VND: 17.83,
  USD_VND: 26300,
};

// 환전소 위치 데이터
export const EXCHANGE_LOCATIONS: ExchangeLocation[] = [
  {
    id: "1",
    name: "한시장 환전소",
    description: "다낭 최대 시장 내 환전소. 경쟁이 많아 환율이 좋습니다.",
    address: "119 Tran Phu, Hai Chau, 다낭",
    image: "/images/han-market.jpg",
    mapUrl: "https://maps.google.com/?q=Han+Market+Da+Nang+Exchange",
  },
  {
    id: "2",
    name: "용다리 환전소",
    description: "용다리 근처 환전소들. 관광지라 접근성이 좋습니다.",
    address: "An Hai Trung, Son Tra, 다낭",
    image: "/images/dragon-bridge.jpg",
    mapUrl: "https://maps.google.com/?q=Dragon+Bridge+Da+Nang+Exchange",
  },
  {
    id: "3",
    name: "안트엉 여행자거리",
    description: "외국인 관광객이 많은 지역으로 영어 소통이 편리합니다.",
    address: "An Thuong, My An, Ngu Hanh Son, 다낭",
    image: "/images/an-thuong.jpg",
    mapUrl: "https://maps.google.com/?q=An+Thuong+Walking+Street+Da+Nang",
  },
];

// 트래블 카드 (수수료 무료 ATM)
export const TRAVEL_CARDS: TravelCard[] = [
  {
    id: "1",
    name: "하나 트래블로그 UnionPay 카드",
    network: "UnionPay",
    description: "중국계 ATM에서 수수료 무료",
    atmSearchQuery: "UnionPay ATM Da Nang Vietnam",
  },
  {
    id: "2",
    name: "하나 트래블로그 Visa 카드",
    network: "Visa",
    description: "VISA Plus 네트워크 ATM 수수료 무료",
    atmSearchQuery: "Visa Plus ATM Da Nang Vietnam",
  },
  {
    id: "3",
    name: "하나 트래블로그 Master 카드",
    network: "Mastercard",
    description: "Cirrus 네트워크 ATM 수수료 무료",
    atmSearchQuery: "Mastercard Cirrus ATM Da Nang Vietnam",
  },
  {
    id: "4",
    name: "신한 쏠 트래블 카드",
    network: "Global ATM",
    description: "해외 ATM 출금 수수료 면제",
    atmSearchQuery: "Shinhan Bank ATM Da Nang Vietnam",
  },
  {
    id: "5",
    name: "KB 국민 트래블 카드",
    network: "Global ATM",
    description: "해외 ATM 인출 수수료 무료",
    atmSearchQuery: "KB Bank ATM Da Nang Vietnam",
  },
];

// 환전 팁
export const EXCHANGE_TIPS: string[] = [
  "환전율은 달러 > 5만원권 > 트래블카드 순으로 좋습니다",
  "공항 환전소는 환율이 안 좋으니 최소한의 비용만 환전하고 시내 환전소를 이용하세요",
  "한시장의 여러환전소가 대부분 동일한 환율로 환전해주니 유명한 환전소에서 기다리면서 환전하지 않으셔도 됩니다",
  "시내 용다리근처의 환전소가 환전율이 미미하게 한시장쪽 환전소보다 좋습니다 (큰금액 환전시는 용다리근처 환전소로 가세요)",
];

// 통화 포맷팅
export const formatCurrency = (amount: number, type: "usd" | "krw" | "vnd"): string => {
  if (type === "usd") {
    return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " $";
  } else if (type === "krw") {
    return Math.round(amount).toLocaleString("ko-KR") + " ₩";
  } else {
    return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " ₫";
  }
};

// 국기 이미지 (SVG 또는 이모지 대체)
export const FLAG_IMAGES: Record<string, string> = {
  usa: "🇺🇸",
  korea: "🇰🇷",
  vietnam: "🇻🇳",
};

// 환율 API 엔드포인트
export const EXCHANGE_RATE_API = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json";
