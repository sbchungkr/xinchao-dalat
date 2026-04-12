import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Heart, MapPin, Clock, Phone, Globe, MessageSquare, Tag, Bell, DollarSign, CalendarPlus, X, Coffee } from "lucide-react";
import { FaMotorcycle } from "react-icons/fa";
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
  deliverykUrl: string | null;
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
  "barbershop-hair-salon": "한국식 미용실",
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

export default function BusinessDetail() {
  const { id } = useParams<{ id: string }>();
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { isItemSaved, toggleItem } = useSavedItems();
  const { user } = useAuth();

  // 숫자 shortId인지 판별 (예: /places/1234)
  const isShortId = !!id && /^\d+$/.test(id);
  const apiUrl = isShortId ? `/api/businesses/short/${id}` : `/api/businesses/${id}`;

  const { data: business, isLoading, error } = useQuery<BusinessData>({
    queryKey: ['/api/businesses', id],
    queryFn: async () => {
      const res = await fetch(apiUrl, { credentials: 'include' });
      if (!res.ok) throw new Error('Not found');
      return res.json();
    },
    enabled: !!id,
  });

  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [selectedGalleryImage, setSelectedGalleryImage] = useState<string | null>(null);
  const [, setLocation] = useLocation();
  
  const businessStatus = useBusinessStatus(business?.businessHours || EMPTY_BUSINESS_HOURS);

  // 실제 UUID (tracking/저장에 사용) — shortId URL일 때 business.id로 대체
  const businessId = business?.id ?? id;

  const isFavorite = businessId ? isItemSaved(businessId, "business") : false;

  const toggleFavorite = () => {
    if (!business || !businessId) return;
    toggleItem(businessId, business.name, "business", {
      category: business.categoryId,
      image: business.mainImage || undefined,
      mapUrl: business.mapUrl || undefined,
    });
  };

  const trackInteraction = async (eventType: string) => {
    if (!businessId) return;
    try {
      await apiRequest("POST", `/api/businesses/${businessId}/track`, { eventType });
    } catch {
    }
  };

  const hasTrackedView = useRef(false);
  useEffect(() => {
    if (businessId && business && !hasTrackedView.current) {
      hasTrackedView.current = true;
      trackInteraction("detail_view");
    }
  }, [businessId, business]);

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
  const activeAlerts = business.alerts?.filter(a => a.isActive) || [];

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
          <span className="flex-1 text-center font-semibold text-[#1A1A1A] dark:text-white">{business.name}</span>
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

      <div className="pb-20">
        <div className="relative w-full h-[219px] bg-gray-200 dark:bg-[#2A2A2A]">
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
          
          {businessStatus.status === 'break' && (
            <div className="absolute inset-0 bg-amber-900/40 flex items-center justify-center" data-testid="status-overlay-break">
              <div className="bg-amber-800/80 border border-amber-500/40 px-4 py-3 rounded-xl text-center max-w-[80%]">
                <Coffee className="w-6 h-6 text-amber-300 mx-auto mb-2" />
                <p className="text-amber-100 text-lg font-medium leading-relaxed whitespace-pre-line" data-testid="status-message">
                  {businessStatus.message}
                </p>
              </div>
            </div>
          )}

          {businessStatus.status !== 'open' && businessStatus.status !== 'break' && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center" data-testid="status-overlay">
              <div className="bg-black/70 px-4 py-3 rounded-xl text-center max-w-[80%]">
                <Clock className="w-6 h-6 text-white mx-auto mb-2" />
                <p className="text-white text-lg font-medium leading-relaxed whitespace-pre-line" data-testid="status-message">
                  {businessStatus.message}
                </p>
              </div>
            </div>
          )}
          
          <div className="absolute bottom-3 left-3 bg-black/60 px-3 py-1 rounded-full">
            <span className="text-white text-sm font-medium">{translatedCategory}</span>
          </div>
        </div>

        <div className="p-4">
          {activeAlerts.length > 0 && (
            <div className="mb-4 space-y-2">
              {activeAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-xl p-3 ${
                    alert.type === "event" ? "bg-[#FFF3E0]" :
                    alert.type === "discount" ? "bg-[#E8F5E9]" :
                    "bg-[#E3F2FD]"
                  }`}
                  data-testid={`alert-${alert.id}`}
                >
                  <div className="flex items-center gap-2">
                    <Bell className={`w-4 h-4 ${
                      alert.type === "event" ? "text-[#FF9800]" :
                      alert.type === "discount" ? "text-[#4CAF50]" :
                      "text-[#2196F3]"
                    }`} />
                    <span className="font-semibold text-[#1A1A1A]">{alert.title}</span>
                  </div>
                  <p className="text-sm text-[#666666] mt-1 whitespace-pre-wrap">{alert.message}</p>
                </div>
              ))}
            </div>
          )}

          <h1 className="text-2xl font-bold text-[#1A1A1A] dark:text-white mb-2">{business.name}</h1>
          <p className="text-[#666666] dark:text-[#AAAAAA] mb-4 whitespace-pre-wrap">{business.description}</p>

          {business.categoryId === 'tour-agency' ? (
            /* 투어여행사: 홈페이지 섹션 */
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-4 shadow-sm">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-2">
                <Globe className="w-5 h-5" style={{ color: primaryColor }} />
                홈페이지
              </h2>
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
                {business.website ? (
                  <a
                    href={business.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 underline break-all"
                    data-testid="link-website"
                  >
                    {business.website}
                  </a>
                ) : (
                  <span className="text-[#999999]">홈페이지 정보 없음</span>
                )}
              </div>
            </div>
          ) : (
            /* 일반 업소: 위치 및 연락처 섹션 */
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-4 shadow-sm">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5" style={{ color: primaryColor }} />
                위치 및 연락처
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
                  <span className="text-[#1A1A1A] dark:text-white">{business.address || "주소 정보 없음"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
                  {business.phone ? (
                    <button
                      onClick={callPhone}
                      className="text-[#1A1A1A] dark:text-white underline"
                      data-testid="button-call"
                    >
                      {business.phone}
                    </button>
                  ) : (
                    <span className="text-[#999999]">전화번호 정보 없음</span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
                  {business.businessHours?.weekday ? (
                    <div>
                      <p className="text-[#1A1A1A] dark:text-white">평일: {business.businessHours.weekday}</p>
                      {business.businessHours.weekend && (
                        <p className="text-[#1A1A1A] dark:text-white">주말: {business.businessHours.weekend}</p>
                      )}
                      {business.businessHours.holiday && (
                        <p className="text-[#1A1A1A] dark:text-white">휴일: {business.businessHours.holiday}</p>
                      )}
                    </div>
                  ) : (
                    <span className="text-[#999999]">영업시간 정보 없음</span>
                  )}
                </div>
              </div>
              
              <div className="flex gap-2 mt-4 pt-4 border-t border-[#E0E0E0] dark:border-[#333]">
                <button
                  onClick={business.mapUrl ? openMap : undefined}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold ${
                    business.mapUrl ? 'text-white' : 'text-[#999999] bg-[#E5E5E5] dark:bg-[#333] cursor-not-allowed'
                  }`}
                  style={business.mapUrl ? { backgroundColor: primaryColor } : undefined}
                  disabled={!business.mapUrl}
                  data-testid="button-map"
                >
                  <MapPin className="w-5 h-5" />
                  지도 보기
                </button>
                <button
                  onClick={business.kakaoUrl ? openKakao : undefined}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold ${
                    business.kakaoUrl ? '' : 'text-[#999999] bg-[#E5E5E5] dark:bg-[#333] cursor-not-allowed'
                  }`}
                  style={business.kakaoUrl ? { backgroundColor: "#FEE500", color: "#1A1A1A" } : undefined}
                  disabled={!business.kakaoUrl}
                  data-testid="button-kakao"
                >
                  <MessageSquare className="w-5 h-5" />
                  카카오톡
                </button>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-4 shadow-sm">
            <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-2">
              <Tag className="w-5 h-5" style={{ color: primaryColor }} />
              서비스
            </h2>
            {business.services && business.services.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {business.services.map((service, index) => (
                  <span
                    key={index}
                    className="px-3 py-1.5 rounded-full text-sm"
                    style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
                    data-testid={`service-tag-${index}`}
                  >
                    {service}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[#999999] text-sm">서비스 정보 없음</p>
            )}
          </div>

          {business.categoryId !== 'tour-agency' && (
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-4 shadow-sm">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3 flex items-center gap-2">
                <DollarSign className="w-5 h-5" style={{ color: primaryColor }} />
                {business.menuTitle || "메뉴"}
              </h2>
              {business.menuItems && business.menuItems.length > 0 ? (
                <div className="space-y-0">
                  {business.menuItems.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between py-1.5 border-b border-[#E0E0E0] dark:border-[#333] last:border-b-0"
                      data-testid={`menu-item-${index}`}
                    >
                      <span className="text-[#1A1A1A] dark:text-white">{item.name}</span>
                      <span className="font-semibold" style={{ color: primaryColor }}>{item.price}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[#999999] text-sm">메뉴 정보 없음</p>
              )}
            </div>
          )}

          {business.galleryImages && business.galleryImages.length > 0 && (
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-4 shadow-sm">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-white mb-3">갤러리</h2>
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

      <div className="flex gap-3 mx-4 mt-4 pb-5">
        {business.categoryId === 'tour-agency' ? (
          /* 투어여행사: 홈페이지 방문 버튼만 표시 */
          <button
            onClick={() => {
              if (business.website) {
                window.open(business.website, "_blank", "noopener,noreferrer");
              }
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl transition-opacity ${business.website ? 'hover:opacity-80' : 'opacity-50 cursor-not-allowed'}`}
            style={{ backgroundColor: primaryColor }}
            disabled={!business.website}
            data-testid="button-website-bottom"
          >
            <Globe className="w-5 h-5 text-white" />
            <span className="text-sm font-semibold text-white">여행사로 이동</span>
          </button>
        ) : (
          <>
            {(["restaurant", "vn-restaurant", "cafe", "cafe-bakery", "cafe-dessert", "cafe-bingsu", "cafe-fruit", "vn-cafe", "vn-cafe-bakery", "vn-cafe-cake", "vn-cafe-local"].includes(business.categoryId)) ? (
              <button
                onClick={() => {
                  if (business.deliverykUrl) {
                    window.open(business.deliverykUrl, "_blank", "noopener,noreferrer");
                  }
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl transition-opacity ${business.deliverykUrl ? 'hover:opacity-80' : 'opacity-50 cursor-not-allowed'}`}
                style={{ backgroundColor: "#1a237e" }}
                disabled={!business.deliverykUrl}
                data-testid="button-deliveryk-bottom"
              >
                <FaMotorcycle size={18} color="white" />
                <span className="text-sm font-bold text-white">배달K</span>
              </button>
            ) : (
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
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl transition-opacity hover:opacity-80"
                style={{ backgroundColor: "#1a237e" }}
                data-testid="button-reservation-bottom"
              >
                <CalendarPlus className="w-5 h-5 text-white" />
                <span className="text-sm font-semibold text-white">예약문의</span>
              </button>
            )}

            <button 
              onClick={business.kakaoUrl ? openKakao : undefined}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl transition-opacity ${business.kakaoUrl ? 'hover:opacity-80' : 'opacity-50 cursor-not-allowed'}`}
              style={{ backgroundColor: "#FEE500" }}
              disabled={!business.kakaoUrl}
              data-testid="button-kakao-bottom"
            >
              <MessageSquare className="w-5 h-5 text-[#3C1E1E] fill-[#3C1E1E]" />
              <span className="text-sm font-semibold text-[#3C1E1E]">카톡문의</span>
            </button>

            <button
              onClick={business.mapUrl ? openMap : undefined}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl transition-opacity ${business.mapUrl ? 'hover:opacity-80' : 'opacity-50 cursor-not-allowed'}`}
              style={{ backgroundColor: primaryColor }}
              disabled={!business.mapUrl}
              data-testid="button-map-bottom"
            >
              <MapPin className="w-5 h-5 text-white" />
              <span className="text-sm font-semibold text-white">위치보기</span>
            </button>
          </>
        )}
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

      <BottomTabNav />
    </div>
  );
}
