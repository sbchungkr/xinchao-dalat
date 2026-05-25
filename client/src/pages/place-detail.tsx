import { useState, useRef, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Heart, MapPin, Clock, Phone, Globe, Car, ChevronDown, ChevronUp, CalendarPlus, Tag, Gift, Bell, Users, Building2, X, Search, Coffee, Share2, Copy } from "lucide-react";
import { FaMotorcycle } from "react-icons/fa";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useSavedItems } from "@/hooks/use-saved-items";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient as qc } from "@/lib/queryClient";
import { ReservationModal, type AffiliateBusiness } from "@/components/reservation-modal";
import { useBusinessStatus } from "@/hooks/use-business-status";
import mikazukiImage from "@assets/미카즈키온천_1766918427816.jpg";
import hotSpringParkImage from "@assets/핫스프링파크_1766918431636.jpg";
import { convertKakaoEmoticons } from "@/lib/kakao-emoticons";
import partnerAffiliatesData from "@/data/partner-affiliates.json";

interface MenuItem {
  name: string;
  price: string;
}

interface Alert {
  id: string;
  type: string;
  title: string;
  message: string;
  details?: string;
  linkUrl?: string;
  linkLabel?: string;
  discountRate?: string;
  isActive: boolean;
}

const YOUTUBER_OPS_MAP: Record<string, { id: string; name: string; image: string; shortId: number }[]> = {
  'youtuber-danangcutie': [
    { id: 'kor-massage-sun-anthong', name: '썬스파 안트엉점', image: '/massage-images/sun-spa.jpg', shortId: 1028 },
    { id: 'kor-massage-sunspa-hanmarket', name: '썬스파 한시장점', image: '/massage-images/sunspa-hanmarket.png', shortId: 1295 },
    { id: 'kor-souvenir-damoa-market', name: '다모아마켓', image: '/souvenir-images/damoa-market.jpg', shortId: 1296 },
  ],
  'youtuber-viewmory': [
    { id: '8204106b-a66c-4740-a769-57cc62bfd3ab', name: '뷰모리 다낭', image: '/souvenir-images/viewmory-danang.jpg', shortId: 1153 },
  ],
  'youtuber-danangman': [
    { id: 'ce5f5498-f7fa-4ed4-b94b-8e6d238f17b2', name: '베리굿샵', image: '/souvenir-images/very-good.jpg', shortId: 1155 },
  ],
  'youtuber-dolchong': [
    { id: 'ccb51a7c-1625-47d6-bb37-efc5dede051f', name: '동마켓', image: '/souvenir-images/dong-market.jpg', shortId: 1159 },
  ],
  'youtuber-dncolorgirls': [
    { id: 'vn-guide-giahyy', name: 'Gia Hy (재희) 통역가이드', image: '/guide-images/giahy-interpreter.jpg', shortId: 2173 },
  ],
  'youtuber-danangeasy': [
    { id: 'cafe-theme-illusion', name: '일루전 카페', image: '/cafe-images/illusion-cafe.jpg', shortId: 1297 },
  ],
  'youtuber-donquangvu': [
    { id: 'vn-talkingbar-quality-lounge', name: '퀄리티 토킹바', image: '/talkingbar-images/quality-lounge.jpg', shortId: 2155 },
  ],
  'youtuber-danangbossmonkey': [
    { id: 'b82df248-b062-40be-bd53-053ff35234b7', name: '보스이발소', image: '/restaurant-images/boss-barber.jpg', shortId: 1114 },
  ],
  'youtuber-haneul': [
    { id: 'b1a2c3d4-0016-4000-a001-000000000016', name: '하늘이네 쥬스샵', image: '/cafe-images/haenline.jpg', shortId: 2081 },
  ],
};

const PLACE_IMAGES_BY_ID: Record<string, string> = {
  "17": mikazukiImage,
  "18": hotSpringParkImage,
};

const CATEGORY_TRANSLATIONS: Record<string, string> = {
  "massage": "마사지",
  "restaurant": "식당",
  "barbershop": "이발관/미용실",
  "cafe": "카페",
  "sauna": "사우나",
  "mart": "마트",
  "realestate": "부동산",
  "hotel": "호텔",
  "golf": "골프",
  "entertainment": "엔터테인먼트",
  "motorbike": "바이크렌탈",
  "exchange": "환전소",
  "youtuber": "다낭 유튜버",
  "navercafe": "네이버카페",
  "talkingbar": "토킹바",
  "karaoke": "가라오케/노래방",
  "souvenir": "기념품샵",
  "clinic": "약국/의원",
  "sports": "취미/스포츠",
  "bank": "은행/증권",
  "bar": "주점/포차",
  "rentcar": "렌트카",
  "imitation": "명품스타일샵",
  "vn-bar": "주점/포차",
  "vn-barbershop": "이발관/미용실",
  "vn-cafe": "카페",
  "vn-clinic": "약국/의원",
  "vn-club": "클럽",
  "vn-electronics": "전자제품",
  "vn-exchange": "환전소",
  "vn-golf": "골프",
  "vn-guide": "통역/가이드",
  "vn-hotel": "호텔",
  "vn-imitation": "명품스타일샵",
  "vn-karaoke": "가라오케/노래방",
  "vn-language": "언어학원",
  "vn-market": "시장",
  "vn-mart": "마트",
  "vn-massage": "마사지",
  "vn-motorbike": "바이크렌탈",
  "vn-realestate": "부동산",
  "vn-restaurant": "식당",
  "vn-sauna": "사우나",
  "vn-souvenir": "기념품샵",
  "vn-sports": "스포츠/피트니스",
  "vn-talkingbar": "토킹바",
  "vn-visarun": "비자런",
};

const SUBCATEGORY_ID_KO: Record<string, string> = {
  "korean": "한식",
  "chinese": "중식",
  "japanese": "일식",
  "vietnamese": "베트남식",
  "snack": "분식",
  "seafood": "씨푸드",
  "steak": "스테이크",
  "bbq": "고깃집/BBQ",
  "chicken": "치킨",
  "nightfood": "야식",
  "banchan": "반찬/김치",
  "cafe": "카페",
  "guide": "가이드",
  "interpreter": "통역",
  "tour": "투어",
  "realtor": "부동산중개",
  "nail": "네일",
  "hair": "헤어",
  "lash": "속눈썹",
  "massage": "마사지",
  "yoga": "요가",
  "pilates": "필라테스",
  "swim": "수영",
  "golf": "골프",
  "mart": "마트",
  "pharmacy": "약국",
  "hospital": "병원",
  "exchange": "환전",
  "vn-visarun-transport": "교통편 예약",
  "vn-visarun-service": "비자런 서비스",
  "vn-electronics-sim": "유심구입",
};

export default function PlaceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { user } = useAuth();
  const { isItemSaved, toggleItem: savedToggleItem } = useSavedItems();

  const [expandedAlerts, setExpandedAlerts] = useState<string[]>([]);
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [kakaoIdPopup, setKakaoIdPopup] = useState<{ title: string; kakaoId: string } | null>(null);
  const [showAffiliateEdit, setShowAffiliateEdit] = useState(false);
  const [bizSearchQuery, setBizSearchQuery] = useState("");

  // URL 형식 판별: 숫자 shortId(1234) 또는 business-{stringId} 또는 기타
  const isNumericShortId = /^\d+$/.test(id || '');
  const businessId = isNumericShortId ? null : (id?.startsWith("business-") ? id.replace("business-", "") : id ?? null);
  const isApiBusiness = !!businessId || isNumericShortId;

  // 숫자 shortId로 조회
  const { data: shortIdBusiness, isLoading: isShortIdLoading } = useQuery<any>({
    queryKey: ["/api/businesses/short", id],
    queryFn: () => fetch(`/api/businesses/short/${id}`).then(r => r.ok ? r.json() : Promise.reject(r)),
    enabled: isNumericShortId,
  });

  // 문자열 id로 조회 (기존 방식)
  const { data: stringIdBusiness, isLoading: isStringIdLoading } = useQuery<any>({
    queryKey: ["/api/businesses", businessId],
    enabled: !isNumericShortId && !!businessId,
  });

  const apiBusiness = isNumericShortId ? shortIdBusiness : stringIdBusiness;
  const isApiLoading = isNumericShortId ? isShortIdLoading : isStringIdLoading;

  const businessHours = apiBusiness?.businessHours
    ? (typeof apiBusiness.businessHours === "string" ? JSON.parse(apiBusiness.businessHours) : apiBusiness.businessHours)
    : undefined;
  const businessStatus = useBusinessStatus(businessHours);

  // shortId URL인 경우 실제 업소 id로 즐겨찾기 확인
  const actualBusinessId = isNumericShortId ? (apiBusiness?.id ?? id) : (businessId ?? id);
  const isFavorite = actualBusinessId ? isItemSaved(actualBusinessId, "place") : false;

  const heroImage = apiBusiness?.mainImage
    || (id ? PLACE_IMAGES_BY_ID[id] : undefined)
    || "";

  const subcategoryName = SUBCATEGORY_ID_KO[apiBusiness?.subcategoryId] || CATEGORY_TRANSLATIONS[apiBusiness?.categoryId] || "";

  const alerts: Alert[] = (() => {
    if (!apiBusiness?.alerts) return [];
    try {
      const al = typeof apiBusiness.alerts === "string" ? JSON.parse(apiBusiness.alerts) : apiBusiness.alerts;
      if (!Array.isArray(al)) return [];
      return al.filter((a: Alert) => a.isActive);
    } catch { return []; }
  })();

  const activeAlerts = [...alerts].sort((a, b) => {
    const order: Record<string, number> = { notice: 0, event: 1, discount: 2, coupon: 3 };
    return (order[a.type] ?? 4) - (order[b.type] ?? 4);
  });

  const services: string[] = (() => {
    if (!apiBusiness?.services) return [];
    try {
      const svc = typeof apiBusiness.services === "string" ? JSON.parse(apiBusiness.services) : apiBusiness.services;
      return Array.isArray(svc) ? svc.filter((s: any) => typeof s === "string" && s.trim()) : [];
    } catch { return []; }
  })();

  const menuItems: MenuItem[] = (() => {
    if (!apiBusiness?.menuItems) return [];
    try {
      const mi = typeof apiBusiness.menuItems === "string" ? JSON.parse(apiBusiness.menuItems) : apiBusiness.menuItems;
      if (!Array.isArray(mi) || mi.length === 0) return [];
      return mi.map((item: any) => ({ name: String(item?.name || ""), price: String(item?.price || "") })).filter((item: any) => item.name);
    } catch { return []; }
  })();

  const hoursStr = (() => {
    if (!businessHours) return "";
    const parts: string[] = [];
    if (businessHours.weekday) {
      const label = businessHours.weekday.trim().startsWith("매일") ? "" : "평일: ";
      parts.push(`${label}${businessHours.weekday}`);
    }
    if (businessHours.weekend) parts.push(`주말: ${businessHours.weekend}`);
    if (businessHours.breakTime) parts.push(`브레이크: ${businessHours.breakTime}`);
    if (businessHours.holiday) parts.push(`휴무: ${businessHours.holiday}`);
    if (parts.length === 0 && businessHours.text) parts.push(businessHours.text);
    // {mon:{open,close,isOpen}, tue:...} 형식 처리
    if (parts.length === 0) {
      const DAY_KEYS = ["mon","tue","wed","thu","fri","sat","sun"];
      const openDays = DAY_KEYS.filter(d => businessHours[d]?.isOpen);
      if (openDays.length > 0) {
        const firstDay = businessHours[openDays[0]];
        const allSame = openDays.every(d =>
          businessHours[d]?.open === firstDay.open && businessHours[d]?.close === firstDay.close
        );
        if (allSame && openDays.length === 7) {
          parts.push(`매일 ${firstDay.open}~${firstDay.close}`);
        } else {
          const DAY_LABEL: Record<string, string> = { mon:"월",tue:"화",wed:"수",thu:"목",fri:"금",sat:"토",sun:"일" };
          const weekdays = ["mon","tue","wed","thu","fri"];
          const weekends = ["sat","sun"];
          const wdOpen = weekdays.every(d => businessHours[d]?.isOpen && businessHours[d]?.open === businessHours["mon"]?.open && businessHours[d]?.close === businessHours["mon"]?.close);
          const weOpen = weekends.every(d => businessHours[d]?.isOpen && businessHours[d]?.open === businessHours["sat"]?.open && businessHours[d]?.close === businessHours["sat"]?.close);
          if (wdOpen && businessHours["mon"]?.isOpen) {
            parts.push(`평일 ${businessHours["mon"].open}~${businessHours["mon"].close}`);
          }
          if (weOpen && businessHours["sat"]?.isOpen) {
            const wdStr = businessHours["mon"]?.open === businessHours["sat"]?.open && businessHours["mon"]?.close === businessHours["sat"]?.close ? null : `주말 ${businessHours["sat"].open}~${businessHours["sat"].close}`;
            if (wdStr) parts.push(wdStr);
          }
          if (parts.length === 0) {
            openDays.forEach(d => parts.push(`${DAY_LABEL[d]} ${businessHours[d].open}~${businessHours[d].close}`));
          }
        }
      }
    }
    return parts.join(" | ");
  })();

  const trackInteraction = async (eventType: string) => {
    const trackId = actualBusinessId;
    if (!trackId) return;
    try { await apiRequest("POST", `/api/businesses/${trackId}/track`, { eventType }); } catch {}
  };

  const hasTrackedView = useRef(false);
  useEffect(() => {
    if (actualBusinessId && !hasTrackedView.current) {
      hasTrackedView.current = true;
      trackInteraction("detail_view");
    }
  }, [actualBusinessId]);

  const toggleFavorite = () => {
    if (!actualBusinessId || !apiBusiness) return;
    savedToggleItem(actualBusinessId, apiBusiness.name, "place", {
      category: apiBusiness.categoryId,
      image: heroImage,
      address: apiBusiness.address,
      mapUrl: apiBusiness.mapUrl,
      latitude: apiBusiness.latitude,
      longitude: apiBusiness.longitude,
    });
  };

  const toggleAlert = (alertId: string) => {
    setExpandedAlerts(prev =>
      prev.includes(alertId) ? prev.filter(x => x !== alertId) : [...prev, alertId]
    );
  };

  const openGoogleMaps = () => {
    trackInteraction("map_click");
    const mapUrl = apiBusiness?.mapUrl;
    if (mapUrl) {
      window.open(mapUrl, "_blank", "noopener,noreferrer");
    } else if (apiBusiness?.name) {
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(apiBusiness.name + " Da Nang")}`, "_blank");
    }
  };

  const shareBusinessPage = () => {
    const shortId = apiBusiness?.shortId;
    const shareUrl = shortId
      ? `https://xinchao.co.kr/places/${shortId}`
      : `https://xinchao.co.kr/places/${id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    toast({
      title: "🔗 링크가 복사되었습니다",
      description: "카카오톡, 블로그 등에 붙여넣기 하세요",
      duration: 3000,
    });
  };

  const copyAddress = () => {
    const addr = apiBusiness?.address;
    if (!addr) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(addr).catch(() => {});
    }
    toast({
      title: "📋 주소가 복사되었습니다",
      duration: 2000,
    });
  };

  const openGrabApp = () => {
    const addressToCopy = apiBusiness?.address || apiBusiness?.name || "";
    trackInteraction("grab_click");
    if (navigator.clipboard) {
      navigator.clipboard.writeText(addressToCopy).catch(() => {});
    } else {
      try {
        const el = document.createElement("textarea");
        el.value = addressToCopy;
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      } catch {}
    }
    toast({
      title: "📋 주소가 복사되었습니다",
      description: "Grab 앱에서 목적지 검색창에 붙여넣기 하세요",
      duration: 4000,
    });
    setTimeout(() => {
      if (apiBusiness?.latitude && apiBusiness?.longitude) {
        window.location.href = `grab://open?screenType=BOOKING&dropoffLatLng=${apiBusiness.latitude},${apiBusiness.longitude}&dropoffAddress=${encodeURIComponent(addressToCopy)}`;
      } else {
        window.location.href = `grab://open?screenType=BOOKING&dropoffAddress=${encodeURIComponent(addressToCopy)}`;
      }
    }, 300);
  };

  const getAlertTypeStyle = (type: string) => {
    switch (type) {
      case "notice": return { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-300", label: "공지" };
      case "event": return { bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-700 dark:text-purple-300", label: "이벤트" };
      case "discount": return { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-700 dark:text-red-300", label: "할인" };
      case "coupon": return { bg: "bg-green-100 dark:bg-green-900/30", text: "text-green-700 dark:text-green-300", label: "쿠폰" };
      default: return { bg: "bg-gray-100 dark:bg-gray-800", text: "text-gray-700 dark:text-gray-300", label: "알림" };
    }
  };

  const searchParams = new URLSearchParams(window.location.search);
  const fromParam = searchParams.get("from");
  const partnerParam = searchParams.get("partner") || undefined;
  const goBack = () => {
    if (fromParam === "currency") {
      setLocation("/currency");
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      setLocation("/places");
    }
  };

  const isRestaurant = apiBusiness?.categoryId === "restaurant" || apiBusiness?.categoryId === "vn-restaurant";
  const isCafe = ["cafe", "cafe-bakery", "cafe-dessert", "cafe-bingsu", "cafe-fruit", "vn-cafe", "vn-cafe-bakery", "vn-cafe-cake", "vn-cafe-local"].includes(apiBusiness?.categoryId || "");
  const isYoutuber = apiBusiness?.categoryId === "youtuber";
  const isNavercafe = apiBusiness?.categoryId === "navercafe";
  const isTourAgency = apiBusiness?.categoryId === "tour-agency";
  const isTransportBooking = apiBusiness?.subcategoryId === "vn-visarun-transport";
  const isAdmin = user?.role === "admin" || user?.role === "subadmin";
  const isYoutuberOwner = isYoutuber && (user?.id === apiBusiness?.userId || isAdmin);

  // 실제 업소 string ID (shortId URL인 경우 apiBusiness.id 사용)
  const resolvedBizId = apiBusiness?.id ?? (isNumericShortId ? null : businessId);

  const { data: affiliateBusinesses = [], refetch: refetchAffiliates } = useQuery<AffiliateBusiness[]>({
    queryKey: ["/api/businesses", resolvedBizId, "affiliates"],
    queryFn: () => fetch(`/api/businesses/${resolvedBizId}/affiliates`).then(r => r.json()),
    enabled: !!resolvedBizId && isYoutuber,
    staleTime: 0,
  });

  const { data: bizSearchResults = [] } = useQuery<any[]>({
    queryKey: ["/api/businesses", "search", bizSearchQuery],
    queryFn: () =>
      fetch(`/api/businesses/search?freeTextSearch=${encodeURIComponent(bizSearchQuery)}`).then(r => r.json()).then(d => d.businesses || d || []),
    enabled: showAffiliateEdit && bizSearchQuery.length >= 1,
    staleTime: 10000,
  });

  const updateAffiliates = useMutation({
    mutationFn: (ids: string[]) =>
      apiRequest("PATCH", `/api/businesses/${resolvedBizId}/affiliates`, { affiliateBusinessIds: ids }),
    onSuccess: () => {
      refetchAffiliates();
      qc.invalidateQueries({ queryKey: ["/api/businesses", resolvedBizId, "affiliates"] });
    },
  });

  const deliverykUrl = apiBusiness?.deliverykUrl;
  const mapUrl = apiBusiness?.mapUrl;
  const kakaoUrl = apiBusiness?.kakaoUrl;
  const kakaoChannelUrl = apiBusiness?.kakaoChannelUrl;
  const kakaoGroupUrl = apiBusiness?.kakaoGroupUrl;
  const zaloUrl = apiBusiness?.zaloUrl;
  const naverCafeUrl = apiBusiness?.naverCafeUrl;
  const youtubeUrl = apiBusiness?.youtubeUrl;
  const hasGrab = !!(apiBusiness?.latitude && apiBusiness?.longitude) || !!apiBusiness?.address;

  if (isApiBusiness && isApiLoading) {
    return (
      <div className="min-h-screen bg-[#E8E8E8] dark:bg-[#1A1A1A] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-2" style={{ borderColor: primaryColor, borderTopColor: "transparent" }} />
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (!apiBusiness) {
    return (
      <div className="min-h-screen bg-[#E8E8E8] dark:bg-[#1A1A1A] flex items-center justify-center">
        <p className="text-[#666666] dark:text-[#BBBBBB]">업소 정보를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E8E8E8] dark:bg-[#1A1A1A]">
      <div className="max-w-4xl mx-auto">
        <div className="relative w-full" style={{ aspectRatio: "3 / 1.95" }}>
          {isYoutuber && !apiBusiness?.mainImage ? (
            <div className="w-full h-full bg-[#F5F5F5] dark:bg-[#2A2A2A] flex items-center justify-center">
              <svg viewBox="0 0 68 48" className="w-1/3 max-w-[160px]" fill="none">
                <rect width="68" height="48" rx="14" fill="#FF0000"/>
                <path d="M45 24L27 14V34L45 24Z" fill="white"/>
              </svg>
            </div>
          ) : isTransportBooking ? (
            <div className="w-full h-full bg-white flex items-center justify-center p-8">
              <img
                src={heroImage}
                alt={apiBusiness.name}
                className="max-w-full max-h-full object-contain"
                onError={(e) => { (e.target as HTMLImageElement).src = ""; }}
              />
            </div>
          ) : (
            <img
              src={heroImage}
              alt={apiBusiness.name}
              className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = ""; }}
            />
          )}
          {!isTransportBooking && <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />}

          {businessStatus.status === "break" && (
            <div className="absolute inset-0 bg-amber-900/40 flex items-center justify-center z-[5]">
              <div className="bg-amber-800/80 border border-amber-500/40 px-5 py-4 rounded-xl text-center max-w-[85%]">
                <Coffee className="w-7 h-7 text-amber-300 mx-auto mb-2" />
                <p className="text-amber-100 text-base font-medium leading-relaxed whitespace-pre-line">
                  {businessStatus.message}
                </p>
              </div>
            </div>
          )}

          {businessStatus.status !== "open" && businessStatus.status !== "break" && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-[5]">
              <div className="bg-black/70 px-5 py-4 rounded-xl text-center max-w-[85%]">
                <Clock className="w-7 h-7 text-white mx-auto mb-2" />
                <p className="text-white text-base font-medium leading-relaxed whitespace-pre-line">
                  {businessStatus.message}
                </p>
              </div>
            </div>
          )}

          <button
            onClick={goBack}
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center z-10"
            data-testid="button-back"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>

          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            <button
              onClick={shareBusinessPage}
              className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center"
              data-testid="button-share"
            >
              <Share2 className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={toggleFavorite}
              className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center"
              data-testid="button-favorite"
            >
              <Heart className={`w-6 h-6 ${isFavorite ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`} />
            </button>
          </div>
        </div>

        {/* 광고 히어로 배너 */}
        <div className="mx-3 mb-2 rounded-2xl overflow-hidden shadow-md" style={{ background: `linear-gradient(135deg, ${primaryColor}ee 0%, ${primaryColor}cc 100%)` }}>
          <div className="flex items-center justify-between px-4 py-2.5">
            <div className="flex flex-col gap-0.5">
              <span className="text-white text-[11px] font-medium opacity-90">다낭여행 필수 앱</span>
              <span className="text-white text-[22px] font-black leading-tight tracking-tight">씬짜오 다낭</span>
              <span className="text-white text-[12px] font-medium opacity-90">다낭여행 이거하나면 끝</span>
            </div>
            <img
              src="/ad-mascot.png"
              alt="씬짜오 다낭 마스코트"
              className="h-[90px] w-auto object-contain drop-shadow-lg"
            />
          </div>
        </div>

        <div className="relative mx-3 bg-white dark:bg-[#2A2C2E] rounded-3xl shadow-2xl pb-6 z-10">
          <div className="p-5 space-y-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{apiBusiness.name}</h2>
                {isYoutuber && apiBusiness.phone && (
                  <div className="flex items-center gap-1 bg-black/70 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0">
                    <Users className="w-3 h-3" />
                    {apiBusiness.phone.replace('구독자 ', '')}
                  </div>
                )}
              </div>
              <p className="text-xs text-[#999999] dark:text-[#888888] mt-0.5">{subcategoryName}</p>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-3 leading-relaxed whitespace-pre-line">{convertKakaoEmoticons(apiBusiness.description)}</p>
            </div>

            {activeAlerts.length > 0 && (
              <div>
                <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                  업소알림
                </h3>
                <div className="space-y-3">
                  {activeAlerts.map((alert) => {
                    const style = getAlertTypeStyle(alert.type);
                    const isExpanded = expandedAlerts.includes(alert.id);
                    const canExpand = !!(alert.message && alert.message.length > 30) || !!(alert.details || alert.linkUrl) || !!((alert.type === "discount" || alert.type === "coupon") && alert.discountRate);
                    return (
                      <div key={alert.id} className={`${style.bg} rounded-xl overflow-hidden`}>
                        <button
                          onClick={() => canExpand && toggleAlert(alert.id)}
                          className={`w-full p-3 text-left ${canExpand ? "cursor-pointer" : "cursor-default"}`}
                        >
                          <div className="flex items-start gap-2">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full ${style.text} font-medium border border-current shrink-0`}>
                              {style.label}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className={`text-sm font-medium ${style.text}`}>{alert.title}</p>
                                {canExpand && (isExpanded ? <ChevronUp className={`w-4 h-4 ${style.text} shrink-0`} /> : <ChevronDown className={`w-4 h-4 ${style.text} shrink-0`} />)}
                              </div>
                              {alert.message && (
                                <p className={`text-xs ${style.text} opacity-80 mt-1 ${!isExpanded ? "line-clamp-1" : "whitespace-pre-line"}`}>{alert.message}</p>
                              )}
                            </div>
                          </div>
                        </button>
                        {isExpanded && (alert.details || alert.linkUrl) && (
                          <div className="px-3 pb-3 pt-0">
                            <div className="border-t border-current/10 pt-3">
                              {alert.details && <p className={`text-xs ${style.text} opacity-70 leading-relaxed whitespace-pre-line`}>{alert.details}</p>}
                              {alert.linkUrl && alert.linkLabel && (
                                <button onClick={() => window.open(alert.linkUrl!, "_blank")} className={`text-xs ${style.text} underline mt-3 font-medium`}>
                                  {alert.linkLabel}
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {isNavercafe && services.length > 0 && (
              <div>
                <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                  <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                  카페 정보
                </h3>
                <div className="flex flex-wrap gap-2">
                  {services.map((service, idx) => (
                    <span key={idx} className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E0E0E0] dark:border-[#444444] text-[#666666] dark:text-[#BBBBBB] bg-[#F8F9FA] dark:bg-[#333333]">
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {isYoutuber ? (
              <>
                {services.length > 0 && (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      유튜브 주제
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {services.map((service, idx) => (
                        <span key={idx} className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E0E0E0] dark:border-[#444444] text-[#666666] dark:text-[#BBBBBB] bg-[#F8F9FA] dark:bg-[#333333]">
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div>
                  <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                    소통채널
                  </h3>
                  <div className="space-y-1">
                    {/* 카카오톡 단체 오픈채팅방 */}
                    {kakaoUrl && (
                      <div className="flex items-center gap-3 py-2">
                        <div className="w-5 h-5 shrink-0 rounded-full bg-[#FEE500] flex items-center justify-center">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
                        </div>
                        <a href={kakaoUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium underline" style={{ color: primaryColor }}>
                          다낭이쁜이 카카오톡 오픈채팅방
                        </a>
                      </div>
                    )}
                    {/* 네이버 카페 */}
                    {naverCafeUrl && (
                      <div className="flex items-center gap-3 py-2">
                        <div className="w-5 h-5 shrink-0 rounded-full bg-[#03C75A] flex items-center justify-center">
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="white"><path d="M16.273 12.845L7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727z"/></svg>
                        </div>
                        <a href={naverCafeUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium underline" style={{ color: primaryColor }}>
                          굿모닝 다낭 네이버카페
                        </a>
                      </div>
                    )}
                    {/* 카카오톡 채널 (pf.kakao.com) */}
                    {kakaoChannelUrl && (
                      <div className="flex items-center gap-3 py-2">
                        <div className="w-5 h-5 shrink-0 rounded-full bg-[#FEE500] flex items-center justify-center">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
                        </div>
                        <a href={kakaoChannelUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium underline" style={{ color: primaryColor }}>
                          썬스파 한시장 본점 예약
                        </a>
                      </div>
                    )}
                    {/* 카카오플러스 채널 예약 (kakaoplus:// 또는 pf.kakao.com) */}
                    {kakaoGroupUrl && (
                      <div className="flex items-center gap-3 py-2">
                        <div className="w-5 h-5 shrink-0 rounded-full bg-[#FEE500] flex items-center justify-center">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
                        </div>
                        <button onClick={() => setKakaoIdPopup({ title: '썬스파&네일 안트엉점 예약', kakaoId: 'SUNSPA' })} className="text-sm font-medium underline text-left" style={{ color: primaryColor }}>
                          썬스파&amp;네일 안트엉점 예약(SUNSPA)
                        </button>
                      </div>
                    )}
                    {/* 다모아 마켓 픽업예약 */}
                    {(() => {
                      const damoaKakao = affiliateBusinesses.find(b => b.id === 'kor-souvenir-damoa-market')?.kakaoGroupUrl;
                      if (!damoaKakao) return null;
                      return (
                        <div className="flex items-center gap-3 py-2">
                          <div className="w-5 h-5 shrink-0 rounded-full bg-[#FEE500] flex items-center justify-center">
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
                          </div>
                          <button onClick={() => setKakaoIdPopup({ title: '다모아마켓 픽업예약', kakaoId: 'damoamarket1' })} className="text-sm font-medium underline text-left" style={{ color: primaryColor }}>
                            다모아마켓 픽업예약(damoamarket1)
                          </button>
                        </div>
                      );
                    })()}
                    {/* 이메일/문의 (zaloUrl에 mailto: 저장된 경우) */}
                    {zaloUrl && zaloUrl.startsWith('mailto:') && (
                      <div className="flex items-center gap-3 py-2">
                        <div className="w-5 h-5 shrink-0 rounded-full bg-[#4B5563] flex items-center justify-center">
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="white"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
                        </div>
                        <a href={zaloUrl} className="text-sm font-medium underline" style={{ color: primaryColor }}>
                          다낭 단체여행 가이드 문의
                        </a>
                      </div>
                    )}
                    {/* Zalo 링크 (mailto가 아닌 경우) */}
                    {zaloUrl && !zaloUrl.startsWith('mailto:') && (
                      <div className="flex items-center gap-3 py-2">
                        <div className="w-5 h-5 shrink-0 rounded-full bg-[#0068FF] flex items-center justify-center">
                          <span className="text-white text-[8px] font-bold">Z</span>
                        </div>
                        <a href={zaloUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium underline" style={{ color: primaryColor }}>
                          Zalo
                        </a>
                      </div>
                    )}
                    {!kakaoUrl && !kakaoGroupUrl && !kakaoChannelUrl && !naverCafeUrl && !zaloUrl && (
                      <p className="text-sm text-[#999999]">링크 정보 준비 중</p>
                    )}
                  </div>
                </div>

                {/* 운영업소 섹션 - YouTuber별 직영 업소 이미지 버튼 */}
                {(() => {
                  const opsBizList = apiBusiness?.id ? YOUTUBER_OPS_MAP[apiBusiness.id] : undefined;
                  if (!opsBizList || opsBizList.length === 0) return null;
                  return (
                    <div>
                      <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                        {apiBusiness.name} 운영업소
                      </h3>
                      <div className="grid grid-cols-2 gap-1.5 -mx-1">
                        {opsBizList.map(biz => (
                          <button
                            key={biz.id}
                            onClick={() => setLocation(`/places/${biz.shortId}`)}
                            className="rounded-xl overflow-hidden border border-[#E0E0E0] dark:border-[#444444] flex flex-col text-left active:scale-95 transition-transform"
                          >
                            <div className="w-full aspect-video overflow-hidden">
                              <img src={biz.image} alt={biz.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="px-2 py-1">
                              <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] leading-tight line-clamp-2">{biz.name}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* 제휴업체 섹션 - 파트너 URL 표시 */}
                {(() => {
                  const partner = (partnerAffiliatesData.partners as any[]).find(p => p.name === apiBusiness?.name);
                  const partnerPath = partner ? `/places?partner=${partner.id}` : null;
                  return (
                    <div>
                      <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                        제휴할인/혜택 업체
                      </h3>
                      {partnerPath ? (
                        <button
                          onClick={() => setLocation(partnerPath)}
                          className="flex items-center gap-2 text-sm text-left underline"
                          style={{ color: primaryColor }}
                        >
                          <img src="/youtuber-images/powering.jpg" alt="파워링" className="w-6 h-6 rounded-full object-cover shrink-0" />
                          다낭이쁜이 파워링 제휴할인업체 보기
                        </button>
                      ) : (
                        <p className="text-sm text-[#999999]">제휴업체 정보 준비 중</p>
                      )}
                    </div>
                  );
                })()}
              </>
            ) : (
              <>
                {services.length > 0 && (
                <div>
                  <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                    서비스
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {services.map((service, idx) => (
                      <span key={idx} className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E0E0E0] dark:border-[#444444] text-[#666666] dark:text-[#BBBBBB] bg-[#F8F9FA] dark:bg-[#333333]">
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
                )}

                {!isTourAgency && !isTransportBooking && menuItems.length > 0 && (
                <div>
                  <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                    {apiBusiness.menuTitle || "메뉴 가격표"}
                  </h3>
                  <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl overflow-hidden">
                    {menuItems.map((item, idx) => (
                      <div key={idx} className={`flex justify-between items-center px-4 py-3 ${idx !== menuItems.length - 1 ? "border-b border-[#E8E8E8] dark:border-[#333333]" : ""}`}>
                        <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</span>
                        <span className="text-sm font-medium" style={{ color: primaryColor }}>{item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
                )}

                <div>
                  <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                    {(isTourAgency || isTransportBooking) ? "홈페이지" : "위치 및 연락처"}
                  </h3>
                  <div className="space-y-1">
                    {!isTourAgency && !isTransportBooking && apiBusiness.address && (
                      <button
                        onClick={copyAddress}
                        className="flex items-center gap-3 py-2 w-full text-left group"
                        data-testid="button-copy-address"
                        title="클릭하면 주소가 복사됩니다"
                      >
                        <MapPin className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                        <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] leading-relaxed flex-1">{apiBusiness.address}</span>
                        <Copy className="w-3.5 h-3.5 shrink-0 text-[#BBBBBB] opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    )}
                    {hoursStr && (
                      <div className="flex items-center gap-3 py-2">
                        <Clock className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                        <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{hoursStr}</span>
                      </div>
                    )}
                    {apiBusiness.phone && (
                      <div className="flex items-center gap-3 py-2">
                        <Phone className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                        <a href={`tel:${apiBusiness.phone}`} className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{apiBusiness.phone}</a>
                      </div>
                    )}
                    {kakaoUrl && !kakaoUrl.startsWith('http') && (
                      <div className="flex items-center gap-3 py-2">
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" style={{ color: primaryColor }}><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
                        <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">카카오톡 ID: {kakaoUrl}</span>
                      </div>
                    )}
                    {apiBusiness.website && (
                      <div className="flex items-center gap-3 py-2">
                        <Globe className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                        <a href={apiBusiness.website} target="_blank" rel="noopener noreferrer" className="text-sm underline" style={{ color: primaryColor }}>
                          {apiBusiness.website}
                        </a>
                      </div>
                    )}
                    {kakaoChannelUrl && (
                      <div className="flex items-center gap-3 py-2">
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
                        <a href={kakaoChannelUrl} target="_blank" rel="noopener noreferrer" className="text-sm" style={{ color: primaryColor }}>
                          카카오톡 채널
                        </a>
                      </div>
                    )}
                    {kakaoGroupUrl && (
                      <div className="flex items-center gap-3 py-2">
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
                        <a href={kakaoGroupUrl} target="_blank" rel="noopener noreferrer" className="text-sm" style={{ color: primaryColor }}>
                          카카오톡 단톡방
                        </a>
                      </div>
                    )}
                    {zaloUrl && (
                      <div className="flex items-center gap-3 py-2">
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="12" fill="#0068FF"/><text x="4" y="17" fontSize="10" fill="white" fontWeight="bold">Zalo</text></svg>
                        <a href={zaloUrl} target="_blank" rel="noopener noreferrer" className="text-sm" style={{ color: primaryColor }}>
                          Zalo
                        </a>
                      </div>
                    )}
                    {naverCafeUrl && (
                      <div className="flex items-center gap-3 py-2">
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="4" fill="#03C75A"/><text x="4" y="17" fontSize="9" fill="white" fontWeight="bold">N</text></svg>
                        <a href={naverCafeUrl} target="_blank" rel="noopener noreferrer" className="text-sm" style={{ color: primaryColor }}>
                          네이버 카페
                        </a>
                      </div>
                    )}
                    {youtubeUrl && (
                      <div className="flex items-center gap-3 py-2">
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#FF0000"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8zM9.75 15.5v-7l6.5 3.5-6.5 3.5z"/></svg>
                        <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-sm" style={{ color: primaryColor }}>
                          유튜브 채널
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            <div className="pt-4 border-t border-[#E8E8E8] dark:border-[#333] flex gap-1">
              {isTourAgency ? (
                <button
                  onClick={() => { const dest = mapUrl || apiBusiness.website; if (dest) window.open(dest, "_blank", "noopener,noreferrer"); }}
                  className={`flex-1 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 text-white ${(mapUrl || apiBusiness.website) ? '' : 'opacity-50 cursor-not-allowed'}`}
                  style={{ backgroundColor: primaryColor }}
                  disabled={!(mapUrl || apiBusiness.website)}
                  data-testid="button-tour-website"
                >
                  <Globe className="w-4 h-4 text-white" />
                  여행사로 이동
                </button>
              ) : isTransportBooking ? (
                <button
                  onClick={() => { if (apiBusiness.website) window.open(apiBusiness.website, "_blank", "noopener,noreferrer"); }}
                  className={`flex-1 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 text-white ${apiBusiness.website ? '' : 'opacity-50 cursor-not-allowed'}`}
                  style={{ backgroundColor: primaryColor }}
                  disabled={!apiBusiness.website}
                  data-testid="button-transport-website"
                >
                  <Globe className="w-4 h-4 text-white" />
                  홈페이지로 이동
                </button>
              ) : isNavercafe ? (
                <a
                  href={apiBusiness.website || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex-1 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 no-underline text-white ${!apiBusiness.website ? 'opacity-50 pointer-events-none' : ''}`}
                  style={{ backgroundColor: '#03C75A' }}
                  data-testid="button-navercafe-visit"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="white">
                    <path d="M16.273 12.845L7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727z"/>
                  </svg>
                  카페 방문하기
                </a>
              ) : isYoutuber ? (
                <>
                  <a
                    href={(youtubeUrl || apiBusiness.website) ? (youtubeUrl || apiBusiness.website) : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 py-3.5 rounded-2xl flex flex-row items-center justify-center gap-1.5 no-underline text-white min-w-0 ${!(youtubeUrl || apiBusiness.website) ? 'opacity-50 pointer-events-none' : ''}`}
                    style={{ backgroundColor: '#FF0000' }}
                    data-testid="button-youtube-channel"
                    onClick={() => trackInteraction("youtube_click")}
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="white"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                    <span className="text-xs font-bold whitespace-nowrap">유튜브 채널</span>
                  </a>
                  <button
                    className="flex-1 py-3.5 rounded-2xl flex flex-row items-center justify-center gap-1.5 text-white min-w-0"
                    style={{ backgroundColor: "#1a237e" }}
                    data-testid="button-affiliate-reservation"
                    onClick={() => { if (!user) { setLocation("/login"); return; } setIsReservationModalOpen(true); }}
                  >
                    <CalendarPlus className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-medium whitespace-nowrap">운영업소예약</span>
                  </button>
                  <a
                    href={(kakaoUrl && kakaoUrl.startsWith('http')) ? kakaoUrl : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex-1 py-3.5 rounded-2xl flex flex-row items-center justify-center gap-1.5 no-underline min-w-0 ${(kakaoUrl && kakaoUrl.startsWith('http')) ? '' : 'opacity-50 pointer-events-none'}`}
                    style={{ backgroundColor: '#FEE500', color: '#3A1D1D' }}
                    data-testid="button-kakao-openchat"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z"/></svg>
                    <span className="text-xs font-medium whitespace-nowrap">오픈채팅방</span>
                  </a>
                </>
              ) : partnerParam ? (
                <button
                  className="flex-1 py-3.5 rounded-2xl flex flex-row items-center justify-center gap-1.5 text-white min-w-0"
                  style={{ backgroundColor: "#1a237e" }}
                  data-testid="button-partner-reservation"
                  onClick={() => { if (!user) { setLocation("/login"); return; } setIsReservationModalOpen(true); }}
                >
                  <CalendarPlus className="w-4 h-4 shrink-0" />
                  <span className="text-[11px] font-medium whitespace-nowrap">예약문의</span>
                </button>
              ) : (isRestaurant || isCafe) ? (
                <button
                  onClick={() => { if (deliverykUrl) window.open(deliverykUrl, "_blank", "noopener,noreferrer"); }}
                  className={`flex-1 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 text-white ${deliverykUrl ? "" : "opacity-50 cursor-not-allowed"}`}
                  style={{ backgroundColor: "#1a237e" }}
                  disabled={!deliverykUrl}
                  data-testid="button-deliveryk"
                >
                  <FaMotorcycle size={16} color="white" />
                  <span className="text-white">배달K</span>
                </button>
              ) : (
                (kakaoUrl && kakaoUrl.startsWith('http')) ? (
                  <a
                    href={kakaoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3.5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 no-underline"
                    style={{ backgroundColor: "#FEE500", color: "#3A1D1D" }}
                    onClick={() => trackInteraction("kakao_click")}
                    data-testid="button-kakao"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
                    카카오톡
                  </a>
                ) : (
                  (apiBusiness as any)?.hasBusinessOwner ? (
                    <button
                      className="flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 text-white"
                      style={{ backgroundColor: "#1a237e" }}
                      data-testid="button-reservation"
                      onClick={() => { if (!user) { setLocation("/login"); return; } setIsReservationModalOpen(true); }}
                    >
                      <CalendarPlus className="w-4 h-4" />
                      예약문의
                    </button>
                  ) : (
                    <button
                      className="flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 text-white opacity-50 cursor-not-allowed"
                      style={{ backgroundColor: "#1a237e" }}
                      disabled
                      data-testid="button-reservation"
                    >
                      <CalendarPlus className="w-4 h-4" />
                      예약문의
                    </button>
                  )
                )
              )}

              {!isYoutuber && !isNavercafe && !isTourAgency && !isTransportBooking && (
                <>
                  <button
                    onClick={mapUrl ? openGoogleMaps : undefined}
                    className={`flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 ${
                      mapUrl
                        ? "bg-[#60AFFF] text-white"
                        : "bg-[#E5E5E5] dark:bg-[#333] text-[#999999] border-transparent cursor-not-allowed"
                    }`}
                    disabled={!mapUrl}
                    data-testid="button-detail-map"
                  >
                    <MapPin className="w-4 h-4" />
                    위치보기
                  </button>
                  <button
                    onClick={hasGrab ? openGrabApp : undefined}
                    className={`flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 ${
                      hasGrab ? "bg-[#00B14F] text-white" : "bg-[#E5E5E5] dark:bg-[#333] text-[#999999] cursor-not-allowed"
                    }`}
                    disabled={!hasGrab}
                    data-testid="button-grab"
                  >
                    <Car className="w-4 h-4" />
                    Grab
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="h-24 bg-[#E8E8E8] dark:bg-[#1A1A1A]" />
      </div>

      <BottomTabNav />

      {alertModalOpen && selectedAlert && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setAlertModalOpen(false)}>
          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-md p-6 relative" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setAlertModalOpen(false)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-white/10 flex items-center justify-center">
              <span className="text-[#666666] dark:text-[#BBBBBB] text-lg leading-none">×</span>
            </button>
            <h3 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">{selectedAlert.title}</h3>
            <p className="text-[#666666] dark:text-[#BBBBBB] leading-relaxed whitespace-pre-wrap">{selectedAlert.message}</p>
          </div>
        </div>
      )}

      {/* 카카오톡 ID 친구추가 안내 팝업 */}
      {kakaoIdPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setKakaoIdPopup(null)}>
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white dark:bg-[#1A1A1A] rounded-2xl p-6 w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full bg-[#FEE500] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
              </div>
              <div>
                <p className="text-xs text-[#999] dark:text-[#888]">카카오톡 1:1 채팅</p>
                <p className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] leading-tight">{kakaoIdPopup.title}</p>
              </div>
            </div>
            <div className="bg-[#FFFDE7] dark:bg-[#2A2400] rounded-xl p-4 mb-5">
              <p className="text-xs font-bold text-[#7B6200] dark:text-[#FFEA00] mb-3">카카오톡 친구추가 방법</p>
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#FEE500] text-[#3A1D1D] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                  <p className="text-sm text-[#333] dark:text-[#CCC]">카카오톡 앱 실행</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#FEE500] text-[#3A1D1D] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                  <p className="text-sm text-[#333] dark:text-[#CCC]">우측 상단 <span className="font-bold">친구추가(👤+)</span> 아이콘 탭</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#FEE500] text-[#3A1D1D] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
                  <p className="text-sm text-[#333] dark:text-[#CCC]"><span className="font-bold">카카오톡 ID</span> 탭 선택</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#FEE500] text-[#3A1D1D] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">4</span>
                  <div>
                    <p className="text-sm text-[#333] dark:text-[#CCC] mb-1">아래 ID 입력 후 검색 → <span className="font-bold">친구추가</span></p>
                    <div className="flex items-center gap-2 bg-white dark:bg-[#111] border border-[#E0E0E0] dark:border-[#333] rounded-lg px-3 py-2">
                      <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex-1 select-all">{kakaoIdPopup.kakaoId}</span>
                      <button
                        onClick={() => { navigator.clipboard?.writeText(kakaoIdPopup.kakaoId); }}
                        className="text-[10px] font-medium text-[#666] dark:text-[#999] bg-[#F0F0F0] dark:bg-[#222] rounded px-1.5 py-0.5 shrink-0"
                      >복사</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setKakaoIdPopup(null)}
              className="w-full py-3 rounded-xl bg-[#FEE500] text-[#3A1D1D] font-bold text-sm"
            >
              확인
            </button>
          </div>
        </div>
      )}

      {apiBusiness && (
        <ReservationModal
          isOpen={isReservationModalOpen}
          onClose={() => setIsReservationModalOpen(false)}
          businessId={apiBusiness.id}
          businessOwnerId={apiBusiness.userId || ""}
          businessName={apiBusiness.name}
          affiliateBusinesses={isYoutuber ? (() => {
            const RESERVABLE_IDS = ["kor-massage-sun-anthong", "kor-massage-sunspa-hanmarket", "kor-souvenir-damoa-market"];
            const reservable = affiliateBusinesses.filter(b => RESERVABLE_IDS.includes(b.id));
            return reservable.length > 0 ? reservable : (affiliateBusinesses.length > 0 ? affiliateBusinesses : undefined);
          })() : undefined}
          partnerId={partnerParam}
          subtitle={isYoutuber ? "다낭이쁜이 운영업소" : apiBusiness.name}
        />
      )}

      {/* 제휴업체 관리 다이얼로그 */}
      {showAffiliateEdit && (
        <>
          <div className="fixed inset-0 z-[100] bg-black/50" onClick={() => setShowAffiliateEdit(false)} />
          <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[101] max-w-md mx-auto bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-xl max-h-[80vh] overflow-y-auto scrollbar-hide">
            <div className="sticky top-0 bg-[#1a237e] text-white p-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                제휴업체 관리
              </h2>
              <button onClick={() => setShowAffiliateEdit(false)} className="p-1 hover:bg-white/20 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" />
                <input
                  type="text"
                  value={bizSearchQuery}
                  onChange={(e) => setBizSearchQuery(e.target.value)}
                  placeholder="업체명으로 검색..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#1A1A1A] text-sm text-[#1A1A1A] dark:text-[#ECEDEE] outline-none"
                />
              </div>

              {bizSearchResults.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#999999] mb-2">검색 결과</p>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {bizSearchResults.filter((b: any) => !affiliateBusinesses.some(a => a.id === b.id)).map((biz: any) => (
                      <button
                        key={biz.id}
                        onClick={() => {
                          const newIds = [...affiliateBusinesses.map(b => b.id), biz.id];
                          updateAffiliates.mutate(newIds);
                          setBizSearchQuery("");
                        }}
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#1A1A1A] hover:bg-[#F0F0F0] dark:hover:bg-[#333] text-left"
                      >
                        <Building2 className="w-4 h-4 text-[#999999] shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] truncate">{biz.name}</p>
                          <p className="text-xs text-[#999999]">{CATEGORY_TRANSLATIONS[biz.categoryId] || biz.categoryId}</p>
                        </div>
                        <span className="text-xs text-green-600 font-semibold shrink-0">+ 추가</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-[#999999] mb-2">등록된 제휴업체 ({affiliateBusinesses.length})</p>
                {affiliateBusinesses.length > 0 ? (
                  <div className="space-y-1.5">
                    {affiliateBusinesses.map((biz) => (
                      <div key={biz.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#1A1A1A] border border-[#E8E8E8] dark:border-[#333]">
                        <Building2 className="w-4 h-4 text-[#999999] shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] truncate">{biz.name}</p>
                          <p className="text-xs text-[#999999]">{CATEGORY_TRANSLATIONS[biz.categoryId || ""] || biz.categoryId}</p>
                        </div>
                        <button
                          onClick={() => {
                            const newIds = affiliateBusinesses.filter(b => b.id !== biz.id).map(b => b.id);
                            updateAffiliates.mutate(newIds);
                          }}
                          className="text-xs text-red-500 font-semibold shrink-0 hover:text-red-700 px-2"
                        >
                          삭제
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#999999] text-center py-4">등록된 제휴업체가 없습니다</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
