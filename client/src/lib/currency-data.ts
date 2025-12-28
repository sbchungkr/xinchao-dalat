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
  mapUrl: string;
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

export const DEFAULT_EXCHANGE_RATES: ExchangeRates = {
  KRW_USD: 1 / 1475,
  KRW_VND: 17.83,
  USD_VND: 26300,
};

export const EXCHANGE_LOCATIONS: ExchangeLocation[] = [
  {
    id: "1",
    name: "Kim Gia 환전소(한시장)",
    description: "한시장 인근 환전소, 한국계좌이체 환전도 가능합니다.",
    address: "한시장 인근, 다낭",
    image: "/attached_assets/Kim_Gia_1766911161335.png",
    mapUrl: "https://maps.app.goo.gl/fn9eZJBNLokd6i1T7",
  },
  {
    id: "2",
    name: "Kim Yen 환전소(한시장)",
    description: "한시장 인근 환전소, 환전율이 좋습니다.",
    address: "한시장 인근, 다낭",
    image: "/attached_assets/Kim_Yen_1766911197811.png",
    mapUrl: "https://maps.app.goo.gl/85hNfVRUSK49ZqVT6",
  },
  {
    id: "3",
    name: "용다리 인근 환전소",
    description: "용다리근처의 환전소로 교민들도 많이 이용하는 환전소 입니다.",
    address: "An Hai Trung, Son Tra, 다낭",
    image: "/attached_assets/용다리_환전소_1766911214452.png",
    mapUrl: "https://maps.app.goo.gl/SsCySM8unGNBpPFJ9",
  },
  {
    id: "4",
    name: "여행자거리 환전소",
    description: "안트엉 여행자거리에 위치한 환전소 입니다.",
    address: "An Thuong, My An, Ngu Hanh Son, 다낭",
    image: "/attached_assets/KIM_MY_KIM_1766911253414.png",
    mapUrl: "https://maps.app.goo.gl/Bd9HmwFcMbRoovft9",
  },
];

export const TRAVEL_CARDS: TravelCard[] = [
  {
    id: "1",
    name: "하나은행 트래블로그 Master카드",
    network: "Mastercard",
    description: "VP Bank, Exim Bank, Viet Bank, OCB Bank, SCB Bank",
    mapUrl: "https://maps.app.goo.gl/XWTeYLynmhhmxjnD6",
  },
  {
    id: "2",
    name: "하나은행 트래블로그 UnionPay카드",
    network: "UnionPay",
    description: "EXIM Bank, BIDV Bank, Vietin Bank, Agri Bank",
    mapUrl: "https://maps.app.goo.gl/2815Eu9ianUX2ad99",
  },
  {
    id: "3",
    name: "하나은행 트래블로그 Visa카드",
    network: "Visa",
    description: "VP Bank, Exim Bank, Viet Bank, OCB Bank, AB Bank, SCB Bank",
    mapUrl: "https://maps.app.goo.gl/D3nvKtARN3QEbtgi6",
  },
  {
    id: "4",
    name: "신한 SOL 트래블",
    network: "Global ATM",
    description: "VP Bank, Exim Bank, Viet Bank, OCB Bank, SCB Bank, 신한은행",
    mapUrl: "https://maps.app.goo.gl/JPkcj5Wq2XiREPcm6",
  },
  {
    id: "5",
    name: "KB국민 트래블러스",
    network: "Global ATM",
    description: "VP Bank, Exim Bank, Viet Bank, OCB Bank, SCB Bank",
    mapUrl: "https://maps.app.goo.gl/3ZVzDif2CWcYYmpg9",
  },
];

export const EXCHANGE_TIPS: string[] = [
  "환전율은 달러 > 트래블카드 > 5만원권 순으로 좋습니다",
  "공항 환전소는 환율이 안 좋으니 최소한의 비용만 환전하고 시내 환전소를 이용하세요",
  "한시장의 여러환전소가 대부분 동일한 환율로 환전해주니 유명한 환전소에서 기다리면서 환전하지 않으셔도 됩니다",
  "용다리근처의 환전소의 환전율이 한시장쪽 환전소보다 미미하게 좋습니다 (큰 금액(100만원 이상) 환전시는 용다리근처 환전소로 가세요)",
  "소액환전시 환전율이 좋다고 그랩타고 찾아가시면 차비가 더 듭니다. 소액환전시에는 이동 동선에 있거나 현재위치에서 가장 가까운 환전소에서 환전하세요",
];

export const formatCurrency = (amount: number, type: "usd" | "krw" | "vnd"): string => {
  if (type === "usd") {
    return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " $";
  } else if (type === "krw") {
    return Math.round(amount).toLocaleString("ko-KR") + " ₩";
  } else {
    return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " ₫";
  }
};

export const EXCHANGE_RATE_API = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json";
