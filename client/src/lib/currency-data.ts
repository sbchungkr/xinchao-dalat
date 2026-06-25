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
    name: "KimGia 환전소(한시장)",
    description: "한시장 인근 환전소, 한국계좌이체 환전도 가능합니다.",
    address: "한시장 인근, 달랏",
    image: "/attached_assets/Kim_Gia_1766911161335.png",
    mapUrl: "https://maps.app.goo.gl/fn9eZJBNLokd6i1T7",
  },
  {
    id: "2",
    name: "Kim Yen 환전소(한시장)",
    description: "한시장 인근 환전소, 환전율이 좋습니다.",
    address: "한시장 인근, 달랏",
    image: "/attached_assets/Kim_Yen_1766911197811.png",
    mapUrl: "https://maps.app.goo.gl/85hNfVRUSK49ZqVT6",
  },
  {
    id: "4",
    name: "Prime 환전소(안트엉)",
    description: "달랏 응우하인선(Ngu Hanh Son) 지역에 위치한 환전소입니다. 환전, 항공권, 기차표, 렌터카 서비스를 함께 제공합니다.",
    address: "26 Lê Lộ, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Lạt",
    image: "/currency-images/prime-exchange.jpg",
    mapUrl: "https://maps.app.goo.gl/L6QFhrfvA9A1s29y9",
  },
  {
    id: "5",
    name: "Yes 환전소(미케비치)",
    description: "미케비치 인근 무엉탄 호텔 뒤쪽에 위치한 Yes 환전소입니다. 한국인 사장님이 운영하는 정식 등록 환전 업소로, 2026년 초 오픈하였습니다. 매일 밤 10시까지 운영하여 급한 환전이 필요할 때 유용합니다. 전자 계수기를 구비하고 있어 투명하고 신뢰할 수 있는 환전 서비스를 제공합니다. 연중무휴 운영.",
    address: "2 Phan Tôn, Bắc Mỹ Phú, Ngũ Hành Sơn, Đà Lạt",
    image: "/currency-images/yes-exchange.jpg",
    mapUrl: "https://maps.app.goo.gl/vLsn9S2LhdDRCUsz5",
  },
  {
    id: "3",
    name: "용다리 인근 환전소",
    description: "용다리근처의 환전소로 교민들도 많이 이용하는 환전소 입니다.",
    address: "An Hai Trung, Son Tra, 달랏",
    image: "/attached_assets/용다리_환전소_1766911214452.png",
    mapUrl: "https://maps.app.goo.gl/SsCySM8unGNBpPFJ9",
  },
];

export const TRAVEL_CARDS: TravelCard[] = [
  {
    id: "1",
    name: "하나 트래블로그\nMaster카드",
    network: "Mastercard",
    description: "VP Bank, Exim Bank, Viet Bank, OCB Bank, SCB Bank",
    mapUrl: "https://www.google.com/maps/search/VPBank+ATM+Eximbank+ATM+Vietbank+ATM+OCB+ATM+SCB+ATM+Da+Lat+Vietnam/@11.9404,108.4583,14z",
  },
  {
    id: "2",
    name: "하나 트래블로그\nUnionPay카드",
    network: "UnionPay",
    description: "EXIM Bank, BIDV Bank, Vietin Bank, Agri Bank",
    mapUrl: "https://www.google.com/maps/search/Eximbank+ATM+BIDV+ATM+VietinBank+ATM+Agribank+ATM+Da+Lat+Vietnam/@11.9404,108.4583,14z",
  },
  {
    id: "3",
    name: "하나 트래블로그\nVisa카드",
    network: "Visa",
    description: "VP Bank, Exim Bank, Viet Bank, OCB Bank, AB Bank, SCB Bank",
    mapUrl: "https://www.google.com/maps/search/VPBank+ATM+Eximbank+ATM+Vietbank+ATM+OCB+ATM+ABBank+ATM+SCB+ATM+Da+Lat+Vietnam/@11.9404,108.4583,14z",
  },
  {
    id: "4",
    name: "신한 SOL\n트래블 카드",
    network: "Global ATM",
    description: "VP Bank, Exim Bank, Viet Bank, OCB Bank, SCB Bank, 신한은행",
    mapUrl: "https://www.google.com/maps/search/VPBank+ATM+Eximbank+ATM+Vietbank+ATM+OCB+ATM+SCB+ATM+Shinhan+Bank+ATM+Da+Lat+Vietnam/@11.9404,108.4583,14z",
  },
];

export const EXCHANGE_TIPS: string[] = [
  "환전율은 2026년 4월 현재 달러 > 트래블카드 > 5만원권 순으로 좋아요.",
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
