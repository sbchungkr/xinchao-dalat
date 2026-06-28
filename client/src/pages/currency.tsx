import { useState, useEffect, useMemo, type ComponentType } from "react";
import { RefreshCw, AlertCircle, CheckCircle, Map, MapPin, CreditCard, Coins, Heart, Store, Calendar, TrendingUp, Settings, Lock, X, Calculator, Landmark, ChevronRight, Lightbulb, ChevronDown, Banknote } from "lucide-react";
import { useCurrency } from "@/hooks/useCurrency";
import { EXCHANGE_LOCATIONS, TRAVEL_CARDS, EXCHANGE_TIPS } from "@/lib/currency-data";
import {
  TRAVEL_GUIDE_CARDS, BANKS, FEE_MATRIX, CARD_ID_ORDER, CARD_LIMITS,
  MASTER_ATM_STEPS, UNIONPAY_ATM_STEPS, ATM_NOTES,
  type FeeStatus,
} from "@/lib/atm-guide-data";
import { useTheme } from "@/components/theme-provider";
import { PageHeader } from "@/components/page-header";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useSavedItems } from "@/hooks/use-saved-items";
import type { ExchangeRate } from "@shared/schema";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";

import kimGiaImage from "@assets/Kim_Gia_1766911161335.png";
import kimYenImage from "@assets/Kim_Yen_1766911197811.png";
import yongdariImage from "@assets/용다리_환전소_1766911214452.png";
const kimMyKimImage = "/currency-images/prime-exchange.jpg";

const MONEY_ICON_PALETTES = {
  chart: { gradient: "linear-gradient(135deg, #30D158 0%, #0A84FF 100%)", shadow: "0 8px 18px rgba(48, 209, 88, 0.22)" },
  calculator: { gradient: "linear-gradient(135deg, #64D2FF 0%, #5E5CE6 100%)", shadow: "0 8px 18px rgba(94, 92, 230, 0.22)" },
  exchange: { gradient: "linear-gradient(135deg, #FFD60A 0%, #FF9F0A 100%)", shadow: "0 8px 18px rgba(255, 159, 10, 0.24)" },
  tip: { gradient: "linear-gradient(135deg, #FF9F0A 0%, #FF375F 100%)", shadow: "0 8px 18px rgba(255, 55, 95, 0.22)" },
  atm: { gradient: "linear-gradient(135deg, #0A84FF 0%, #30B0C7 100%)", shadow: "0 8px 18px rgba(10, 132, 255, 0.22)" },
  card: { gradient: "linear-gradient(135deg, #BF5AF2 0%, #5E5CE6 100%)", shadow: "0 8px 18px rgba(191, 90, 242, 0.20)" },
  map: { gradient: "linear-gradient(135deg, #30D158 0%, #30B0C7 100%)", shadow: "0 8px 18px rgba(48, 176, 199, 0.18)" },
};

type MoneyIconPalette = keyof typeof MONEY_ICON_PALETTES;

function MoneyIconTile({
  Icon,
  palette,
  size = "md",
}: {
  Icon: ComponentType<any>;
  palette: MoneyIconPalette;
  size?: "sm" | "md";
}) {
  const iconStyle = MONEY_ICON_PALETTES[palette];
  const boxClass = size === "sm" ? "w-7 h-7 rounded-[10px]" : "w-8 h-8 rounded-[12px]";
  const iconClass = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";

  return (
    <span
      className={`${boxClass} inline-flex flex-shrink-0 items-center justify-center ring-1 ring-white/45`}
      style={{ background: iconStyle.gradient, boxShadow: iconStyle.shadow }}
    >
      <Icon className={`${iconClass} text-white drop-shadow-sm`} strokeWidth={2.35} />
    </span>
  );
}

const EXCHANGE_IMAGES: Record<string, string> = {
  "1": kimGiaImage,
  "2": kimYenImage,
  "3": yongdariImage,
  "4": kimMyKimImage,
};

interface ExchangeHistoryData {
  chartData: { date: string; rate: number; displayDate: string }[];
  range: string;
}

type ExchangeHistoryRange = "day" | "week" | "month";

const formatHistoryDate = (date: Date) => date.toISOString().split("T")[0];

const getHistoryStartDate = (range: ExchangeHistoryRange, baseEndDate = new Date()) => {
  const endDate = new Date(baseEndDate);
  const startDate = new Date(endDate);

  if (range === "day") {
    startDate.setDate(endDate.getDate() - 7);
  } else if (range === "week") {
    startDate.setDate(endDate.getDate() - 30);
  } else {
    startDate.setMonth(endDate.getMonth() - 6);
  }

  return { startDate, endDate };
};

async function fetchUsdKrwHistory(range: ExchangeHistoryRange): Promise<ExchangeHistoryData> {
  try {
    const localResponse = await fetch(`/api/exchange-history?range=${range}`);
    const contentType = localResponse.headers.get("content-type") || "";

    if (localResponse.ok && contentType.includes("application/json")) {
      const localData = await localResponse.json();
      if (Array.isArray(localData?.chartData) && localData.chartData.length > 0) {
        return localData;
      }
    }
  } catch {
    // Fall back to the public APIs below when the Express API is not running.
  }

  let latestDate = new Date();
  try {
    const latestResponse = await fetch("https://api.frankfurter.app/latest?from=USD&to=KRW");
    if (latestResponse.ok) {
      const latestData = await latestResponse.json();
      if (latestData?.date) {
        latestDate = new Date(`${latestData.date}T12:00:00Z`);
      }
    }
  } catch {
    // Keep today's date when the latest-date probe is unavailable.
  }

  const { startDate, endDate } = getHistoryStartDate(range, latestDate);
  const todayStr = formatHistoryDate(endDate);
  const frankfurterUrl = `https://api.frankfurter.app/${formatHistoryDate(startDate)}..${todayStr}?from=USD&to=KRW`;
  const rateMap: Record<string, number> = {};

  try {
    const frankfurterResponse = await fetch(frankfurterUrl);
    if (frankfurterResponse.ok) {
      const frankfurterData = await frankfurterResponse.json();
      for (const [date, rates] of Object.entries(frankfurterData.rates || {}) as [string, any][]) {
        if (typeof rates?.KRW === "number") {
          rateMap[date] = rates.KRW;
        }
      }
    }
  } catch {
    // Use the currency-api fallback below.
  }

  const latestRateDate = Object.keys(rateMap).sort().at(-1);
  if (latestRateDate) {
    const cursor = new Date(`${latestRateDate}T12:00:00Z`);
    cursor.setDate(cursor.getDate() + 1);
    const gapDays = Math.ceil((endDate.getTime() - cursor.getTime()) / (1000 * 60 * 60 * 24));

    while (gapDays <= 10 && cursor <= endDate) {
      const dateStr = formatHistoryDate(cursor);
      try {
        const dailyResponse = await fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${dateStr}/v1/currencies/usd.min.json`);
        if (dailyResponse.ok) {
          const dailyData = await dailyResponse.json();
          if (typeof dailyData?.usd?.krw === "number") {
            rateMap[dateStr] = Math.round(dailyData.usd.krw * 100) / 100;
          }
        }
      } catch {
        // Skip unavailable daily snapshots.
      }
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  if (Object.keys(rateMap).length === 0) {
    const cursor = new Date(startDate);
    const stepDays = range === "month" ? 7 : 1;

    while (cursor <= endDate) {
      const dateStr = formatHistoryDate(cursor);
      try {
        const dailyResponse = await fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${dateStr}/v1/currencies/usd.min.json`);
        if (dailyResponse.ok) {
          const dailyData = await dailyResponse.json();
          if (typeof dailyData?.usd?.krw === "number") {
            rateMap[dateStr] = Math.round(dailyData.usd.krw * 100) / 100;
          }
        }
      } catch {
        // Skip unavailable daily snapshots.
      }
      cursor.setDate(cursor.getDate() + stepDays);
    }
  }

  if (Object.keys(rateMap).length === 0) {
    const latestResponse = await fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json");
    if (latestResponse.ok) {
      const latestData = await latestResponse.json();
      if (typeof latestData?.usd?.krw === "number") {
        rateMap[formatHistoryDate(new Date())] = Math.round(latestData.usd.krw * 100) / 100;
      }
    }
  }

  const chartData = Object.entries(rateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, rate]) => ({
      date,
      rate,
      displayDate: new Date(`${date}T12:00:00Z`).toLocaleDateString("ko-KR", {
        month: "short",
        day: "numeric",
      }),
    }));

  if (chartData.length === 0) {
    throw new Error("No USD/KRW history data");
  }

  return { chartData, range };
}

// Mapping from static location IDs to database business IDs
const EXCHANGE_BUSINESS_IDS: Record<string, string> = {
  "1": "vn-kim-gia-exchange",
  "2": "vn-kim-yen-exchange",
  "4": "vn-prime-exchange",
  "5": "vn-yes-exchange",
};

// Mapping from static location IDs to shop keys (for rate lookup)
const LOCATION_TO_SHOP_KEY: Record<string, string> = {
  "1": "kim-gia",
  "2": "kim-yen",
  "4": "prime",
  "5": "yes",
};

// Shop-specific passwords
const SHOP_PASSWORDS: Record<string, string> = {
  "kim-gia": "1111",
  "kim-yen": "4444",
  "prime": "2222",
  "yes": "3333",
};

// Shop display names
const SHOP_NAMES: Record<string, string> = {
  "kim-gia": "KimGia환전소(한시장)",
  "kim-yen": "Kim Yen 환전소(한시장)",
  "prime": "Prime 환전소(안트엉)",
  "yes": "Yes 환전소(미케비치)",
};

// 숫자 입력 시 1000단위 쉼표 자동 삽입
function formatNumberInput(value: string): string {
  const digits = value.replace(/[^0-9]/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("ko-KR");
}

export default function Currency() {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { isItemSaved, toggleItem } = useSavedItems();
  const [, navigate] = useLocation();
  const {
    rateDisplay,
    loading,
    lastUpdated,
    getDisplayValue,
    handleChangeText,
    handleFocus,
    handleBlur,
    refetch,
  } = useCurrency();

  const { data: liveRates = [], isLoading: ratesLoading } = useQuery<ExchangeRate[]>({
    queryKey: ['/api/exchange-rates'],
  });

  // Fetch exchange businesses from DB so admin updates are reflected on cards
  const { data: exchangeBusinessesData, isFetched: exchangeFetched } = useQuery<{ businesses: any[] }>({
    queryKey: ["/api/businesses", "vn-exchange"],
    queryFn: async () => {
      const res = await fetch("/api/businesses?categoryId=vn-exchange");
      if (!res.ok) return { businesses: [] };
      return res.json();
    },
  });

  // Build map: DB business ID → business data (only active/approved businesses are in this list)
  const exchangeBusinessMap = useMemo(() => {
    const map: Record<string, any> = {};
    (exchangeBusinessesData?.businesses || []).forEach((b: any) => { map[b.id] = b; });
    return map;
  }, [exchangeBusinessesData]);

  // Merge static EXCHANGE_LOCATIONS with live DB data
  // - DB가 로딩 완료된 후, DB에 연결된 업소가 응답에 없으면(비활성화/삭제) 반드시 숨김
  // - DB 연결 없는 정적 항목만 항상 표시
  const mergedLocations = useMemo(() => {
    return EXCHANGE_LOCATIONS
      .filter(loc => {
        const bizId = EXCHANGE_BUSINESS_IDS[loc.id];
        if (!bizId) return true; // DB 연결 없는 정적 항목은 항상 표시
        // DB 데이터 로딩 완료 후: 해당 업소가 응답에 없으면 비활성화된 것 → 숨김
        if (exchangeFetched) return !!exchangeBusinessMap[bizId];
        return true; // 로딩 중에는 일단 표시
      })
      .map(loc => {
        const bizId = EXCHANGE_BUSINESS_IDS[loc.id];
        if (!bizId) return loc;
        const db = exchangeBusinessMap[bizId];
        if (!db) return loc;
        return {
          ...loc,
          name: db.name || loc.name,
          description: db.description || loc.description,
          address: db.address || loc.address,
          mapUrl: db.mapUrl || loc.mapUrl,
          image: db.mainImage || loc.image,
          shortId: db.shortId ?? null,
        };
      });
  }, [exchangeBusinessMap, exchangeFetched]);

  // Build map: location.id → matching live ExchangeRate (so we can render rates inside the location cards)
  const ratesByLocationId = useMemo(() => {
    const norm = (s: string) => (s || "").replace(/\s+/g, "").toLowerCase();
    const normNameToKey: Record<string, string> = {};
    Object.entries(SHOP_NAMES).forEach(([key, name]) => { normNameToKey[norm(name)] = key; });
    const keyToLocId: Record<string, string> = {};
    Object.entries(LOCATION_TO_SHOP_KEY).forEach(([locId, key]) => { keyToLocId[key] = locId; });
    const map: Record<string, ExchangeRate> = {};
    liveRates.forEach((rate) => {
      const key = normNameToKey[norm(rate.shopName)];
      const locId = key ? keyToLocId[key] : undefined;
      if (locId) map[locId] = rate;
    });
    return map;
  }, [liveRates]);

  // Chart state
  const [chartRange, setChartRange] = useState<ExchangeHistoryRange>("week");
  const [selectedPair, setSelectedPair] = useState<"usd-krw" | "krw-vnd" | "usd-vnd">("usd-krw");
  
  // Exchange rate history query
  const { data: historyData, isLoading: historyLoading } = useQuery<ExchangeHistoryData>({
    queryKey: ['/api/exchange-history', chartRange],
    queryFn: () => fetchUsdKrwHistory(chartRange),
    staleTime: 1000 * 60 * 30,
  });

  // ATM 가이드 state
  const [selectedAtmCard, setSelectedAtmCard] = useState<string | null>(null);
  const [selectedAtmBank, setSelectedAtmBank] = useState<string | null>(null);

  // Admin modal state
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authenticatedShopId, setAuthenticatedShopId] = useState<string | null>(null);
  const [editingRates, setEditingRates] = useState<Record<string, { usdToVnd: string; krwToVnd: string; transferRate: string }>>({});

  // Update mutation
  const updateRateMutation = useMutation({
    mutationFn: async (data: { shopId: string; usdToVnd: string; krwToVnd: string; transferRate: string }) => {
      return apiRequest("PUT", "/api/exchange-rates/update", {
        password: adminPassword,
        shopId: data.shopId,
        usdToVnd: data.usdToVnd,
        krwToVnd: data.krwToVnd,
        transferRate: data.transferRate,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exchange-rates'] });
      queryClient.invalidateQueries({ queryKey: ['/api/exchange-rate-history/kim-gia'] });
      toast({ title: "환율이 업데이트되었습니다" });
      setShowAdminModal(false);
      setIsAuthenticated(false);
      setAuthenticatedShopId(null);
      setAdminPassword("");
    },
    onError: () => {
      toast({ title: "업데이트 실패", variant: "destructive" });
    },
  });

  // Initialize editing rates when liveRates loads
  useEffect(() => {
    if (liveRates.length > 0 && Object.keys(editingRates).length === 0) {
      const initialRates: Record<string, { usdToVnd: string; krwToVnd: string; transferRate: string }> = {};
      // Reverse map: shopName → shopKey (e.g., "Yes 환전소(미케비치)" → "yes")
      const shopNameToKey: Record<string, string> = {};
      Object.entries(SHOP_NAMES).forEach(([key, name]) => { shopNameToKey[name] = key; });
      liveRates.forEach(rate => {
        const raw = ((rate as any).transferRate || "").replace(/원화\s*[\*×]\s*/g, "").trim();
        const rateData = { usdToVnd: rate.usdToVnd, krwToVnd: rate.krwToVnd, transferRate: raw };
        initialRates[rate.id] = rateData;
        // Also key by SHOP_NAMES key so UUID-id shops still match authenticated shop key
        const shopKey = shopNameToKey[rate.shopName];
        if (shopKey) initialRates[shopKey] = rateData;
      });
      setEditingRates(initialRates);
    }
  }, [liveRates]);

  // Kim Gia exchange rate history state
  const [kimGiaChartRange, setKimGiaChartRange] = useState<"day" | "week" | "month">("week");
  
  // Kim Gia exchange rate history query
  interface KimGiaHistoryData {
    chartData: { date: string; usdToVnd: number; krwToVnd: number; displayDate: string }[];
    range: string;
  }
  
  const { data: kimGiaHistoryData, isLoading: kimGiaHistoryLoading } = useQuery<KimGiaHistoryData>({
    queryKey: ['/api/exchange-rate-history/kim-gia', kimGiaChartRange],
    queryFn: async () => {
      const response = await fetch(`/api/exchange-rate-history/kim-gia?range=${kimGiaChartRange}`);
      if (!response.ok) throw new Error("Failed to fetch");
      return response.json();
    },
  });

  // 비선형 Y축 스케일 함수: 800K~900K(원), 2.6M~2.7M(달러) 범위를 정확히 표시
  // 800K → 0, 900K → 100, 2.6M → 120, 2.7M → 220
  const toScaledY = (value: number): number => {
    if (value <= 900000) {
      // 800K ~ 900K: 0 ~ 100
      return ((value - 800000) / 100000) * 100;
    } else if (value <= 2600000) {
      // 900K ~ 2.6M: 100 ~ 120 (중간 압축, 눈금 없음)
      return 100 + ((value - 900000) / 1700000) * 20;
    } else {
      // 2.6M ~ 2.7M: 120 ~ 220
      return 120 + ((value - 2600000) / 100000) * 100;
    }
  };

  const fromScaledY = (scaled: number): number => {
    if (scaled <= 100) {
      return 800000 + (scaled / 100) * 100000;
    } else if (scaled <= 120) {
      return 900000 + ((scaled - 100) / 20) * 1700000;
    } else {
      return 2600000 + ((scaled - 120) / 100) * 100000;
    }
  };

  // Y축 눈금: 800K → 0, 900K → 100, 2.6M → 120, 2.7M → 220
  const scaledTicks = [0, 100, 120, 220];
  
  // 눈금 라벨 매핑
  const tickLabels: Record<number, string> = {
    0: '800K',
    100: '900K',
    120: '2.6M',
    220: '2.7M',
  };

  // 차트 데이터를 비선형 스케일로 변환 및 X축 라벨 처리
  const processChartData = () => {
    if (!kimGiaHistoryData?.chartData) return [];
    
    const data = kimGiaHistoryData.chartData.map(d => ({
      ...d,
      scaledUsdToVnd: toScaledY(d.usdToVnd),
      scaledKrwToVnd: toScaledY(d.krwToVnd),
      dayOfWeek: d.date ? new Date(d.date).getDay() : -1, // 0 = Sunday
    }));
    
    // 월별 차트: 모든 라벨 표시 (월 단위 그룹이므로 항상 표시)
    if (kimGiaChartRange === 'month') {
      return data;
    }
    
    return data;
  };
  
  const transformedChartData = processChartData();

  const handlePasswordSubmit = () => {
    // Check shop-specific passwords
    let matchedShop: string | null = null;
    for (const [shopId, password] of Object.entries(SHOP_PASSWORDS)) {
      if (adminPassword === password) {
        matchedShop = shopId;
        break;
      }
    }
    
    if (matchedShop) {
      setIsAuthenticated(true);
      setAuthenticatedShopId(matchedShop);
    } else {
      toast({ title: "비밀번호가 틀렸습니다", variant: "destructive" });
    }
  };

  const handleSaveRate = (shopId: string) => {
    const rateToUpdate = editingRates[shopId];
    if (rateToUpdate) {
      updateRateMutation.mutate({
        shopId,
        usdToVnd: rateToUpdate.usdToVnd,
        krwToVnd: rateToUpdate.krwToVnd,
        transferRate: rateToUpdate.transferRate || "",
      });
    }
  };

  const toggleFavorite = (itemType: 'exchange' | 'card', id: string, name: string, image?: string, mapUrl?: string) => {
    toggleItem(id, name, itemType, { image, mapUrl });
  };

  const isFavorite = (id: string, itemType: 'exchange' | 'card') => {
    return isItemSaved(id, itemType);
  };

  const openMap = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const searchATM = (query: string) => {
    const encodedQuery = encodeURIComponent(query);
    window.open(`https://www.google.com/maps/search/${encodedQuery}/@11.9404,108.4583,14z`, '_blank', 'noopener,noreferrer');
  };

  const sectionCardClass = "bg-white/95 dark:bg-[#1C1C1E] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] border border-white/70 dark:border-white/5";
  const sectionTitleClass = "text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-2";
  const inputClass = "text-[18px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] w-[150px] sm:w-[160px] text-right px-3 py-2.5 rounded-2xl border border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F5F5F7] dark:bg-[#2C2C2E] outline-none placeholder:text-[#8E8E93] focus:ring-2 focus:ring-opacity-50";

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111214] pb-24">
      <PageHeader 
        title="환율/환전/ATM"
        subtitle="실시간 환율 정보"
        icon={Coins}
      />

      <div className="px-4 py-5 max-w-lg lg:max-w-3xl mx-auto">
        <div className="mb-5">
          <p className="text-[13px] font-semibold text-[#8E8E93] dark:text-[#98989D]">MONEY & ATM</p>
          <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-normal text-[#1D1D1F] dark:text-[#F5F5F7]">환율과 현지 환전</h1>
        </div>

        {/* USD-KRW Chart Section */}
        <div className="mb-4">
          <div className={`${sectionCardClass} p-4`}>
            <div className="flex items-center gap-2 mb-4">
              <MoneyIconTile Icon={TrendingUp} palette="chart" />
              <h2 className={sectionTitleClass}>원-달러 환율 차트</h2>
            </div>
            <div className="relative">
              <div className="absolute top-0 right-0 z-10 flex gap-1">
                {(["day", "week", "month"] as const).map((range) => (
                  <button
                    key={range}
                    onClick={() => setChartRange(range)}
                    className={`px-3 py-1 text-xs rounded-full border-0 transition-colors ${
                      chartRange === range
                        ? "text-white"
                        : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#6E6E73] dark:text-[#AEAEB2]"
                    }`}
                    style={chartRange === range ? { backgroundColor: primaryColor } : {}}
                    data-testid={`chart-range-${range}`}
                  >
                    {range === "day" ? "일별" : range === "week" ? "주별" : "월별"}
                  </button>
                ))}
              </div>
              <div className="pt-7">
              {historyLoading ? (
                <div className="h-[160px] flex items-center justify-center">
                  <div className="w-6 h-6 border-2 border-[#E0E0E0] border-t-[#999] rounded-full animate-spin" />
                </div>
              ) : historyData?.chartData && historyData.chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={historyData.chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="rateGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={primaryColor} stopOpacity={0.4}/>
                        <stop offset="95%" stopColor={primaryColor} stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="displayDate" 
                      tick={{ fontSize: 10, fill: '#999' }}
                      tickLine={false}
                      axisLine={{ stroke: '#E0E0E0' }}
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      domain={['auto', 'auto']}
                      tick={{ fontSize: 10, fill: '#999' }}
                      tickLine={false}
                      axisLine={{ stroke: '#E0E0E0' }}
                      tickFormatter={(value) => `${Math.round(value).toLocaleString()}`}
                      width={34}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #E0E0E0',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                      formatter={(value: number) => [`${value.toLocaleString()}원`, 'USD/KRW']}
                      labelFormatter={(label) => label}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="rate" 
                      stroke={primaryColor} 
                      strokeWidth={2}
                      fill="url(#rateGradient)"
                      activeDot={{ r: 4, fill: primaryColor }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[160px] flex items-center justify-center text-[#8E8E93]">
                  차트 데이터를 불러올 수 없습니다
                </div>
              )}
              </div>
            </div>
          </div>
        </div>

        <div className={`${sectionCardClass} p-4 mb-4`} data-testid="currency-calculator-card">
          <h2 className={`${sectionTitleClass} mb-4`}>
            <MoneyIconTile Icon={Calculator} palette="calculator" />
            환율 계산기
          </h2>
          <div className="flex items-center justify-between gap-3 py-2" data-testid="currency-row-usd">
            <div className="flex items-center gap-2">
              <span className="text-xl">🇺🇸</span>
              <span className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">미국달러</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                className={inputClass}
                style={{ "--tw-ring-color": primaryColor } as any}
                value={getDisplayValue("usd")}
                onChange={(e) => handleChangeText("usd", e.target.value)}
                onFocus={() => handleFocus("usd")}
                onBlur={handleBlur}
                inputMode="text"
                placeholder="0 또는 100*2"
                data-testid="input-usd"
              />
              <span className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] w-5">$</span>
            </div>
          </div>
          <div className="border-t border-[#E5E5EA] dark:border-[#2C2C2E] mx-1" />
          <div className="flex items-center justify-between gap-3 py-2" data-testid="currency-row-krw">
            <div className="flex items-center gap-2">
              <span className="text-xl">🇰🇷</span>
              <span className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">한국원</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                className={inputClass}
                style={{ "--tw-ring-color": primaryColor } as any}
                value={getDisplayValue("krw")}
                onChange={(e) => handleChangeText("krw", e.target.value)}
                onFocus={() => handleFocus("krw")}
                onBlur={handleBlur}
                inputMode="text"
                placeholder="0 또는 50000*3"
                data-testid="input-krw"
              />
              <span className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] w-5">₩</span>
            </div>
          </div>
          <div className="border-t border-[#E5E5EA] dark:border-[#2C2C2E] mx-1" />
          <div className="flex items-center justify-between gap-3 py-2" data-testid="currency-row-vnd">
            <div className="flex items-center gap-2">
              <span className="text-xl">🇻🇳</span>
              <span className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">베트남동</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                className={inputClass}
                style={{ "--tw-ring-color": primaryColor } as any}
                value={getDisplayValue("vnd")}
                onChange={(e) => handleChangeText("vnd", e.target.value)}
                onFocus={() => handleFocus("vnd")}
                onBlur={handleBlur}
                inputMode="text"
                placeholder="0"
                data-testid="input-vnd"
              />
              <span className="text-lg font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] w-5">₫</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 mb-5 px-1">
          <AlertCircle className="w-3.5 h-3.5 text-[#FF9F0A]" />
          <span className="text-xs text-[#8E8E93] tracking-tight">
            위 환율은 기준환율이므로 실제 환전금액과는 차이가 있습니다
          </span>
        </div>

        {/* (구) 실시간 환전소 시세 섹션은 아래 "환전소 위치" 카드 내부로 통합되었습니다. 관리 기능은 환전소 위치 헤더의 관리 버튼으로 이동. */}
        {false && (
          <div className="mb-2">
          <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <Store className="w-5 h-5" style={{ color: primaryColor }} />
            실시간 환전소 시세
          </h2>
          {ratesLoading ? (
            <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-3 shadow-sm">
              <div className="flex items-center justify-center py-4">
                <div className="w-5 h-5 border-2 border-[#E0E0E0] border-t-[#999] rounded-full animate-spin" />
              </div>
            </div>
          ) : liveRates.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {liveRates.map((rate) => (
                <div 
                  key={rate.id} 
                  className="bg-white dark:bg-[#1A1A1A] rounded-xl pt-3 pb-3 pl-2 pr-3 shadow-sm min-h-[130px] flex flex-col justify-between"
                  data-testid={`live-rate-${rate.id}`}
                >
                  <div className="mb-2">
                    <div className="flex items-center gap-1">
                      <div 
                        className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 self-center"
                        style={{ backgroundColor: `${primaryColor}20` }}
                      >
                        <Store className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                      </div>
                      <div className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-pre-line leading-tight">
                        {rate.shopName}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 text-xs text-[#999999] mt-0.5">
                      <Calendar className="w-2.5 h-2.5" />
                      <span>{rate.lastUpdated === '미입력' ? '환율 미입력' : `${rate.lastUpdated} 기준`}</span>
                    </div>
                  </div>
                  <div className="mx-1 h-px bg-[#E0E0E0] dark:bg-[#404244] mb-2" />
                  <div className="space-y-1 pl-0">
                    {rate.usdToVnd === '미입력' ? (
                      <p className="text-xs text-[#999999] text-center py-2">환율 입력 대기 중입니다</p>
                    ) : (
                      <>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm text-[#666666] dark:text-[#AAAAAA] whitespace-nowrap">{rate.usdAmount || 100}달러</span>
                      <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-nowrap">= {rate.usdToVnd}동</span>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm text-[#666666] dark:text-[#AAAAAA] whitespace-nowrap">{(rate.krwAmount || 50000).toLocaleString()}원</span>
                      <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-nowrap">= {rate.krwToVnd}동</span>
                    </div>
                      </>
                    )}
                    {(rate as any).transferRate && (
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm text-[#666666] dark:text-[#AAAAAA] whitespace-nowrap">계좌이체</span>
                        <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-nowrap">{"= 원화×"}{(rate as any).transferRate.replace(/원화\s*[\*×]\s*/g, "").replace(/\s*동\s*$/, "").trim()}{"동"}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-3 shadow-sm text-center text-[#999999]">
              환전시세 정보가 없습니다
            </div>
          )}
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-[#999]" />
              <span className="text-xs text-[#999999] tracking-tight">
                환전율은 매일 수차례 업데이트 됩니다.
              </span>
            </div>
            <button
              onClick={() => setShowAdminModal(true)}
              className="flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-[#E0E0E0] dark:bg-[#404244] text-[#666666] dark:text-[#BBBBBB] hover:bg-[#D0D0D0] dark:hover:bg-[#505254] transition-colors"
              data-testid="button-admin-rates"
            >
              <Settings className="w-3 h-3" />
              관리
            </button>
          </div>
        </div>
        )}

        {/* Kim Gia Exchange Rate History Chart */}
        <div className="mb-4">
          <div className={`${sectionCardClass} p-4`}>
            <div className="flex items-center gap-2 mb-4">
              <MoneyIconTile Icon={TrendingUp} palette="chart" />
              <h2 className={sectionTitleClass}>환전소 환전율 추이</h2>
            </div>
            <div className="relative">
              <div className="absolute top-0 right-0 z-10 flex gap-1">
                {(["day", "week", "month"] as const).map((range) => (
                  <button
                    key={`kim-gia-${range}`}
                    onClick={() => setKimGiaChartRange(range)}
                    className={`px-3 py-1 text-xs rounded-full border-0 transition-colors ${
                      kimGiaChartRange === range
                        ? "text-white"
                        : "bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#6E6E73] dark:text-[#AEAEB2]"
                    }`}
                    style={kimGiaChartRange === range ? { backgroundColor: primaryColor } : {}}
                    data-testid={`kim-gia-chart-range-${range}`}
                  >
                    {range === "day" ? "일별" : range === "week" ? "주별" : "월별"}
                  </button>
                ))}
              </div>
              <div className="pt-7">
            {kimGiaHistoryLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-[#E0E0E0] border-t-[#999] rounded-full animate-spin" />
              </div>
            ) : transformedChartData.length > 0 ? (
              <div>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart 
                    data={transformedChartData}
                    margin={{ top: 5, right: 0, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="usdGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="krwGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="displayDate" 
                      tick={{ fontSize: 10, fill: '#999' }}
                      tickLine={false}
                      axisLine={{ stroke: '#E0E0E0' }}
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      domain={[0, 220]}
                      ticks={scaledTicks}
                      interval={0}
                      tick={{ fontSize: 10, fill: '#666' }}
                      tickLine={{ stroke: '#666' }}
                      axisLine={{ stroke: '#666' }}
                      tickFormatter={(value) => tickLabels[value] || `${(value/100).toFixed(1)}M`}
                      width={30}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'white', border: '1px solid #E0E0E0', borderRadius: '8px', fontSize: '12px' }}
                      formatter={(value: number, name: string) => {
                        const originalValue = name === 'scaledUsdToVnd' 
                          ? transformedChartData.find(d => d.scaledUsdToVnd === value)?.usdToVnd 
                          : transformedChartData.find(d => d.scaledKrwToVnd === value)?.krwToVnd;
                        return [
                          `${(originalValue || 0).toLocaleString()}동`, 
                          name === 'scaledUsdToVnd' ? '100달러' : '5만원'
                        ];
                      }}
                      labelFormatter={(label) => label}
                    />
                    <Area 
                      type="linear" 
                      dataKey="scaledUsdToVnd" 
                      stroke="#3B82F6" 
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#usdGradient)"
                      dot={kimGiaChartRange !== 'month' ? { r: 3, fill: '#3B82F6', strokeWidth: 0 } : false}
                      activeDot={{ r: 5, fill: '#3B82F6', strokeWidth: 2, stroke: '#fff' }}
                    />
                    <Area 
                      type="linear" 
                      dataKey="scaledKrwToVnd" 
                      stroke="#EF4444" 
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#krwGradient)"
                      dot={kimGiaChartRange !== 'month' ? { r: 3, fill: '#EF4444', strokeWidth: 0 } : false}
                      activeDot={{ r: 5, fill: '#EF4444', strokeWidth: 2, stroke: '#fff' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
                <div className="flex items-center justify-center gap-4 -mt-1">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#3B82F6' }} />
                    <span className="text-xs text-[#666666] dark:text-[#BBBBBB]">100달러</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#EF4444' }} />
                    <span className="text-xs text-[#666666] dark:text-[#BBBBBB]">5만원</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-[300px] flex flex-col items-center justify-center text-[#999999]">
                  <Store className="w-12 h-12 mb-2 opacity-40" />
                  <p>환율을 입력하면 차트가 표시됩니다</p>
                  <p className="text-xs mt-1">관리 버튼을 눌러 환율을 입력해주세요</p>
              </div>
            )}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className={sectionTitleClass}>
              <MoneyIconTile Icon={Store} palette="exchange" />
              실시간 환전소 시세
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {mergedLocations.map((location) => {
              const hasBusinessPage = EXCHANGE_BUSINESS_IDS[location.id];
              const rate = ratesByLocationId[location.id];
              const transferRaw = rate ? ((rate as any).transferRate || "").replace(/원화\s*[\*×]\s*/g, "").replace(/\s*동\s*$/, "").trim() : "";
              return (
                <div
                  key={location.id}
                  className="bg-white/95 dark:bg-[#1C1C1E] rounded-[22px] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.05)] border border-white/70 dark:border-white/5 cursor-pointer transition-all active:scale-[0.99] flex flex-col"
                  onClick={() => {
                    if (hasBusinessPage) {
                      const bizId = EXCHANGE_BUSINESS_IDS[location.id];
                      const shortId = (location as any).shortId;
                      navigate(shortId ? `/places/${shortId}?from=currency` : `/places/business-${bizId}?from=currency`);
                    } else {
                      openMap(location.mapUrl);
                    }
                  }}
                  data-testid={`exchange-card-${location.id}`}
                >
                  <div className="relative h-[96px]">
                    <img
                      src={location.image || EXCHANGE_IMAGES[location.id]}
                      alt={location.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = EXCHANGE_IMAGES[location.id] || 'https://via.placeholder.com/300x120?text=Exchange';
                      }}
                    />
                    <button
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/35 backdrop-blur flex items-center justify-center border-none cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite('exchange', location.id, location.name, location.image || EXCHANGE_IMAGES[location.id], location.mapUrl);
                      }}
                      data-testid={`favorite-exchange-${location.id}`}
                    >
                      <Heart 
                        className="w-5 h-5" 
                        fill={isFavorite(location.id, 'exchange') ? "#FF6B6B" : "none"}
                        stroke={isFavorite(location.id, 'exchange') ? "#FF6B6B" : "white"}
                      />
                    </button>
                  </div>
                  <div className="px-2.5 py-2 flex flex-col flex-1">
                    <div className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] mb-1 whitespace-pre-line leading-snug">
                      {location.name}
                    </div>
                    <div className="h-px bg-[#E5E5EA] dark:bg-[#2C2C2E] mb-1.5" />

                    {/* 카드 내부: 실시간 환전율 */}
                    {rate ? (
                      <div
                        className="rounded-2xl pt-1.5 pb-1 px-2 mb-0 space-y-0.5"
                        style={{ backgroundColor: `${primaryColor}10` }}
                        data-testid={`live-rate-${location.id}`}
                      >
                        {rate.usdToVnd === '미입력' ? (
                          <div className="text-[12px] text-[#999999] text-center py-1">환율 입력 대기 중</div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[13px] text-[#6E6E73] dark:text-[#AEAEB2] whitespace-nowrap">{rate.usdAmount || 100}달러</span>
                              <span className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap">{rate.usdToVnd}동</span>
                            </div>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[13px] text-[#6E6E73] dark:text-[#AEAEB2] whitespace-nowrap">{(rate.krwAmount || 50000).toLocaleString()}원</span>
                              <span className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap">{rate.krwToVnd}동</span>
                            </div>
                          </>
                        )}
                        {transferRaw && (
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[13px] text-[#6E6E73] dark:text-[#AEAEB2] whitespace-nowrap">계좌이체</span>
                            <span className="text-[13px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap">원화×{transferRaw}동</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div
                        className="rounded-2xl pt-1.5 pb-1 px-2 mb-0 space-y-0.5"
                        style={{ backgroundColor: `${primaryColor}10` }}
                        data-testid={`live-rate-${location.id}`}
                      >
                        <div className="flex items-center justify-between gap-1">
                           <span className="text-[13px] text-[#6E6E73] dark:text-[#AEAEB2] whitespace-nowrap">100달러</span>
                          <span className="text-[13px] font-semibold text-[#999999] whitespace-nowrap">-</span>
                        </div>
                        <div className="flex items-center justify-between gap-1">
                           <span className="text-[13px] text-[#6E6E73] dark:text-[#AEAEB2] whitespace-nowrap">50,000원</span>
                          <span className="text-[13px] font-semibold text-[#999999] whitespace-nowrap">-</span>
                        </div>
                        <div className="flex items-center justify-between gap-1">
                           <span className="text-[13px] text-[#6E6E73] dark:text-[#AEAEB2] whitespace-nowrap">계좌이체</span>
                          <span className="text-[13px] font-semibold text-[#999999] whitespace-nowrap">-</span>
                        </div>
                      </div>
                    )}
                    {rate && (
                      <div className="flex items-center gap-1 text-[12px] text-[#8E8E93] mt-auto pt-2">
                        <Calendar className="w-3 h-3 text-[#64D2FF]" />
                        <span>{rate.lastUpdated === '미입력' ? '미입력' : `${rate.lastUpdated} 기준`}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {ratesLoading && (
            <div className="flex items-center justify-center py-3">
              <div className="w-5 h-5 border-2 border-[#E0E0E0] border-t-[#999] rounded-full animate-spin" />
            </div>
          )}
          <div className="flex items-center justify-between gap-2 mt-3">
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <AlertCircle className="w-3.5 h-3.5 text-[#8E8E93] flex-shrink-0" />
              <span className="text-xs text-[#8E8E93] tracking-tight truncate">
                환전율은 매일 수차례 업데이트 됩니다.
              </span>
            </div>
            <button
              onClick={() => setShowAdminModal(true)}
              className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#6E6E73] dark:text-[#AEAEB2] transition-colors flex-shrink-0"
              data-testid="button-admin-rates"
            >
              <Settings className="w-3 h-3" />
              관리
            </button>
          </div>
        </div>

        <div 
          className={`${sectionCardClass} p-4 mb-4`} 
          data-testid="tips-card"
        >
          <div className="flex items-center gap-2 mb-3">
            <MoneyIconTile Icon={Lightbulb} palette="tip" />
            <span className={sectionTitleClass}>환전 Tip!</span>
          </div>
          {EXCHANGE_TIPS.map((tip, index) => (
            <div key={index} className="flex items-start gap-2 mb-2 last:mb-0">
              <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#30D158]" />
              <span className="flex-1 text-[14px] text-[#1D1D1F] dark:text-[#F5F5F7] leading-relaxed">{tip}</span>
            </div>
          ))}
        </div>

        {/* ===== ATM 이용 가이드 ===== */}
        {(() => {
          const cardIdx = selectedAtmCard ? CARD_ID_ORDER.indexOf(selectedAtmCard) : -1;
          const card = selectedAtmCard ? TRAVEL_GUIDE_CARDS.find(c => c.id === selectedAtmCard) : null;
          const limits = selectedAtmCard ? CARD_LIMITS[selectedAtmCard] : null;
          const bankInfo = selectedAtmBank ? BANKS.find(b => b.id === selectedAtmBank) : null;
          const atmSteps = selectedAtmBank && card
            ? (card.network === 'unionpay' ? UNIONPAY_ATM_STEPS[selectedAtmBank] : MASTER_ATM_STEPS[selectedAtmBank]) ?? []
            : [];

          const networkLabel = (subName: string) =>
            subName === '마스터' ? 'Master' : subName === '유니온페이' ? 'Union Pay' : 'Visa';

          const feeLabel = (s: FeeStatus) =>
            s === 'free' ? 'O(무료)' : s === 'limited' ? 'O(무료제한)' : 'X(유료)';
          const feeBg = (s: FeeStatus) =>
            s === 'free' ? 'bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-300 dark:border-emerald-700'
            : s === 'limited' ? 'bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700'
            : 'bg-gray-50 dark:bg-[#2A2C2E] border border-gray-200 dark:border-[#444]';
          const feeText = (s: FeeStatus) =>
            s === 'free' ? 'text-emerald-700 dark:text-emerald-400'
            : s === 'limited' ? 'text-amber-700 dark:text-amber-400'
            : 'text-gray-400 dark:text-gray-500';

          return (
            <div className="mb-4">
              <div className={`${sectionCardClass} p-4`}>
                <h2 className={`${sectionTitleClass} mb-4`}>
                  <MoneyIconTile Icon={Banknote} palette="atm" />
                  트래블카드 ATM 이용가이드
                </h2>

                {/* Step 1: 카드 선택 */}
                <div className="mb-4">
                  <div className="text-[15px] font-semibold text-[#6E6E73] dark:text-[#AEAEB2] mb-2 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-semibold" style={{ backgroundColor: primaryColor }}>1</span>
                    트래블카드 선택
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {TRAVEL_GUIDE_CARDS.map((c) => {
                      const isSelected = selectedAtmCard === c.id;
                      return (
                        <button
                          key={c.id}
                          onClick={() => { setSelectedAtmCard(isSelected ? null : c.id); setSelectedAtmBank(null); }}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-[18px] border-0 text-left transition-all duration-150 ${
                            isSelected
                              ? 'text-white shadow-md'
                              : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7]'
                          }`}
                          style={isSelected ? { backgroundColor: c.color } : {}}
                          data-testid={`atm-guide-card-${c.id}`}
                        >
                          <CreditCard className="w-4 h-4 flex-shrink-0" strokeWidth={2.3} />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold leading-tight truncate">{c.name}</div>
                            <div className="text-xs font-semibold opacity-80">{networkLabel(c.subName)}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: 은행 선택 */}
                {selectedAtmCard && card && (
                  <div className="mb-4">
                    <div className="text-[15px] font-semibold text-[#6E6E73] dark:text-[#AEAEB2] mb-2 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-semibold" style={{ backgroundColor: primaryColor }}>2</span>
                      ATM 은행선택
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {[...BANKS].sort((a, b) => a.name.localeCompare(b.name, 'ko')).map((bank) => {
                        const feeRow = FEE_MATRIX[bank.id];
                        const status: FeeStatus = cardIdx >= 0 ? (feeRow?.[cardIdx] ?? 'paid') : 'paid';
                        const isSelected = selectedAtmBank === bank.id;
                        return (
                          <button
                            key={bank.id}
                            onClick={() => setSelectedAtmBank(isSelected ? null : bank.id)}
                            className={`flex flex-col gap-0.5 px-3 py-2.5 rounded-[18px] border-0 text-left transition-all duration-150 ${feeBg(status)}`}
                            style={isSelected ? { outline: `2px solid ${primaryColor}`, outlineOffset: '2px' } : {}}
                            data-testid={`atm-guide-bank-${bank.id}`}
                          >
                            <span className={`text-sm font-bold ${feeText(status)}`}>{bank.name}</span>
                            <span className={`text-xs font-medium ${feeText(status)}`}>{feeLabel(status)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 3: 출금 한도 */}
                {selectedAtmCard && limits && card && (
                  <div className="mb-4">
                    <div className="text-[15px] font-semibold text-[#6E6E73] dark:text-[#AEAEB2] mb-2 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-semibold" style={{ backgroundColor: primaryColor }}>3</span>
                      {card.name} ({networkLabel(card.subName)}) 출금한도
                    </div>
                    <div className="rounded-[18px] overflow-hidden border border-[#E5E5EA] dark:border-[#2C2C2E]">
                      <table className="w-full text-xs">
                        <thead>
                          <tr style={{ backgroundColor: `${primaryColor}15` }}>
                            <th className="p-2 text-left font-semibold text-[#6E6E73] dark:text-[#AEAEB2]">구분</th>
                            <th className="p-2 text-center font-semibold text-[#6E6E73] dark:text-[#AEAEB2]">1회</th>
                            <th className="p-2 text-center font-semibold text-[#6E6E73] dark:text-[#AEAEB2]">1일</th>
                            <th className="p-2 text-center font-semibold text-[#6E6E73] dark:text-[#AEAEB2]">1월</th>
                          </tr>
                        </thead>
                        <tbody className="text-[#1D1D1F] dark:text-[#F5F5F7]">
                          <tr className="border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
                            <td className="p-2 font-medium">ATM 출금</td>
                            <td className="p-2 text-center">{limits.atm1time}</td>
                            <td className="p-2 text-center">{limits.atm1day}</td>
                            <td className="p-2 text-center">{limits.atm1month}</td>
                          </tr>
                          <tr className="border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
                            <td className="p-2 font-medium">오프라인</td>
                            <td className="p-2 text-center">—</td>
                            <td className="p-2 text-center">{limits.offline1day}</td>
                            <td className="p-2 text-center">{limits.offline1month}</td>
                          </tr>
                          <tr className="border-t border-[#E5E5EA] dark:border-[#2C2C2E]">
                            <td className="p-2 font-medium">외화충전</td>
                            <td className="p-2 text-center" colSpan={3}>{limits.chargeLimit}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* ATM 사용 단계 */}
                {selectedAtmBank && bankInfo && (
                  <div>
                    <div className="text-[15px] font-semibold text-[#6E6E73] dark:text-[#AEAEB2] mb-2 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[11px] font-semibold" style={{ backgroundColor: primaryColor }}>4</span>
                      {bankInfo.name} ATM 사용 방법
                    </div>
                    <div className="rounded-[18px] overflow-hidden border border-[#E5E5EA] dark:border-[#2C2C2E]">
                      <div className="px-3 py-2 flex items-center justify-between" style={{ backgroundColor: `${primaryColor}15` }}>
                        <div>
                          <span className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{bankInfo.name}</span>
                          <span className="text-[10px] text-[#888] ml-2">({bankInfo.network === 'unionpay' ? '유니온페이' : '마스터/비자'})</span>
                        </div>
                        <span className="text-[10px] text-[#888]">{bankInfo.withdrawInfo}</span>
                      </div>
                      {atmSteps.length > 0 ? (
                        <div className="divide-y divide-[#E5E5EA] dark:divide-[#2C2C2E]">
                          {atmSteps.map((s) => (
                            <div key={s.step} className="flex items-start gap-2.5 px-3 py-2.5">
                              <span className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5 ${
                                s.step === 0 ? 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400'
                                : 'bg-[#F0F0F0] dark:bg-[#333] text-[#666] dark:text-[#AAA]'
                              }`}>
                                {s.step === 0 ? '!' : s.step}
                              </span>
                              <span className={`text-xs leading-relaxed flex-1 ${
                                s.content.startsWith('⚠️')
                                  ? 'text-red-600 dark:text-red-400 font-medium'
                                    : 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                              }`}>{s.content}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 text-center text-xs text-[#999]">
                          선택한 카드로 이 은행 ATM 정보가 없습니다.
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => searchATM(`${bankInfo.name} ATM 달랏`)}
                      className="mt-3 w-full py-2.5 rounded-full border-0 flex items-center justify-center gap-1.5 text-xs font-semibold text-white transition-opacity active:scale-[0.99]"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      {bankInfo.name} ATM 지도에서 찾기
                    </button>
                  </div>
                )}

                {/* 참고사항 */}
                <div className="mt-4 rounded-[18px] p-3" style={{ backgroundColor: `${primaryColor}08` }}>
                  <div className="text-[15px] font-semibold mb-2" style={{ color: primaryColor }}>참고사항</div>
                  {ATM_NOTES.map((note, i) => (
                    <div key={i} className="flex items-start gap-1.5 mb-1.5 last:mb-0">
                      <span className="text-sm text-[#8E8E93] flex-shrink-0 mt-0.5">{i + 1}.</span>
                      <span className="text-sm text-[#6E6E73] dark:text-[#AEAEB2] leading-relaxed">{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        <div className="mb-5 hidden">
          <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-3 shadow-sm">
          <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <CreditCard className="w-5 h-5" style={{ color: primaryColor }} />
            트래블 카드별 무료수수료 ATM
          </h2>
          <div 
            className="rounded-xl p-3 mb-2" 
            style={{ backgroundColor: `${primaryColor}10` }}
            data-testid="travel-card-tip"
          >
            <div className="flex items-center mb-2">
              <span className="text-base font-bold" style={{ color: primaryColor }}>트래블 카드 Tip!</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
              <span className="flex-1 text-sm text-[#1A1A1A] dark:text-[#ECEDEE] leading-relaxed">
                여러 트래블 카드 중 아래 트래블 카드가 무료수수료 인출금액과 무료수수료 혜택이 가장 좋습니다.
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-3 mb-2 shadow-sm overflow-x-auto" data-testid="travel-card-table">
            <table className="w-full text-xs border-collapse min-w-[500px]">
              <thead>
                <tr style={{ backgroundColor: '#FFEB3B' }}>
                  <th className="border border-[#333] p-1.5 text-center font-bold text-[#1A1A1A]">구분</th>
                  <th className="border border-[#333] p-1.5 text-center font-bold text-[#1A1A1A]">
                    <div>하나 트래블로그</div>
                    <div>Master</div>
                  </th>
                  <th className="border border-[#333] p-1.5 text-center font-bold text-[#1A1A1A]">
                    <div>하나 트래블로그</div>
                    <div>UnionPay</div>
                  </th>
                  <th className="border border-[#333] p-1.5 text-center font-bold text-[#1A1A1A]">
                    <div>하나 트래블로그</div>
                    <div>Visa</div>
                  </th>
                  <th className="border border-[#333] p-1.5 text-center font-bold text-[#1A1A1A]">
                    <div>신한 SOL</div>
                    <div>Master</div>
                  </th>
                </tr>
              </thead>
              <tbody className="text-[#1A1A1A] dark:text-[#ECEDEE]">
                {[
                  { bank: 'VP BANK', values: ['O', 'X', 'O', 'O'] },
                  { bank: 'EXIM BANK', values: ['O', 'O', 'O', 'O'] },
                  { bank: 'VIET BANK', values: ['O', 'X', 'O', 'O'] },
                  { bank: 'OCB BANK', values: ['O', 'X', 'O', 'O'] },
                  { bank: '신한은행', values: ['X', 'X', 'X', 'O'] },
                  { bank: 'AB BANK', values: ['X', 'X', 'X', 'O'] },
                  { bank: 'SCB BANK', values: ['O', 'X', 'O', 'O'] },
                  { bank: 'BIDV BANK', values: ['X', 'O', 'X', 'X'] },
                  { bank: 'VIETIN BANK', values: ['X', 'O', 'X', 'X'] },
                  { bank: 'AGRI BANK', values: ['X', 'O', 'X', 'X'] },
                ].map((row, idx) => (
                  <tr key={idx} className="bg-white dark:bg-[#2A2C2E]">
                    <td className="border border-[#ccc] dark:border-[#555] p-1.5 font-medium text-xs">{row.bank}</td>
                    {row.values.map((val, i) => (
                      <td key={i} className={`border border-[#ccc] dark:border-[#555] p-1.5 text-center text-base ${val === 'O' ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-red-500 dark:text-red-400'}`}>
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-[#f5f5f5] dark:bg-[#333]">
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 font-medium text-xs">ATM 인출한도</td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs leading-tight">
                    <div>1회 $1,000</div>
                    <div>일 $6,000</div>
                    <div>월 $10,000</div>
                  </td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs leading-tight">
                    <div>1회 $1,000</div>
                    <div>일 $6,000</div>
                    <div>월 $10,000</div>
                  </td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs leading-tight">
                    <div>1회 $1,000</div>
                    <div>일 $6,000</div>
                    <div>월 $10,000</div>
                  </td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs leading-tight">
                    <div>일 $10,000</div>
                    <div>월 $10,000</div>
                  </td>
                </tr>
                <tr className="bg-[#f5f5f5] dark:bg-[#333]">
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 font-medium text-xs">오프라인 결제한도</td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs leading-tight">
                    <div>1일 $5,000</div>
                    <div>월 $10,000</div>
                  </td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs leading-tight">
                    <div>1일 $5,000</div>
                    <div>월 $10,000</div>
                  </td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs leading-tight">
                    <div>1일 $5,000</div>
                    <div>월 $10,000</div>
                  </td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs leading-tight">
                    <div>1일 $6,000</div>
                    <div>월 $20,000</div>
                  </td>
                </tr>
                <tr className="bg-[#f5f5f5] dark:bg-[#333]">
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 font-medium text-xs">외화 충전한도</td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs">300만원</td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs">300만원</td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs">300만원</td>
                  <td className="border border-[#ccc] dark:border-[#555] p-1.5 text-center text-xs leading-tight">
                    <div>일 $5,000</div>
                    <div>총액 $50,000</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          </div>
        </div>

        <div className="mb-4">
          <div className={`${sectionCardClass} p-4`}>
          <h2 className={`${sectionTitleClass} mb-1`}>
            <MoneyIconTile Icon={Landmark} palette="atm" />
            무료 수수료 ATM위치
          </h2>
          <div className="text-sm text-[#8E8E93] mb-3">트래블 카드 무료수수료 ATM을 지도에서 찾아보세요.</div>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {TRAVEL_CARDS.map((card) => (
              <div
                key={card.id}
                className="relative bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-[20px] p-2 flex flex-col gap-1.5 cursor-pointer transition-all duration-200 active:scale-[0.99]"
                onClick={() => openMap(card.mapUrl)}
                data-testid={`atm-card-${card.id}`}
              >
                <div className="flex items-center gap-1 w-full">
                  <MoneyIconTile Icon={CreditCard} palette="card" size="sm" />
                  <div className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] leading-tight flex-1 min-w-0 whitespace-nowrap text-center">
                    {card.name.split('\n')[0]}
                  </div>
                  <button
                    className="w-6 h-6 flex items-center justify-center border-none bg-transparent cursor-pointer flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite('card', card.id, card.name.replace('\n', ' '), undefined, card.mapUrl);
                    }}
                    data-testid={`favorite-atm-${card.id}`}
                  >
                    <Heart 
                      className="w-4 h-4" 
                      fill={isFavorite(card.id, 'card') ? "#FF6B6B" : "none"}
                      stroke={isFavorite(card.id, 'card') ? "#FF6B6B" : "#AAA"}
                    />
                  </button>
                </div>
                <div className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] leading-tight text-center whitespace-nowrap">
                  {card.name.split('\n')[1]}
                </div>
                <div className="w-full h-8 rounded-full flex items-center justify-center gap-1 bg-[#EAFBF2] dark:bg-[#143525]">
                  <MapPin className="w-3.5 h-3.5 text-[#30B0C7]" strokeWidth={2.4} />
                  <span className="text-xs font-semibold text-[#138C76] dark:text-[#65D7C2]">지도 보기</span>
                </div>
              </div>
            ))}
          </div>
          </div>
        </div>
      </div>

      {/* Admin Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl w-full max-w-md max-h-[80vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-[#E0E0E0] dark:border-[#404244]">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">환전소 환율 관리</h2>
              <button
                onClick={() => {
                  setShowAdminModal(false);
                  setIsAuthenticated(false);
                  setAuthenticatedShopId(null);
                  setAdminPassword("");
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
                data-testid="button-close-admin"
              >
                <X className="w-5 h-5 text-[#666666]" />
              </button>
            </div>

            <div className="p-4">
              {!isAuthenticated ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[#666666] dark:text-[#BBBBBB] text-sm">
                    <Lock className="w-4 h-4" />
                    <span>관리자 비밀번호를 입력하세요</span>
                  </div>
                  <Input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="비밀번호"
                    className="bg-[#F8F9FA] dark:bg-[#353739]"
                    onKeyDown={(e) => e.key === "Enter" && handlePasswordSubmit()}
                    data-testid="input-admin-password"
                  />
                  <Button
                    onClick={handlePasswordSubmit}
                    className="w-full text-white"
                    style={{ backgroundColor: primaryColor }}
                    data-testid="button-submit-password"
                  >
                    확인
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {authenticatedShopId && (() => {
                    const sid = authenticatedShopId;
                    const shopDisplayName = SHOP_NAMES[sid] || sid;
                    return (
                      <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                        <div className="flex items-center gap-2 mb-3">
                          <Store className="w-4 h-4" style={{ color: primaryColor }} />
                          <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{shopDisplayName}</span>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <label className="text-xs text-[#666666] dark:text-[#BBBBBB]">100달러 환전시 (동)</label>
                            <Input
                              value={editingRates[sid]?.usdToVnd || ""}
                              onChange={(e) => setEditingRates(prev => ({
                                ...prev,
                                [sid]: { ...prev[sid], usdToVnd: formatNumberInput(e.target.value) }
                              }))}
                              placeholder="예: 2,520,000"
                              className="bg-white dark:bg-[#2A2C2E] mt-1"
                              inputMode="numeric"
                              data-testid={`input-usd-${sid}`}
                            />
                          </div>
                          <div>
                            <label className="text-xs text-[#666666] dark:text-[#BBBBBB]">5만원 환전시 (동)</label>
                            <Input
                              value={editingRates[sid]?.krwToVnd || ""}
                              onChange={(e) => setEditingRates(prev => ({
                                ...prev,
                                [sid]: { ...prev[sid], krwToVnd: formatNumberInput(e.target.value) }
                              }))}
                              placeholder="예: 920,000"
                              className="bg-white dark:bg-[#2A2C2E] mt-1"
                              inputMode="numeric"
                              data-testid={`input-krw-${sid}`}
                            />
                          </div>
                          <div>
                            <label className="text-xs text-[#666666] dark:text-[#BBBBBB]">계좌이체 환전시 (동)</label>
                            <div className="flex items-center mt-1 rounded-lg overflow-hidden border border-[#E0E0E0] dark:border-[#404244]">
                              <span className="bg-[#F0F0F0] dark:bg-[#3A3C3E] px-3 py-2 text-sm text-[#666666] dark:text-[#AAAAAA] whitespace-nowrap border-r border-[#E0E0E0] dark:border-[#404244] select-none">원화 ×</span>
                              <input
                                type="text"
                                inputMode="decimal"
                                value={editingRates[sid]?.transferRate || ""}
                                onChange={(e) => {
                                  const val = e.target.value.replace(/[^0-9.]/g, "");
                                  setEditingRates(prev => ({
                                    ...prev,
                                    [sid]: { ...prev[sid], transferRate: val }
                                  }));
                                }}
                                placeholder="17.2"
                                className="flex-1 px-3 py-2 text-sm bg-white dark:bg-[#2A2C2E] text-[#1A1A1A] dark:text-[#ECEDEE] outline-none"
                                data-testid={`input-transfer-${sid}`}
                              />
                            </div>
                          </div>
                          <Button
                            onClick={() => handleSaveRate(sid)}
                            disabled={updateRateMutation.isPending}
                            className="w-full text-white mt-2"
                            style={{ backgroundColor: primaryColor }}
                            data-testid={`button-save-${sid}`}
                          >
                            {updateRateMutation.isPending ? "저장 중..." : "저장"}
                          </Button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
