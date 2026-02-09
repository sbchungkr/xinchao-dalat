import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Heart, Check, MapPin, Clock, Phone, Globe, MessageSquare, Tag, Gift, X, Bell } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useSavedItems } from "@/hooks/use-saved-items";
import { BottomTabNav } from "@/components/bottom-tab-nav";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import placesDetailData from "@/data/places-detail.json";
import { usePlacesData } from "@/hooks/use-places-data";
import mikazukiImage from "@assets/미카즈키온천_1766918427816.jpg";
import hotSpringParkImage from "@assets/핫스프링파크_1766918431636.jpg";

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

interface PlacesJsonPlace {
  id: string;
  name: string;
  category: string;
  subcategory?: string;
  rating: number;
  reviews: string;
  description: string;
  address: string;
  phone: string;
  hours: string;
  mapUrl?: string;
  services: string[];
  menuTitle?: string;
  menu?: MenuItem[];
  alerts?: Alert[];
  kakaoUrl?: string;
  latitude?: number;
  longitude?: number;
}

interface PriceItem {
  name: string;
  price: string;
}

interface PlaceDetail {
  name: string;
  category: string;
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
  latitude?: number;
  longitude?: number;
  kakaoUrl?: string;
}

const PLACE_IMAGES_BY_ID: Record<string, string> = {
  "17": mikazukiImage,
  "18": hotSpringParkImage,
};

const SAMPLE_IMAGES: Record<string, string> = {
  "마사지": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=400&fit=crop",
  "식당": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&h=400&fit=crop",
  "호텔": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=400&fit=crop",
  "카페": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&h=400&fit=crop",
  "쇼핑": "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800&h=400&fit=crop",
  "약국": "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=800&h=400&fit=crop",
  "바이크렌탈": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=400&fit=crop",
  "클럽": "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=800&h=400&fit=crop",
  "주점": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&h=400&fit=crop",
  "마트": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=800&h=400&fit=crop",
  "워터파크": "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&h=400&fit=crop",
};

function getPlaceImage(placeId: string, category: string): string {
  return PLACE_IMAGES_BY_ID[placeId] || SAMPLE_IMAGES[category] || SAMPLE_IMAGES["마사지"];
}

const CATEGORY_TRANSLATIONS: Record<string, string> = {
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
};

function findPlaceFromPlacesJson(id: string, placesData: any): PlaceDetail | undefined {
  const allPlaces = placesData?.places as PlacesJsonPlace[];
  const found = allPlaces?.find((p: PlacesJsonPlace) => p.id === id);
  if (!found) return undefined;

  const translatedCategory = CATEGORY_TRANSLATIONS[found.category] || found.category;
  
  return {
    name: found.name,
    category: translatedCategory,
    rating: found.rating,
    reviews: found.reviews,
    description: found.description,
    address: found.address,
    hours: found.hours,
    phone: found.phone,
    mapUrl: found.mapUrl,
    services: found.services,
    image: "",
    priceList: found.menu?.map(m => ({ name: m.name, price: m.price })),
    priceListTitle: found.menuTitle,
    latitude: found.latitude,
    longitude: found.longitude,
    kakaoUrl: found.kakaoUrl,
  };
}

function formatPrice(price: string): string {
  if (/[a-zA-Z가-힣*×]/.test(price)) return price;
  const num = price.replace(/[^0-9]/g, '');
  if (!num) return price;
  return Number(num).toLocaleString('ko-KR') + ' VND';
}

export default function PlaceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { user } = useAuth();
  const { isItemSaved, toggleItem: savedToggleItem } = useSavedItems();
  const { data: placesData } = usePlacesData();
  
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  
  // Extract business ID (strip "business-" prefix if present)
  const businessId = id?.startsWith("business-") ? id.replace("business-", "") : null;
  const isApiBusiness = !!businessId;
  
  // Try to fetch from API first (for registered businesses)
  const { data: apiBusiness } = useQuery<any>({
    queryKey: ["/api/businesses", businessId],
    enabled: isApiBusiness,
  });
  
  // For static places, look up in JSON
  const placeFromDetailJson: PlaceDetail | undefined = !isApiBusiness && id ? (placesDetailData as Record<string, PlaceDetail>)[id] : undefined;
  const placeFromPlacesJson = !isApiBusiness && id ? findPlaceFromPlacesJson(id, placesData) : undefined;
  
  // Merge API business data into PlaceDetail format
  const placeFromApi: PlaceDetail | undefined = apiBusiness ? {
    name: apiBusiness.name || "",
    category: CATEGORY_TRANSLATIONS[apiBusiness.categoryId] || apiBusiness.categoryId || "",
    rating: 0,
    reviews: "신규",
    description: apiBusiness.description || "",
    address: apiBusiness.address || "",
    hours: (() => {
      if (!apiBusiness.businessHours) return "";
      try {
        const bh = typeof apiBusiness.businessHours === "string" ? JSON.parse(apiBusiness.businessHours) : apiBusiness.businessHours;
        const parts: string[] = [];
        if (bh.weekday) parts.push(`평일: ${bh.weekday}`);
        if (bh.weekend) parts.push(`주말: ${bh.weekend}`);
        if (bh.breakTime) parts.push(`브레이크: ${bh.breakTime}`);
        if (bh.holiday) parts.push(`휴무: ${bh.holiday}`);
        return parts.join(" | ");
      } catch { return ""; }
    })(),
    phone: apiBusiness.phone || "",
    website: apiBusiness.website || undefined,
    mapUrl: apiBusiness.mapUrl || undefined,
    services: (() => {
      if (!apiBusiness.services) return [];
      try {
        const svc = typeof apiBusiness.services === "string" ? JSON.parse(apiBusiness.services) : apiBusiness.services;
        return Array.isArray(svc) ? svc.filter((s: any) => typeof s === "string" && s.trim()) : [];
      } catch { return []; }
    })(),
    image: apiBusiness.mainImage || "",
    priceList: (() => {
      if (!apiBusiness.menuItems) return undefined;
      try {
        const mi = typeof apiBusiness.menuItems === "string" ? JSON.parse(apiBusiness.menuItems) : apiBusiness.menuItems;
        if (!Array.isArray(mi) || mi.length === 0) return undefined;
        return mi.map((item: any) => ({
          name: String(item?.name || ""),
          price: String(item?.price || ""),
        })).filter((item: any) => item.name);
      } catch { return undefined; }
    })(),
    priceListTitle: apiBusiness.menuTitle || undefined,
    latitude: apiBusiness.latitude || undefined,
    longitude: apiBusiness.longitude || undefined,
    kakaoUrl: apiBusiness.kakaoUrl || undefined,
  } : undefined;
  
  // Prefer API business data, then detail JSON, then places JSON
  const place = placeFromApi || placeFromDetailJson || placeFromPlacesJson;
  const heroImage = placeFromApi?.image || (place && id && !isApiBusiness ? getPlaceImage(id, place.category) : "") || apiBusiness?.mainImage || "";
  
  // Get alerts from API business if available
  const alerts: Alert[] = (() => {
    if (!apiBusiness?.alerts) return [];
    try {
      const al = typeof apiBusiness.alerts === "string" ? JSON.parse(apiBusiness.alerts) : apiBusiness.alerts;
      if (!Array.isArray(al)) return [];
      return al.filter((a: Alert) => a.isActive);
    } catch { return []; }
  })();
  const hasActiveAlerts = alerts.length > 0;
  
  // Track user interactions for analytics
  const trackInteraction = async (eventType: string) => {
    if (!businessId) return;
    try {
      await apiRequest("POST", `/api/businesses/${businessId}/track`, { eventType });
    } catch {
      // Silent fail for tracking
    }
  };

  const isFavorite = id ? isItemSaved(id, "place") : false;

  const toggleFavorite = () => {
    if (!id || !place) return;
    const imageUrl = getPlaceImage(id, place.category);
    savedToggleItem(id, place.name, "place", { 
      category: place.category,
      image: imageUrl,
      address: place.address,
      mapUrl: place.mapUrl,
      latitude: place.latitude,
      longitude: place.longitude
    });
  };

  const openMaps = () => {
    trackInteraction("map_click");
    if (place?.mapUrl) {
      window.open(place.mapUrl, '_blank', 'noopener,noreferrer');
    } else if (place) {
      const query = encodeURIComponent(place.name + " Da Nang Vietnam");
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
    }
  };

  const openKakaoTalk = () => {
    trackInteraction("kakao_click");
    if (place?.kakaoUrl) {
      window.open(place.kakaoUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.open("https://open.kakao.com", '_blank', 'noopener,noreferrer');
    }
  };

  const openGrab = async () => {
    trackInteraction("grab_click");
    if (!place) return;
    
    // Use Vietnamese address for Grab compatibility
    // Convert Korean address parts to Vietnamese/English
    let locationText = place.address || `${place.name}, Da Nang, Vietnam`;
    
    // Korean to Vietnamese/English address translations
    const translations: Record<string, string> = {
      '다낭': 'Da Nang',
      '꽝남성': 'Quang Nam',
      '호이안': 'Hoi An',
      '거리 선착장': 'Pier',
      '거리': 'Street',
    };
    
    for (const [korean, vietnamese] of Object.entries(translations)) {
      locationText = locationText.replace(new RegExp(korean, 'g'), vietnamese);
    }
    
    // Ensure it ends with Vietnam if not already
    if (!locationText.toLowerCase().includes('vietnam')) {
      locationText += ', Vietnam';
    }
    
    try {
      await navigator.clipboard.writeText(locationText);
      toast({
        title: "주소가 복사되었습니다",
        description: "Grab 앱에서 목적지에 붙여넣기 하세요",
      });
      
      // Open Grab app after short delay
      setTimeout(() => {
        window.location.href = "grab://open";
      }, 500);
    } catch (err) {
      // Clipboard failed - show location in toast for manual copying, don't open Grab
      toast({
        title: "직접 복사해주세요",
        description: locationText,
        duration: 10000,
      });
    }
  };

  const openWebsite = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const goBack = () => {
    setLocation("/places");
  };

  if (!place) {
    return (
      <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] flex items-center justify-center pb-20">
        <p className="text-[#666666] dark:text-[#BBBBBB]">업소 정보를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-24">
      <div className="max-w-4xl mx-auto">
      <div className="relative h-[250px] md:h-[350px]">
        <img
          src={heroImage}
          alt={place.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        <button 
          onClick={goBack}
          className="absolute top-4 left-4 w-11 h-11 rounded-full bg-black/30 flex items-center justify-center transition-opacity hover:opacity-80"
          data-testid="button-back"
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>

        <button
          onClick={toggleFavorite}
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-black/30 flex items-center justify-center transition-opacity hover:opacity-80"
          data-testid="button-favorite"
        >
          <Heart 
            className={`w-6 h-6 ${isFavorite ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
          />
        </button>
      </div>

      <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] -mt-5 mx-4 md:mx-5 p-5 md:p-6 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] relative z-10">
        <div className="mb-4">
          <h1 className="text-[22px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
            {place.name}
          </h1>
          <span className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-0.5 block">
            {place.category}
          </span>
        </div>

        <p className="text-[15px] text-[#666666] dark:text-[#BBBBBB] leading-[22px] mb-5">
          {place.description}
        </p>

        {hasActiveAlerts && (
          <div className="mb-5 flex flex-col gap-2">
            {alerts.map((alert) => {
              const isCoupon = alert.type === "coupon";
              const isDiscount = alert.type === "discount";
              const isEvent = alert.type === "event";
              const isNotice = alert.type === "notice";
              const bgColor = isCoupon ? "#FF6B6B" : isDiscount ? "#FF9F43" : isEvent ? "#6C5CE7" : "#00B894";

              return (
                <div
                  key={alert.id}
                  className="rounded-xl p-3.5 cursor-pointer transition-opacity hover:opacity-90"
                  style={{ backgroundColor: `${bgColor}12` }}
                  onClick={() => {
                    trackInteraction(isCoupon ? "coupon_click" : isDiscount ? "discount_click" : "card_click");
                    setSelectedAlert(alert);
                    setAlertModalOpen(true);
                  }}
                  data-testid={`alert-inline-${alert.type}-${alert.id}`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: bgColor }}
                    >
                      {isCoupon && <Gift className="w-3 h-3 text-white" />}
                      {isDiscount && <Tag className="w-3 h-3 text-white" />}
                      {isEvent && <Bell className="w-3 h-3 text-white" />}
                      {isNotice && <Bell className="w-3 h-3 text-white" />}
                    </div>
                    <span
                      className="text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: `${bgColor}20`, color: bgColor }}
                    >
                      {isCoupon ? "쿠폰" : isDiscount ? "할인" : isEvent ? "이벤트" : "공지"}
                    </span>
                    <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] whitespace-pre-wrap">
                      {alert.title}
                    </p>
                  </div>
                  {alert.message && (
                    <p className="text-xs text-[#666666] dark:text-[#BBBBBB] ml-8 mt-0.5 line-clamp-2 whitespace-pre-wrap">
                      {alert.message}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mb-5">
          <h2 className="text-[22px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
            서비스
          </h2>
          <div className="flex flex-wrap gap-2">
            {place.services.map((service, index) => (
              <div
                key={index}
                className="flex items-center gap-1 px-3 py-1 rounded-full"
                style={{ backgroundColor: `${primaryColor}15` }}
              >
                <Check className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                <span 
                  className="text-[13px] font-medium"
                  style={{ color: primaryColor }}
                >
                  {service}
                </span>
              </div>
            ))}
          </div>
        </div>

        {place.priceList && place.priceList.length > 0 && (
          <div className="mb-5">
            <h2 className="text-[22px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
              {place.priceListTitle || '가격표'}
            </h2>
            <div className="bg-[#F8F9FA] dark:bg-white/5 rounded-2xl overflow-hidden">
              {place.priceList.map((item, index) => (
                <div
                  key={index}
                  className={`flex justify-between items-center px-4 py-3 ${
                    index < place.priceList!.length - 1 
                      ? "border-b border-[#E9ECEF] dark:border-white/10" 
                      : ""
                  }`}
                >
                  <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {item.name}
                  </span>
                  <span 
                    className="text-sm font-semibold"
                    style={{ color: primaryColor }}
                  >
                    {formatPrice(item.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <MapPin className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
            <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">
              {place.address}
            </span>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
            <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">
              {place.hours}
            </span>
          </div>
          {place.phone !== "해당없음" && (
            <div className="flex items-start gap-3">
              <Phone className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
              <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5">
                {place.phone}
              </span>
            </div>
          )}
          {place.website && (
            <div 
              className="flex items-start gap-3 cursor-pointer hover:opacity-70 transition-opacity"
              onClick={() => openWebsite(place.website!)}
            >
              <Globe className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
              <span className="flex-1 text-sm text-[#666666] dark:text-[#BBBBBB] leading-5 underline">
                {place.website}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3 mx-4 mt-4 pb-5">
        <button 
          onClick={openKakaoTalk}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#FEE500] transition-opacity hover:opacity-80"
          data-testid="button-kakao"
        >
          <MessageSquare className="w-5 h-5 text-[#3C1E1E] fill-[#3C1E1E]" />
          <span className="text-sm font-semibold text-[#3C1E1E]">카톡문의</span>
        </button>

        <button
          onClick={openMaps}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl transition-opacity hover:opacity-80"
          style={{ backgroundColor: primaryColor }}
          data-testid="button-directions"
        >
          <MapPin className="w-5 h-5 text-white" />
          <span className="text-sm font-semibold text-white">위치보기</span>
        </button>

        <button 
          onClick={openGrab}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-[#00B14F] transition-opacity hover:opacity-80"
          data-testid="button-grab"
        >
          <span className="text-[15px] font-bold text-white">Grab</span>
        </button>
      </div>
      </div>

      {/* Alert Modal */}
      {alertModalOpen && selectedAlert && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setAlertModalOpen(false)}
        >
          <div 
            className="bg-white dark:bg-[#1A1A1A] rounded-2xl w-full max-w-md p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setAlertModalOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-white/10 flex items-center justify-center"
              data-testid="button-close-alert-modal"
            >
              <X className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
            </button>
            
            <div className="flex items-center gap-3 mb-4">
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  selectedAlert.type === "coupon" ? "bg-[#FF6B6B]" : 
                  selectedAlert.type === "discount" ? "bg-[#FF9F43]" : 
                  selectedAlert.type === "event" ? "bg-[#6C5CE7]" :
                  "bg-[#00B894]"
                }`}
              >
                {selectedAlert.type === "coupon" && <Gift className="w-5 h-5 text-white" />}
                {selectedAlert.type === "discount" && <Tag className="w-5 h-5 text-white" />}
                {selectedAlert.type === "event" && <Bell className="w-5 h-5 text-white" />}
                {selectedAlert.type === "notice" && <Bell className="w-5 h-5 text-white" />}
              </div>
              <div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  selectedAlert.type === "coupon" ? "bg-[#FF6B6B]/20 text-[#FF6B6B]" : 
                  selectedAlert.type === "discount" ? "bg-[#FF9F43]/20 text-[#FF9F43]" : 
                  selectedAlert.type === "event" ? "bg-[#6C5CE7]/20 text-[#6C5CE7]" :
                  "bg-[#00B894]/20 text-[#00B894]"
                }`}>
                  {selectedAlert.type === "coupon" ? "쿠폰" : 
                   selectedAlert.type === "discount" ? "할인" : 
                   selectedAlert.type === "event" ? "이벤트" : "공지"}
                </span>
              </div>
            </div>
            
            <h3 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
              {selectedAlert.title}
            </h3>
            
            <p className="text-[#666666] dark:text-[#BBBBBB] leading-relaxed whitespace-pre-wrap">
              {selectedAlert.message}
            </p>
            
            {(selectedAlert.type === "coupon" || selectedAlert.type === "discount") && (
              <button
                onClick={() => {
                  toast({
                    title: selectedAlert.type === "coupon" ? "쿠폰이 저장되었습니다" : "할인 정보가 저장되었습니다",
                    description: "업소 방문 시 직원에게 보여주세요",
                  });
                  setAlertModalOpen(false);
                }}
                className="w-full mt-6 py-3 rounded-xl font-semibold text-white transition-opacity hover:opacity-80"
                style={{ backgroundColor: selectedAlert.type === "coupon" ? "#FF6B6B" : "#FF9F43" }}
                data-testid="button-save-coupon"
              >
                {selectedAlert.type === "coupon" ? "쿠폰 저장하기" : "할인 정보 저장"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
