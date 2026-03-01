import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Heart, MapPin, Clock, Phone, Globe, MessageSquare, Tag, Bell, DollarSign, CalendarPlus, X, ChevronDown, ChevronUp, Navigation } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import { useSavedItems } from "@/hooks/use-saved-items";
import { useAuth } from "@/hooks/use-auth";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useBusinessStatus } from "@/hooks/use-business-status";
import { ReservationModal } from "@/components/reservation-modal";
import { Button } from "@/components/ui/button";

interface MenuItem {
  name: string;
  price: string;
}

interface Alert {
  id: string;
  type: string;
  title: string;
  message: string;
  isActive: boolean;
}

interface BusinessHours {
  weekday: string;
  weekend: string;
  holiday: string;
  breakTime: string;
  emergencyClosure?: string;
}

interface BusinessData {
  id: string;
  userId: string;
  name: string;
  categoryId: string;
  subcategoryId: string | null;
  description: string;
  mainImage: string | null;
  galleryImages: string[];
  services: string[];
  menuTitle: string;
  menuItems: MenuItem[];
  phone: string | null;
  kakaoUrl: string | null;
  website: string | null;
  address: string;
  mapUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  businessHours: BusinessHours;
  alerts: Alert[];
  status: string;
  isActive: boolean;
  isPremium: boolean;
  isPaid: boolean;
  viewCount: number;
}

type ItemType = "spot" | "restaurant" | "hotel" | "exchange" | "card" | "atm" | "business";

interface SavedItem {
  id: string;
  name: string;
  type: ItemType;
  category?: string;
  image?: string;
  mapUrl?: string;
}

const CATEGORY_TRANSLATIONS: Record<string, string> = {
  // Level 1 categories
  "massage": "마사지",
  "restaurant": "식당",
  "barbershop": "이발관",
  "cafe": "카페",
  "sauna": "사우나",
  "mart": "마트",
  "realestate": "부동산",
  "hotel": "호텔",
  "golf": "골프",
  "entertainment": "엔터테인먼트",
  "motorbike": "바이크렌탈",
  "exchange": "환전소",
  "bar": "바",
  "karaoke": "노래방",
  "rentcar": "렌터카",
  "poolvilla": "풀빌라",
  "souvenir": "기념품",
  "talkingbar": "토킹바",
  // Level 2 subcategories
  "bar-cocktail": "칵테일바",
  "bar-korean-pocha": "한국식포차",
  "bar-rooftop": "루프탑바",
  "barbershop-korean": "한국식 이발관",
  "barbershop-local": "로컬 이발관",
  "cafe-bakery": "베이커리 카페",
  "cafe-bingsu": "빙수카페",
  "cafe-brunch": "브런치카페",
  "cafe-dessert": "디저트카페",
  "cafe-fruit": "과일디저트",
  "cafe-local": "로컬카페",
  "cafe-rooftop": "루프탑카페",
  "exchange-dragon-bridge": "용다리 인근",
  "exchange-hanmarket": "한시장 인근",
  "golf-course": "골프장",
  "golf-screen": "스크린골프",
  "hotel-korean-run": "한국인운영 호텔",
  "karaoke-karaoke": "가라오케",
  "karaoke-korean-noraebang": "한국식 노래방",
  "mart-korean-conv": "한국편의점",
  "mart-large": "대형마트",
  "massage-face": "페이스관리 전문샵",
  "massage-men": "남성 전문샵",
  "massage-nail": "네일/풋마사지샵",
  "massage-premium": "프리미엄 마사지샵",
  "massage-value": "가성비 마사지샵",
  "motorbike-korean-run": "한국인운영 렌탈샵",
  "poolvilla-group": "단체 풀빌라",
  "poolvilla-private": "프라이빗 풀빌라",
  "realestate-korean": "한국인 부동산",
  "rentcar-korean-driver": "한국어가능기사",
  "rentcar-vietnamese-driver": "베트남어기사",
  "restaurant-buffet": "뷔페",
  "restaurant-chinese": "중식",
  "restaurant-japanese": "일식",
  "restaurant-korean": "한식당",
  "restaurant-seafood": "씨푸드",
  "restaurant-snack": "분식",
  "restaurant-western": "양식",
  "sauna-japanese": "일본식 사우나",
  "sauna-jjimjilbang": "찜질방",
  "sauna-korean-scrub": "한국식 때밀이",
  "souvenir-clothing": "의류",
  "souvenir-coffee-tea": "커피/차",
  "souvenir-craft": "공예품",
  "souvenir-etc": "기타",
  "souvenir-korean": "한국인 기념품샵",
  "talkingbar-korean-run": "한국인운영 토킹바",
  "talkingbar-lounge": "라운지",
  // Vietnamese subcategories
  "vn-massage-value": "가성비 마사지샵",
  "vn-massage-premium": "프리미엄 마사지샵",
  "vn-massage-men": "남성 전문샵",
  "vn-massage-face": "페이스관리 전문샵",
  "vn-massage-nail": "네일/풋마사지샵",
  "vn-restaurant-korean": "한식당",
  "vn-restaurant-japanese": "일식",
  "vn-restaurant-chinese": "중식",
  "vn-restaurant-western": "양식",
  "vn-restaurant-seafood": "씨푸드",
  "vn-restaurant-buffet": "뷔페",
  "vn-cafe-bakery": "베이커리 카페",
  "vn-cafe-bingsu": "빙수카페",
  "vn-cafe-brunch": "브런치카페",
  "vn-cafe-dessert": "디저트카페",
  "vn-cafe-fruit": "과일디저트",
  "vn-cafe-local": "로컬카페",
  "vn-cafe-rooftop": "루프탑카페",
  "vn-barbershop-korean": "한국식 이발관",
  "vn-barbershop-local": "로컬 이발관",
  "vn-barbershop-combo": "콤보 이발관",
  "vn-sauna-jjimjilbang": "찜질방",
  "vn-sauna-japanese": "일본식 사우나",
  "vn-mart-large": "대형마트",
  "vn-vn-mart-conv": "편의점",
  "vn-hotel-3star": "3성급 호텔",
  "vn-hotel-4star": "4성급 호텔",
  "vn-hotel-5star": "5성급 호텔",
  "vn-hotel-0.5": "0.5박 호텔",
  "vn-resort": "리조트",
  "vn-apartment": "아파트",
  "vn-golf-course": "골프장",
  "vn-golf-indoor": "골프연습장",
  "vn-motorbike-local": "오토바이 렌탈샵",
  "vn-motorbike-electric": "전기오토바이 전문렌탈",
  "vn-rentcar-korean-driver": "한국어가능기사",
  "vn-rentcar-vietnamese-driver": "베트남어기사",
  "vn-poolvilla-private": "프라이빗 풀빌라",
  "vn-poolvilla-group": "단체 풀빌라",
  "vn-bar-cocktail": "칵테일바",
  "vn-bar-korean-pocha": "한국식포차",
  "vn-bar-rooftop": "루프탑바",
  "vn-karaoke-karaoke": "가라오케",
  "vn-karaoke-local": "로컬 노래방",
  "vn-talkingbar-lounge": "라운지",
  "vn-talkingbar-local": "토킹바",
  "vn-club-edm": "EDM/DJ클럽",
  "vn-club-band": "밴드공연 클럽",
  "vn-souvenir-clothing": "의류",
  "vn-souvenir-coffee-tea": "커피/차",
  "vn-souvenir-craft": "공예품",
  "vn-souvenir-nuts": "견과류",
  "vn-souvenir-etc": "기타",
  "vn-exchange-dragon-bridge": "용다리 인근",
  "vn-exchange-hanmarket": "한시장 인근",
};

const EMPTY_BUSINESS_HOURS = { weekday: '', weekend: '', holiday: '', breakTime: '' };

export default function BusinessDetail({ businessId }: { businessId?: string } = {}) {
  const params = useParams<{ id: string }>();
  const id = businessId || params.id;
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { isItemSaved, toggleItem } = useSavedItems();
  const { user } = useAuth();

  const { data: business, isLoading, error } = useQuery<BusinessData>({
    queryKey: ['/api/businesses', id],
    enabled: !!id,
  });

  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [selectedGalleryImage, setSelectedGalleryImage] = useState<string | null>(null);
  const [expandedAlertId, setExpandedAlertId] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  
  const businessStatus = useBusinessStatus(business?.businessHours || EMPTY_BUSINESS_HOURS);

  const isFavorite = id ? isItemSaved(id, "business") : false;

  const toggleFavorite = () => {
    if (!business || !id) return;
    toggleItem(id, business.name, "business", {
      category: business.categoryId,
      image: business.mainImage || undefined,
      mapUrl: business.mapUrl || undefined,
    });
  };

  const trackInteraction = async (eventType: string) => {
    if (!id) return;
    try {
      await apiRequest("POST", `/api/businesses/${id}/track`, { eventType });
    } catch {
    }
  };

  const hasTrackedView = useRef(false);
  useEffect(() => {
    if (id && business && !hasTrackedView.current) {
      hasTrackedView.current = true;
      trackInteraction("detail_view");
    }
  }, [id, business]);

  const openMap = () => {
    if (business?.mapUrl) {
      trackInteraction("map_click");
      window.open(business.mapUrl, "_blank");
    }
  };

  const openKakao = () => {
    if (business?.kakaoUrl) {
      trackInteraction("kakao_click");
      window.open(business.kakaoUrl, "_blank");
    }
  };

  const callPhone = () => {
    if (business?.phone) {
      window.location.href = `tel:${business.phone}`;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212]">
        <div className="sticky top-0 z-50 bg-white dark:bg-[#1A1A1A] shadow-sm">
          <div className="flex items-center h-14 px-4">
            <button
              onClick={() => window.history.back()}
              className="w-10 h-10 flex items-center justify-center rounded-full hover-elevate"
              data-testid="button-back"
            >
              <ArrowLeft className="w-6 h-6 text-[#1A1A1A] dark:text-white" />
            </button>
            <span className="flex-1 text-center font-semibold text-[#1A1A1A] dark:text-white">오류</span>
            <div className="w-10" />
          </div>
        </div>
        <div className="flex flex-col items-center justify-center p-8 mt-20">
          <p className="text-[#999999] text-center">업소 정보를 찾을 수 없습니다.</p>
          <button
            onClick={() => window.history.back()}
            className="mt-4 px-4 py-2 rounded-lg text-white"
            style={{ backgroundColor: primaryColor }}
            data-testid="button-go-back"
          >
            돌아가기
          </button>
        </div>
        <BottomTabNav />
      </div>
    );
  }

  const translatedCategory = CATEGORY_TRANSLATIONS[business.categoryId] || business.categoryId;
  const subcategoryKey = business.subcategoryId 
    ? `${business.categoryId}-${business.subcategoryId}` 
    : null;
  const translatedSubcategory = subcategoryKey 
    ? CATEGORY_TRANSLATIONS[subcategoryKey] || CATEGORY_TRANSLATIONS[`vn-${subcategoryKey}`] || null
    : null;
  const activeAlerts = business.alerts?.filter(a => a.isActive) || [];

  const getAlertTypeBadge = (type: string) => {
    switch (type) {
      case "notice": return { label: "공지", bg: "bg-blue-100 dark:bg-blue-900/40", text: "text-blue-600 dark:text-blue-400", cardBg: "bg-blue-50 dark:bg-blue-950/30" };
      case "discount": return { label: "할인", bg: "bg-green-100 dark:bg-green-900/40", text: "text-green-600 dark:text-green-400", cardBg: "bg-green-50 dark:bg-green-950/30" };
      case "event": return { label: "이벤트", bg: "bg-orange-100 dark:bg-orange-900/40", text: "text-orange-600 dark:text-orange-400", cardBg: "bg-orange-50 dark:bg-orange-950/30" };
      case "coupon": return { label: "쿠폰", bg: "bg-purple-100 dark:bg-purple-900/40", text: "text-purple-600 dark:text-purple-400", cardBg: "bg-purple-50 dark:bg-purple-950/30" };
      default: return { label: "알림", bg: "bg-gray-100 dark:bg-gray-800", text: "text-gray-600 dark:text-gray-400", cardBg: "bg-gray-50 dark:bg-gray-900/30" };
    }
  };

  const openGrab = () => {
    if (business?.latitude && business?.longitude) {
      trackInteraction("grab_click");
      window.open(`https://grab.onelink.me/2695613898?af_dp=grab://open?screenType=BOOKING&pickUpLatitude=${business.latitude}&pickUpLongitude=${business.longitude}`, "_blank");
    } else if (business?.address) {
      trackInteraction("grab_click");
      window.open(`https://grab.onelink.me/2695613898`, "_blank");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#121212]">
      <div className="sticky top-0 z-50 bg-white/95 dark:bg-[#1A1A1A]/95 backdrop-blur-sm shadow-sm">
        <div className="flex items-center h-14 px-4">
          <button
            onClick={() => window.history.back()}
            className="w-10 h-10 flex items-center justify-center rounded-full hover-elevate"
            data-testid="button-back"
          >
            <ArrowLeft className="w-6 h-6 text-[#1A1A1A] dark:text-white" />
          </button>
          <span className="flex-1 text-center font-semibold text-[#1A1A1A] dark:text-white truncate px-2">{business.name}</span>
          <button
            onClick={toggleFavorite}
            className="w-10 h-10 flex items-center justify-center rounded-full hover-elevate"
            data-testid="button-favorite"
          >
            <Heart 
              className="w-6 h-6" 
              fill={isFavorite ? "#FF6B6B" : "none"}
              stroke={isFavorite ? "#FF6B6B" : "#1A1A1A"}
            />
          </button>
        </div>
      </div>

      <div className="pb-40">
        <div className="relative w-full h-[240px] bg-gray-200 dark:bg-[#2A2A2A]">
          {business.mainImage ? (
            <img
              src={business.mainImage}
              alt={business.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x400?text=No+Image';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-[#999999]">이미지 없음</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          
          {businessStatus.status !== 'open' && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center" data-testid="status-overlay">
              <div className="bg-black/70 px-5 py-4 rounded-xl text-center max-w-[80%]">
                <Clock className="w-6 h-6 text-white mx-auto mb-2" />
                <p className="text-white text-base font-medium leading-relaxed whitespace-pre-line" data-testid="status-message">
                  {businessStatus.message}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="px-4 pt-4">
          <h1 className="text-2xl font-bold text-[#1A1A1A] dark:text-white">{business.name}</h1>
          {translatedSubcategory && (
            <p className="text-sm text-[#999999] dark:text-[#888] mt-0.5">{translatedSubcategory}</p>
          )}
          <p className="text-[#666666] dark:text-[#AAAAAA] mt-2 mb-4 whitespace-pre-wrap leading-relaxed text-[15px]">{business.description}</p>

          {activeAlerts.length > 0 && (
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-1.5">
                <span className="w-1 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                업소알림
              </h2>
              <div className="space-y-2">
                {activeAlerts.map((alert) => {
                  const badge = getAlertTypeBadge(alert.type);
                  const isExpanded = expandedAlertId === alert.id;
                  const hasDetails = (alert as any).details;
                  return (
                    <div
                      key={alert.id}
                      className={`rounded-xl p-3.5 ${badge.cardBg} border border-[#E0E0E0]/30 dark:border-[#333]/30`}
                      data-testid={`alert-${alert.id}`}
                    >
                      <div 
                        className="flex items-center justify-between cursor-pointer"
                        onClick={() => hasDetails && setExpandedAlertId(isExpanded ? null : alert.id)}
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-semibold shrink-0 ${badge.bg} ${badge.text}`}>
                            {badge.label}
                          </span>
                          <span className="font-semibold text-[#1A1A1A] dark:text-white text-sm truncate">{alert.title}</span>
                        </div>
                        {hasDetails && (
                          isExpanded 
                            ? <ChevronUp className="w-4 h-4 text-[#999] shrink-0 ml-2" />
                            : <ChevronDown className="w-4 h-4 text-[#999] shrink-0 ml-2" />
                        )}
                      </div>
                      <p className="text-sm text-[#666666] dark:text-[#AAAAAA] mt-1.5">{alert.message}</p>
                      {isExpanded && hasDetails && (
                        <p className="text-sm text-[#555] dark:text-[#BBB] mt-2 pt-2 border-t border-[#E0E0E0]/50 dark:border-[#444]/50 whitespace-pre-wrap">
                          {(alert as any).details}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {business.services && business.services.length > 0 && (
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-1.5">
                <span className="w-1 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                서비스
              </h2>
              <div className="flex flex-wrap gap-2">
                {business.services.map((service, index) => (
                  <span
                    key={index}
                    className="px-3 py-1.5 rounded-full text-sm border border-[#E0E0E0] dark:border-[#444] text-[#333] dark:text-[#CCC] bg-white dark:bg-[#1E1E1E]"
                    data-testid={`service-tag-${index}`}
                  >
                    {service}
                  </span>
                ))}
              </div>
            </div>
          )}

          {business.menuItems && business.menuItems.length > 0 && (
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-1.5">
                <span className="w-1 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                {business.menuTitle || "메뉴"}
              </h2>
              <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-sm">
                {business.menuItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between px-4 py-3 border-b border-[#F0F0F0] dark:border-[#2A2A2A] last:border-b-0"
                    data-testid={`menu-item-${index}`}
                  >
                    <span className="text-[#1A1A1A] dark:text-white text-[15px]">{item.name}</span>
                    <span className="font-semibold text-[15px] shrink-0 ml-3" style={{ color: primaryColor }}>{item.price}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mb-4">
            <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-1.5">
              <span className="w-1 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
              위치 및 연락처
            </h2>
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
                <span className="text-[#1A1A1A] dark:text-white text-[15px]">{business.address || "주소 정보 없음"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
                {business.businessHours?.weekday ? (
                  <div>
                    <p className="text-[#1A1A1A] dark:text-white text-[15px]">평일: {business.businessHours.weekday}</p>
                    {business.businessHours.weekend && (
                      <p className="text-[#1A1A1A] dark:text-white text-[15px]">주말: {business.businessHours.weekend}</p>
                    )}
                    {business.businessHours.holiday && (
                      <p className="text-[#1A1A1A] dark:text-white text-[15px]">휴일: {business.businessHours.holiday}</p>
                    )}
                    {business.businessHours.breakTime && (
                      <p className="text-[#1A1A1A] dark:text-white text-[15px]">브레이크: {business.businessHours.breakTime}</p>
                    )}
                  </div>
                ) : (
                  <span className="text-[#999999]">영업시간 정보 없음</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
                {business.phone ? (
                  <button
                    onClick={callPhone}
                    className="text-[#1A1A1A] dark:text-white underline text-[15px]"
                    data-testid="button-call"
                  >
                    {business.phone}
                  </button>
                ) : (
                  <span className="text-[#999999]">전화번호 정보 없음</span>
                )}
              </div>
              {business.website && (
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
                  <a
                    href={business.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline text-[15px] truncate"
                    data-testid="link-website"
                  >
                    {business.website}
                  </a>
                </div>
              )}
            </div>
          </div>

          {business.galleryImages && business.galleryImages.length > 0 && (
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-1.5">
                <span className="w-1 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                갤러리
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {business.galleryImages.map((image, index) => {
                  const getThumbUrl = (url: string) => {
                    if (url.includes('/objects/uploads/')) {
                      return url.replace(/(\.[^.]+)$/, '_thumb$1');
                    }
                    return url;
                  };
                  return (
                    <div 
                      key={index} 
                      className="aspect-square rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => setSelectedGalleryImage(image)}
                      data-testid={`gallery-image-${index}`}
                    >
                      <img
                        src={getThumbUrl(image)}
                        alt={`Gallery ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = image;
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      </div>

      <div className="fixed bottom-16 left-0 right-0 z-40 bg-white dark:bg-[#1A1A1A] border-t border-[#E0E0E0] dark:border-[#333] px-4 py-3 flex gap-2.5">
        <button 
          onClick={() => {
            trackInteraction("reservation_click");
            if (!user) {
              toast({
                title: "로그인 필요",
                description: "예약을 하시려면 먼저 로그인해 주세요.",
                variant: "destructive",
              });
              return;
            }
            setIsReservationModalOpen(true);
          }}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl transition-opacity hover:opacity-80 bg-[#1a237e]"
          data-testid="button-reservation-bottom"
        >
          <CalendarPlus className="w-5 h-5 text-white" />
          <span className="text-sm font-semibold text-white">예약문의</span>
        </button>

        <button
          onClick={business.mapUrl ? openMap : undefined}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl transition-opacity ${business.mapUrl ? 'hover:opacity-80' : 'opacity-50 cursor-not-allowed'}`}
          style={{ backgroundColor: `${primaryColor}15`, border: `1px solid ${primaryColor}40` }}
          disabled={!business.mapUrl}
          data-testid="button-map-bottom"
        >
          <MapPin className="w-5 h-5" style={{ color: primaryColor }} />
          <span className="text-sm font-semibold" style={{ color: primaryColor }}>위치보기</span>
        </button>

        <button
          onClick={openGrab}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl transition-opacity hover:opacity-80 bg-[#00B14F]"
          data-testid="button-grab-bottom"
        >
          <Navigation className="w-5 h-5 text-white" />
          <span className="text-sm font-semibold text-white">Grab</span>
        </button>
      </div>

      <ReservationModal
        isOpen={isReservationModalOpen}
        onClose={() => setIsReservationModalOpen(false)}
        businessId={business?.id || ""}
        businessOwnerId={business?.userId || ""}
        businessName={business?.name || ""}
      />

      {selectedGalleryImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedGalleryImage(null)}
          data-testid="gallery-modal"
        >
          <button
            className="absolute top-4 right-4 text-white p-2 hover:bg-white/20 rounded-full transition-colors"
            onClick={() => setSelectedGalleryImage(null)}
            data-testid="button-close-gallery"
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={selectedGalleryImage}
            alt="Gallery full view"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
