import { useState, useEffect, useRef, useMemo, memo, useCallback } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Building2, Heart, MapPin, Sparkles, Utensils, Scissors, Coffee, Flame, ShoppingCart, Building, Hotel, Flag, Gift, ShoppingBag, Wine, MessageCircle, Mic, Waves, Bike, Phone, Globe, Clock, ChevronLeft, ChevronDown, ChevronUp, ChevronRight, Car, Eye, Music, X, LayoutGrid, Coins, Navigation, Loader2, Map, List, Search, AlertCircle, CalendarPlus, Smartphone, GraduationCap, Stethoscope, Plane, Dumbbell, Landmark, Youtube, Users, Store } from "lucide-react";
import { FaMotorcycle } from "react-icons/fa";
import { ReservationModal, type AffiliateBusiness } from "@/components/reservation-modal";
import { Button } from "@/components/ui/button";
import { apiRequest, queryClient as qc } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useSavedItems } from "@/hooks/use-saved-items";
import { useBusinessStatus } from "@/hooks/use-business-status";
import { getBusinessStatus } from "@/lib/business-hours";
import { parseSearchQuery, EXAMPLE_QUERIES, type ParsedSearchQuery } from "@/lib/search-parser";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { convertKakaoEmoticons } from "@/lib/kakao-emoticons";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

const koreanIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const vietnameseIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const userLocationIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const CATEGORY_ID_KO: Record<string, string> = {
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
  "bar": "주점/포차",
  "bar-jujum": "주점",
  "bar-pocha": "포차",
  "karaoke": "노래방",
  "club": "클럽",
  "pharmacy": "약국",
  "waterpark": "워터파크",
  "tailor": "맞춤옷",
  "laundry": "세탁",
  "travel": "여행사",
  "tour-agency": "투어여행사",
  "beauty": "뷰티",
  "youtuber": "달랏 유튜버",
  "youtube": "유튜브 채널",
  "navercafe": "네이버카페",
  "vn-massage": "마사지",
  "vn-restaurant": "식당",
  "vn-restaurant-pho": "쌀국수/면요리",
  "vn-restaurant-traditional": "전통 베트남요리",
  "vn-restaurant-seafood": "해산물",
  "vn-restaurant-banhxeo": "반쎄오",
  "vn-restaurant-homestyle": "베트남가정식",
  "vn-restaurant-banhmi": "반미",
  "vn-restaurant-bunjja": "분짜",
  "vn-restaurant-pizza": "피자/햄버거",
  "vn-restaurant-steak": "스테이크",
  "pho": "쌀국수/면요리",
  "traditional": "전통 베트남요리",
  "seafood": "해산물",
  "banhxeo": "반쎄오",
  "homestyle": "베트남가정식",
  "banhmi": "반미",
  "bunjja": "분짜",
  "pizza": "피자/햄버거",
  "steak": "스테이크",
  "vn-cafe": "카페",
  "vn-hotel": "호텔",
  "vn-exchange": "환전소",
  "vn-guide": "통역/가이드",
  "vn-guide-interpreter": "통역",
  "vn-guide-guide": "가이드",
  "vn-bar": "주점/포차",
  "vn-barbershop": "이발관/미용실",
  "vn-clinic": "약국/의원",
  "vn-club": "클럽",
  "vn-electronics": "전자제품",
  "vn-golf": "골프",
  "vn-imitation": "명품스타일샵",
  "vn-karaoke": "가라오케/노래방",
  "vn-language": "언어학원",
  "vn-market": "시장",
  "vn-mart": "마트",
  "vn-motorbike": "바이크렌탈",
  "vn-realestate": "부동산",
  "vn-sauna": "사우나",
  "vn-souvenir": "기념품샵",
  "vn-sports": "스포츠/피트니스",
  "vn-talkingbar": "토킹바",
  "vn-visarun": "교통/비자런",
  "vn-visarun-transport": "교통편 예약",
  "vn-visarun-service": "비자런 서비스",
  "vn-electronics-sim": "유심구입",
  // vn-* 서브카테고리 전체 ID — DB categories 테이블 기준 (영문 raw ID 방지)
  "vn-massage-foot": "발마사지",
  "vn-massage-local": "로컬스파",
  "vn-massage-men": "남성전문 마사지샵",
  "vn-massage-skin": "피부마사지",
  "vn-massage-waxing": "왁싱/제모",
  "vn-bar-beach": "비치바",
  "vn-bar-jujum": "주점",
  "vn-bar-live": "Live Music Bar",
  "vn-bar-pub": "Bar/Pub",
  "vn-bar-rooftop": "루프탑바",
  "vn-barbershop-combo": "콤보 이발관",
  "vn-barbershop-cut": "커트 전문",
  "vn-cafe-bakery": "베이커리 카페",
  "vn-cafe-brunch": "브런치카페",
  "vn-cafe-cake": "케이크샵",
  "vn-cafe-convent": "수녀원 카페",
  "vn-cafe-coworking": "코워킹스페이스",
  "vn-cafe-emotional": "감성카페",
  "vn-cafe-franchise": "프랜차이즈",
  "vn-cafe-fruit": "과일디저트",
  "vn-cafe-garden": "정원카페",
  "vn-cafe-juice": "쥬스샵",
  "vn-cafe-local": "로컬카페",
  "vn-cafe-modern": "모던카페",
  "vn-cafe-specialty": "스페셜티",
  "vn-clinic-hospital": "종합병원",
  "vn-clinic-prescription": "조제약국",
  "vn-clinic-shopping": "약쇼핑",
  "vn-club-band": "밴드공연 클럽",
  "vn-club-edm": "EDM/DJ클럽",
  "vn-electronics-apple": "애플케어/수리",
  "vn-electronics-appliance": "전자제품 대형마트",
  "vn-electronics-mall": "종합 전자상가",
  "vn-electronics-phone": "휴대폰 판매",
  "vn-electronics-repair": "핸드폰/컴퓨터 수리",
  "vn-electronics-samsung": "삼성 AS센터",
  "vn-exchange-dragon-bridge": "용다리 인근",
  "vn-exchange-hanmarket": "한시장 인근",
  "vn-golf-course": "골프장",
  "vn-golf-indoor": "골프연습장",
  "vn-hotel-0.5": "0.5박 호텔",
  "vn-hotel-3star": "3성급 호텔",
  "vn-hotel-4star": "4성급 호텔",
  "vn-hotel-5star": "5성급 호텔",
  "vn-karaoke-karaoke": "가라오케",
  "vn-karaoke-local": "로컬 노래방",
  "vn-korean-baekban": "한정식/백반",
  "vn-korean-bunsik": "분식",
  "vn-korean-chinese": "중식",
  "vn-korean-donkatsu": "돈까스",
  "vn-korean-etc": "기타",
  "vn-korean-jokbal": "족발/보쌈",
  "vn-korean-meat": "삼겹살/고기",
  "vn-korean-pocha": "포차",
  "vn-korean-sashimi": "횟집",
  "vn-korean-soup": "탕/국물",
  "vn-language-academy": "학원",
  "vn-language-university": "대학교 어학원",
  "vn-market-fish": "수산시장",
  "vn-market-night": "야시장",
  "vn-market-traditional": "재래시장",
  "vn-market-used": "중고물품",
  "vn-market-wholesale": "도매시장",
  "vn-mart-franchise": "프랜차이즈 편의점",
  "vn-mart-large": "대형마트",
  "vn-mart-local": "로컬편의점",
  "vn-mart-mall": "백화점/쇼핑몰",
  "vn-mart-medium": "중형마트",
  "vn-mart-misc": "생활용품점",
  "vn-motorbike-electric": "전기오토바이",
  "vn-motorbike-gas": "오토바이",
  "vn-poolvilla-group": "단체 풀빌라",
  "vn-poolvilla-private": "프라이빗 풀빌라",
  "vn-realestate-agent": "부동산 중개인",
  "vn-realestate-office": "부동산업소",
  "vn-rentcar-korean-driver": "한국어가능기사",
  "vn-rentcar-vietnamese-driver": "베트남어기사",
  "vn-resort": "리조트",
  "vn-restaurant-chao": "죽집",
  "vn-restaurant-comtam": "껌땀",
  "vn-restaurant-korean": "한식",
  "vn-sauna-general": "사우나",
  "vn-sauna-jjimjilbang": "찜질방",
  "vn-souvenir-crocs": "크록스",
  "vn-souvenir-outdoor": "아웃도어용품",
  "vn-souvenir-shoes": "신발",
  "vn-sports-archery": "실내양궁",
  "vn-sports-badminton": "배드민턴",
  "vn-sports-billiards": "당구장",
  "vn-sports-bowling": "볼링장",
  "vn-sports-cinema": "영화관",
  "vn-sports-gym": "헬스클럽",
  "vn-sports-paddleboard": "패들보드(SUP)",
  "vn-sports-pickleball": "피클볼",
  "vn-sports-shooting": "실내사격장",
  "vn-sports-swimming": "수영장",
  "vn-sports-tabletennis": "탁구장",
  "vn-sports-tennis": "테니스",
  "vn-talkingbar-local": "토킹바",
  "vn-apartment": "아파트",
  "interpreter": "통역",
  "guide": "가이드",
  "korean": "한식",
  "chinese": "중식",
  "japanese": "일식",
  "snack": "분식",
  "vietnamese": "베트남식",
  "bbq": "고깃집/BBQ",
  "chicken": "치킨",
  "nightfood": "야식",
  "banchan": "반찬/김치",
  "imitation": "명품스타일샵",
  "souvenir": "기념품샵",
  "shop": "기념품샵",
};

// 썸네일 URL 생성 헬퍼 함수
function getThumbnailUrl(imageUrl: string | undefined): string {
  if (!imageUrl) return "";
  if (!imageUrl.includes("/objects/uploads/")) return imageUrl;
  
  // Check if URL has a file extension
  const hasExtension = /\.[^./]+$/.test(imageUrl);
  
  if (hasExtension) {
    // Has extension: image.jpg -> image_thumb.jpg
    return imageUrl.replace(/(\.[^.]+)$/, "_thumb$1");
  } else {
    // No extension (UUID only): /objects/uploads/abc123 -> /objects/uploads/abc123_thumb
    return `${imageUrl}_thumb`;
  }
}

// 썸네일이 없으면 원본으로 폴백하는 이미지 컴포넌트
function OptimizedImage({ 
  src, 
  alt, 
  className,
  fallbackSrc,
  onClick
}: { 
  src: string; 
  alt: string; 
  className?: string;
  fallbackSrc?: string;
  onClick?: () => void;
}) {
  const thumbnailUrl = getThumbnailUrl(src);
  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget;
    // 썸네일 로드 실패 시 원본으로 폴백
    if (target.src !== src) {
      target.src = src;
    } else if (fallbackSrc && target.src !== fallbackSrc) {
      target.src = fallbackSrc;
    }
  };
  
  return (
    <img 
      src={thumbnailUrl || src}
      alt={alt}
      className={className}
      onError={handleError}
      onClick={onClick}
      loading="lazy"
      decoding="async"
    />
  );
}

// 하트 버튼 컴포넌트 - 메모이제이션으로 부모 리렌더링 시에도 불필요한 업데이트 방지
const FavoriteButton = memo(function FavoriteButton({ 
  placeId, 
  placeName, 
  category, 
  image,
  className = ""
}: { 
  placeId: string; 
  placeName: string;
  category: string;
  image?: string;
  className?: string;
}) {
  const { isItemSaved, toggleItem } = useSavedItems();
  // type 없이 itemId만으로 확인 - 기존 restaurant/spot 등 다른 type으로 저장된 아이템도 인식
  const isSaved = isItemSaved(placeId);
  
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // type 없이 토글하여 기존 type 상관없이 저장/삭제
    toggleItem(placeId, placeName, "place", { category, image });
  };
  
  return (
    <button
      onClick={handleClick}
      className={className}
      data-testid="button-favorite"
    >
      <Heart 
        className={`w-4 h-4 ${isSaved ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
      />
    </button>
  );
});

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: any[];
  setSearchResults: (results: any[]) => void;
  isSearching: boolean;
  setIsSearching: (searching: boolean) => void;
  parsedSearchInfo: string;
  setParsedSearchInfo: (info: string) => void;
  primaryColor: string;
  onSelectPlace: (place: any) => void;
}

function SearchModal({
  isOpen,
  onClose,
  searchQuery,
  setSearchQuery,
  searchResults,
  setSearchResults,
  isSearching,
  setIsSearching,
  parsedSearchInfo,
  setParsedSearchInfo,
  primaryColor,
  onSelectPlace,
}: SearchModalProps) {
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    
    // Parse the natural language query
    const parsed = parseSearchQuery(searchQuery);
    setParsedSearchInfo(parsed.parsedDescription);
    
    try {
      // Build query params from parsed query
      const params = new URLSearchParams();
      if (parsed.categories.length > 0) params.append('categories', parsed.categories.join(','));
      if (parsed.services.length > 0) params.append('services', parsed.services.join(','));
      if (parsed.menuKeywords.length > 0) params.append('menuKeywords', parsed.menuKeywords.join(','));
      if (parsed.freeTextSearch) params.append('freeTextSearch', parsed.freeTextSearch);
      if (parsed.open24) params.append('open24', 'true');
      if (parsed.openAt) params.append('openAt', parsed.openAt);
      if (parsed.closeAt) params.append('closeAt', parsed.closeAt);
      if (parsed.openNow) params.append('openNow', 'true');
      if (parsed.breakfastAvailable) params.append('breakfastAvailable', 'true');
      
      const response = await fetch(`/api/businesses/search?${params.toString()}`);
      if (!response.ok) throw new Error('Search failed');
      
      const data = await response.json();
      
      // Transform business data to Place format
      const places = data.businesses.map((b: any) => {
        // Parse services
        let servicesArr: string[] = [];
        if (b.services) {
          const svc = typeof b.services === 'string' ? JSON.parse(b.services) : b.services;
          if (Array.isArray(svc)) servicesArr = svc.filter((s: any) => typeof s === 'string' && s.trim());
        }
        
        // Parse menu items
        let menuItems: { name: string; price: string }[] = [];
        if (b.menuItems) {
          const mi = typeof b.menuItems === 'string' ? JSON.parse(b.menuItems) : b.menuItems;
          if (Array.isArray(mi)) {
            menuItems = mi.map((item: any) => ({
              name: String(item?.name || ''),
              price: String(item?.price || ''),
            })).filter(item => item.name);
          }
        }
        
        // Parse gallery images
        let galleryArr: string[] = [];
        if (b.galleryImages) {
          const gi = typeof b.galleryImages === 'string' ? JSON.parse(b.galleryImages) : b.galleryImages;
          if (Array.isArray(gi)) galleryArr = gi.filter((g: any) => typeof g === 'string' && g.trim());
        }
        
        // Parse alerts
        let alertsArr: PlaceAlert[] = [];
        if (b.alerts) {
          const al = typeof b.alerts === 'string' ? JSON.parse(b.alerts) : b.alerts;
          if (Array.isArray(al)) {
            alertsArr = al.map((alert: any) => ({
              id: String(alert?.id || `alert-${Date.now()}`),
              type: ['notice', 'event', 'discount', 'coupon'].includes(alert?.type) ? alert.type : 'notice',
              title: String(alert?.title || ''),
              message: alert?.message ? String(alert.message) : undefined,
              details: alert?.details ? String(alert.details) : undefined,
              isActive: Boolean(alert?.isActive ?? true),
              discountRate: alert?.discountRate ? String(alert.discountRate) : undefined,
            })).filter((a: PlaceAlert) => a.title);
          }
        }
        
        // Parse business hours for display
        let hoursStr = '';
        if (b.businessHours) {
          const bh = typeof b.businessHours === 'string' ? JSON.parse(b.businessHours) : b.businessHours;
          if (typeof bh === 'object' && bh !== null) {
            const parts: string[] = [];
            if (bh.weekday) {
              const label = bh.weekday.trim().startsWith('매일') ? '' : '평일: ';
              parts.push(`${label}${bh.weekday}`);
            }
            if (bh.weekend) parts.push(`주말: ${bh.weekend}`);
            if (bh.breakTime) parts.push(`브레이크: ${bh.breakTime}`);
            if (bh.holiday) parts.push(`휴무: ${bh.holiday}`);
            if (parts.length === 0 && bh.text) parts.push(bh.text);
            hoursStr = parts.join(' | ');
          }
        }
        
        const categoryId = b.categoryId || '';
        const fallbackImage = getCategoryFallbackImage(categoryId, b.businessOrigin);
        
        return {
          id: `business-${b.id}`,
          name: b.name,
          category: categoryId,
          subcategory: b.subcategoryId || '',
          rating: 0,
          reviews: '',
          description: b.description || '',
          address: b.address || '',
          mapUrl: b.mapUrl || '',
          phone: b.phone,
          website: b.website,
          hours: hoursStr,
          kakaoUrl: b.kakaoUrl,
          deliverykUrl: (b as any).deliverykUrl || undefined,
          images: (b.mainImage && !b.mainImage.startsWith('/category-images/')) ? [b.mainImage] : [fallbackImage],
          mainImage: (b.mainImage && !b.mainImage.startsWith('/category-images/')) ? b.mainImage : null,
          galleryImages: galleryArr.length > 0 ? galleryArr : undefined,
          services: servicesArr.length > 0 ? servicesArr : undefined,
          menu: menuItems.length > 0 ? menuItems : undefined,
          menuTitle: b.menuTitle || undefined,
          alerts: alertsArr.length > 0 ? alertsArr : undefined,
          latitude: b.latitude,
          longitude: b.longitude,
          shortId: (b as any).shortId ?? undefined,
          businessOrigin: b.businessOrigin,
          businessHours: b.businessHours ? (typeof b.businessHours === 'string' ? JSON.parse(b.businessHours) : b.businessHours) : undefined,
        };
      });
      
      setSearchResults(places);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-8 px-4">
      <div className="w-full max-w-lg bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-2xl max-h-[85vh] overflow-hidden flex flex-col animate-in slide-in-from-top duration-300">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
              <Search className="w-5 h-5" style={{ color: primaryColor }} />
              상세검색
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center"
              data-testid="button-close-search"
            >
              <X className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
          
          <div className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="예: 24시간 마사지, 새벽 4시까지 포차..."
              className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-[#ECEDEE] placeholder-gray-400 focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': primaryColor } as any}
              data-testid="input-search-query"
            />
            <Button
              onClick={handleSearch}
              disabled={isSearching || !searchQuery.trim()}
              className="px-4 rounded-xl border-0"
              style={{ backgroundColor: primaryColor }}
              data-testid="button-search"
            >
              {isSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            </Button>
          </div>
          
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          {!searchQuery && !parsedSearchInfo && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">검색 예시:</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_QUERIES.map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSearchQuery(example);
                    }}
                    className="px-3 py-2 text-sm rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors border-0"
                    data-testid={`example-query-${idx}`}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Categories removed as requested */}
          
          {isSearching && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          )}
          
          {!isSearching && searchResults.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                검색 결과: {searchResults.length}곳
              </p>
              {searchResults.map((place) => (
                <button
                  key={place.id}
                  onClick={() => onSelectPlace(place)}
                  className="w-full p-4 rounded-xl bg-gray-50 dark:bg-[#1A1A1A] hover:bg-gray-100 dark:hover:bg-[#333] transition-colors text-left flex gap-3"
                  data-testid={`search-result-${place.id}`}
                >
                  <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200 dark:bg-gray-700">
                    {(place.mainImage || place.images?.[0]) && (
                      <OptimizedImage
                        src={place.mainImage || place.images?.[0]}
                        alt={place.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <img
                      src={place.businessOrigin === 'korean' 
                        ? 'https://flagcdn.com/w20/kr.png'
                        : 'https://flagcdn.com/w20/vn.png'}
                      alt={place.businessOrigin === 'korean' ? '한인업소' : '베트남업소'}
                      className="absolute bottom-0.5 right-0.5 w-5 h-auto rounded-sm shadow-sm"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                      {place.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {place.address || convertKakaoEmoticons(place.description)}
                    </p>
                    {(place.businessHours?.weekday || place.businessHours?.text) && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {place.businessHours.weekday || place.businessHours.text}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
          
          {!isSearching && parsedSearchInfo && searchResults.length === 0 && (
            <div className="text-center py-12">
              <Search className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">
                검색 결과가 없습니다.
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                다른 검색어로 시도해보세요.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MapCenterUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 16);
  }, [center, map]);
  return null;
}

interface DBCategory {
  id: string;
  name: string;
  icon: string | null;
  parentId: string | null;
  level: number;
  sortOrder: number;
  isActive: boolean;
  children?: DBCategory[];
}

interface Category {
  id: string;
  name: string;
  icon: string;
  subcategories: Subcategory[];
}

interface Subcategory {
  id: string;
  name: string;
  hasSubcategories?: boolean;
  subSubcategories?: string[];
  children?: DBCategory[];
}

interface PlaceAlert {
  id: string;
  type: "notice" | "event" | "discount" | "coupon";
  title: string;
  message?: string;
  details?: string;
  linkLabel?: string;
  linkUrl?: string;
  isActive: boolean;
  discountRate?: string;
}

const DiscountCard = ({ placeName, discountRate }: { placeName: string; discountRate: string }) => {
  return (
    <div 
      className="relative mt-4 select-none"
      style={{ 
        WebkitUserSelect: 'none',
        userSelect: 'none',
        WebkitTouchCallout: 'none',
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div 
        className="relative overflow-hidden rounded-2xl shadow-lg flex"
        style={{
          background: 'linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 50%, #FFE4E1 100%)',
          minHeight: '160px',
        }}
      >
        {/* 왼쪽 보라색 탭 - 쿠폰 톱니 효과 */}
        <div 
          className="relative flex items-center justify-center shrink-0"
          style={{ 
            width: '50px',
            background: '#6B46C1',
          }}
        >
          {/* 톱니바퀴 효과 (오른쪽 가장자리) */}
          <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-around">
            {[...Array(8)].map((_, i) => (
              <div 
                key={i} 
                className="w-3 h-3 rounded-full"
                style={{ 
                  background: 'linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 50%, #FFE4E1 100%)',
                  marginRight: '-6px',
                }}
              />
            ))}
          </div>
          {/* 세로 텍스트 */}
          <span 
            className="text-white text-sm font-bold tracking-widest"
            style={{ 
              writingMode: 'vertical-rl',
              textOrientation: 'mixed',
              transform: 'rotate(180deg)',
            }}
          >
            DISCOUNT
          </span>
        </div>
        
        {/* 오른쪽 흰색 카드 영역 */}
        <div className="flex-1 bg-white dark:bg-[#2A2C2E] m-2 ml-4 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <p className="text-[#666666] dark:text-[#BBBBBB] text-xs font-medium">신짜오달랏 회원 할인</p>
            <h3 className="text-[#1A1A1A] dark:text-[#ECEDEE] text-base font-bold mt-1 truncate">{placeName}</h3>
          </div>
          
          <div className="my-2">
            <div className="flex items-baseline gap-1">
              <span className="text-[#6B46C1] text-3xl font-black">{discountRate}</span>
              <span className="text-[#6B46C1] text-lg font-bold">OFF</span>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <p className="text-[#999999] text-[10px]">사장님 감사합니다~</p>
            <div className="flex items-center gap-1 bg-[#6B46C1]/10 rounded-full px-2 py-0.5">
              <span className="text-[#6B46C1] text-[10px] font-bold">XinChào</span>
              <span className="text-[#6B46C1]/70 text-[10px]">달랏</span>
            </div>
          </div>
        </div>
      </div>
      <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 mt-2">
        * 결제 전 화면을 보여주세요 (캡처 불가)
      </p>
    </div>
  );
};

// PlaceDetailView props interface
interface PlaceDetailViewProps {
  place: Place;
  onClose: () => void;
  categories: any[];
  setLightboxImages: (images: string[]) => void;
  setLightboxIndex: (index: number) => void;
  setLightboxImage: (image: string | null) => void;
  partnerId?: string | null;
}

// PlaceDetailView를 Places 외부에 정의하여 불필요한 리마운트 방지
const PlaceDetailView = memo(function PlaceDetailView({ 
  place, 
  onClose, 
  categories,
  setLightboxImages,
  setLightboxIndex,
  setLightboxImage,
  partnerId,
}: PlaceDetailViewProps) {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { user } = useAuth();
  const businessStatus = useBusinessStatus(place.businessHours);
  // place.category 또는 place.categoryId 둘 다 확인 (API 원본 객체 대응)
  const placeCategory = place.category || (place as any).categoryId || '';
  const isTourAgency = placeCategory === 'tour-agency';
  const isTransportBooking = place.subcategory === 'vn-visarun-transport' || (place as any).subcategoryId === 'vn-visarun-transport';
  const [expandedAlerts, setExpandedAlerts] = useState<string[]>([]);
  const [isReservationModalOpen, setIsReservationModalOpen] = useState(false);
  const [showAffiliateEdit, setShowAffiliateEdit] = useState(false);
  const [bizSearchQuery, setBizSearchQuery] = useState("");

  const isAdmin = user?.role === "admin" || user?.role === "subadmin";
  const isYoutuberOwner = place.category === "youtuber" && (user?.id === place.userId || isAdmin);

  const { data: affiliateBusinesses = [], refetch: refetchAffiliates } = useQuery<AffiliateBusiness[]>({
    queryKey: ["/api/businesses", place.id, "affiliates"],
    queryFn: () => fetch(`/api/businesses/${place.id}/affiliates`).then(r => r.json()),
    enabled: place.category === "youtuber",
    staleTime: 60000,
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
      apiRequest("PATCH", `/api/businesses/${place.id}/affiliates`, { affiliateBusinessIds: ids }),
    onSuccess: () => {
      refetchAffiliates();
      qc.invalidateQueries({ queryKey: ["/api/businesses", place.id, "affiliates"] });
    },
  });

  // Helper functions
  const currentCategoryForDetail = (categoryId: string) => {
    return categories.find(c => c.id === categoryId);
  };

  const categoryInfo = currentCategoryForDetail(place.category);
  const subcategoryName = categoryInfo?.subcategories?.find((s: any) => s.id === place.subcategory || s.fullId === place.subcategory)?.name || CATEGORY_ID_KO[place.subcategory] || CATEGORY_ID_KO[place.category] || place.subcategory;
  const activeAlerts = (place.alerts?.filter(a => a.isActive) || []).sort((a, b) => {
    const order: Record<string, number> = { notice: 0, event: 1, discount: 2, coupon: 3 };
    return (order[a.type] ?? 4) - (order[b.type] ?? 4);
  });

  const getAlertTypeStyle = (type: string) => {
    switch (type) {
      case "notice":
        return { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-300", label: "공지" };
      case "event":
        return { bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-700 dark:text-purple-300", label: "이벤트" };
      case "discount":
        return { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-700 dark:text-red-300", label: "할인" };
      case "coupon":
        return { bg: "bg-green-100 dark:bg-green-900/30", text: "text-green-700 dark:text-green-300", label: "쿠폰" };
      default:
        return { bg: "bg-gray-100 dark:bg-gray-800", text: "text-gray-700 dark:text-gray-300", label: "알림" };
    }
  };

  const trackPlaceInteraction = useCallback((eventType: string) => {
    if (!place.id) return;
    fetch(`/api/businesses/${place.id}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType }),
    }).catch(() => {});
  }, [place.id]);

  const hasTrackedView = useRef(false);
  useEffect(() => {
    if (place.id && !hasTrackedView.current) {
      hasTrackedView.current = true;
      trackPlaceInteraction("detail_view");
    }
  }, [place.id, trackPlaceInteraction]);

  const openLink = (url: string) => {
    trackPlaceInteraction("kakao_click");
    window.open(url, '_blank');
  };

  const openGoogleMaps = (mapUrl: string) => {
    trackPlaceInteraction("map_click");
    window.open(mapUrl, '_blank');
  };

  const openGrabApp = () => {
    const addressToCopy = place.address || place.name;
    
    // 주소를 클립보드에 복사
    if (navigator.clipboard) {
      navigator.clipboard.writeText(addressToCopy).catch(() => {});
    } else {
      try {
        const el = document.createElement('textarea');
        el.value = addressToCopy;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      } catch {}
    }
    
    toast({
      title: "📋 주소가 복사되었습니다",
      description: "Grab 앱에서 목적지 검색창에 붙여넣기 하세요",
      duration: 4000,
    });

    // Grab 딥링크로 앱 실행 (GPS 좌표 우선, 없으면 주소 검색)
    setTimeout(() => {
      if (place.latitude && place.longitude) {
        const grabDeepLink = `grab://open?screenType=BOOKING&dropoffLatLng=${place.latitude},${place.longitude}&dropoffAddress=${encodeURIComponent(addressToCopy)}`;
        window.location.href = grabDeepLink;
      } else {
        const grabDeepLink = `grab://open?screenType=BOOKING&dropoffAddress=${encodeURIComponent(addressToCopy)}`;
        window.location.href = grabDeepLink;
      }
    }, 300);
  };

  const toggleAlert = (alertId: string) => {
    setExpandedAlerts(prev => 
      prev.includes(alertId) 
        ? prev.filter(id => id !== alertId)
        : [...prev, alertId]
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#E8E8E8] dark:bg-[#1A1A1A] animate-in fade-in duration-300">
      <div className="h-full w-full overflow-y-auto">
        <div className="relative min-h-full">
          <div className="relative w-full" style={{ aspectRatio: '3 / 1.95' }}>
            {place.category === 'youtuber' && !place.mainImage ? (
              <div className="w-full h-full bg-[#F5F5F5] dark:bg-[#2A2A2A] flex items-center justify-center">
                <svg viewBox="0 0 68 48" className="w-1/3 max-w-[160px]" fill="none">
                  <rect width="68" height="48" rx="14" fill="#FF0000"/>
                  <path d="M45 24L27 14V34L45 24Z" fill="white"/>
                </svg>
              </div>
            ) : (
              <img 
                src={place.mainImage || place.images?.[0] || getCategoryFallbackImage(place.category, place.businessOrigin)}
                alt={place.name}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
            
            {businessStatus.status === 'break' && (
              <div className="absolute inset-0 bg-amber-900/40 flex items-center justify-center z-[5]" data-testid="status-overlay-break">
                <div className="bg-amber-800/80 border border-amber-500/40 px-5 py-4 rounded-xl text-center max-w-[85%]">
                  <Coffee className="w-7 h-7 text-amber-300 mx-auto mb-2" />
                  <p className="text-amber-100 text-base font-medium leading-relaxed whitespace-pre-line" data-testid="status-message">
                    {businessStatus.message}
                  </p>
                </div>
              </div>
            )}

            {businessStatus.status !== 'open' && businessStatus.status !== 'break' && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-[5]" data-testid="status-overlay">
                <div className="bg-black/70 px-5 py-4 rounded-xl text-center max-w-[85%]">
                  <Clock className="w-7 h-7 text-white mx-auto mb-2" />
                  <p className="text-white text-base font-medium leading-relaxed whitespace-pre-line" data-testid="status-message">
                    {businessStatus.message}
                  </p>
                </div>
              </div>
            )}
            
            <button
              onClick={onClose}
              className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center z-10"
              data-testid="button-close-detail"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>
            <FavoriteButton
              placeId={place.id}
              placeName={place.name}
              category={place.category}
              image={place.mainImage || place.galleryImages?.[0] || place.images?.[0]}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center z-10"
            />
          </div>

          <div className="relative -mt-6 mx-3 bg-white dark:bg-[#2A2C2E] rounded-3xl shadow-2xl pb-6 z-10">
            <div className="p-5 space-y-5">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{place.name}</h2>
                  {place.category === 'youtuber' && place.phone && (
                    <div className="flex items-center gap-1 bg-[#FF0000] text-white text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0">
                      <Youtube className="w-3 h-3" />
                      {place.phone.replace('구독자 ', '')}
                    </div>
                  )}
                </div>
                <p className="text-xs text-[#999999] dark:text-[#888888] mt-0.5">{subcategoryName}</p>
                <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-3 leading-relaxed">{place.description}</p>
              </div>

              {place.galleryImages && place.galleryImages.length > 0 && (
                <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
                  {place.galleryImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setLightboxImages(place.galleryImages!);
                        setLightboxIndex(idx);
                        setLightboxImage(img);
                      }}
                      className="flex-shrink-0 w-20 h-20 rounded-md overflow-hidden"
                      data-testid={`gallery-image-${idx}`}
                    >
                      <OptimizedImage src={img} alt={`사진 ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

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
                      const hasExpandableContent = alert.message && alert.message.length > 30;
                      const hasDetails = alert.details || alert.linkUrl;
                      const hasDiscountCard = (alert.type === 'discount' || alert.type === 'coupon') && alert.discountRate;
                      const canExpand = hasExpandableContent || hasDetails || hasDiscountCard;
                      
                      return (
                        <div key={alert.id} className={`${style.bg} rounded-xl overflow-hidden`}>
                          <button
                            onClick={() => canExpand && toggleAlert(alert.id)}
                            className={`w-full p-3 text-left ${canExpand ? 'cursor-pointer' : 'cursor-default'}`}
                            data-testid={`alert-toggle-${alert.id}`}
                          >
                            <div className="flex items-start gap-2">
                              <span className={`text-[10px] px-2 py-0.5 rounded-full ${style.text} font-medium border border-current shrink-0`}>
                                {style.label}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <p className={`text-sm font-medium ${style.text}`}>{alert.title}</p>
                                  {canExpand && (
                                    isExpanded 
                                      ? <ChevronUp className={`w-4 h-4 ${style.text} shrink-0`} />
                                      : <ChevronDown className={`w-4 h-4 ${style.text} shrink-0`} />
                                  )}
                                </div>
                                {alert.message && (
                                  <p className={`text-xs ${style.text} opacity-80 mt-1 ${!isExpanded ? 'line-clamp-1' : 'whitespace-pre-line'}`}>{alert.message}</p>
                                )}
                              </div>
                            </div>
                          </button>
                          
                          {isExpanded && (hasDetails || alert.type === 'discount' || alert.type === 'coupon') && (
                            <div className="px-3 pb-3 pt-0">
                              <div className="border-t border-current/10 pt-3">
                                {alert.details && (
                                  <p className={`text-xs ${style.text} opacity-70 leading-relaxed whitespace-pre-line`}>{alert.details}</p>
                                )}
                                {(alert.type === 'discount' || alert.type === 'coupon') && alert.discountRate && (
                                  <DiscountCard placeName={place.name} discountRate={alert.discountRate} />
                                )}
                                {alert.linkUrl && alert.linkLabel && (
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openLink(alert.linkUrl!);
                                    }}
                                    className={`text-xs ${style.text} underline mt-3 font-medium`}
                                  >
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

              {place.category === 'youtuber' ? (
                <>
                  {place.services && place.services.length > 0 && (
                    <div>
                      <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                        유튜브 주제
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {place.services.map((service, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E0E0E0] dark:border-[#444444] text-[#666666] dark:text-[#BBBBBB] bg-[#F8F9FA] dark:bg-[#333333]"
                          >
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
                      {place.kakaoUrl && (
                        <div className="flex items-center gap-3 py-2">
                          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z" /></svg>
                          <a href={place.kakaoUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium underline" style={{ color: primaryColor }} data-testid="link-kakao-group">
                            카카오톡 오픈채팅
                          </a>
                        </div>
                      )}
                      {!place.kakaoUrl && (
                        <p className="text-sm text-[#999999]">링크 정보 준비 중</p>
                      )}
                    </div>
                  </div>

                  {/* 제휴업체 섹션 */}
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      제휴업체
                    </h3>
                    {affiliateBusinesses.length > 0 ? (
                      <div className="space-y-2">
                        {affiliateBusinesses.map((biz) => (
                          <div key={biz.id} className="flex items-center gap-3 p-3 bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl border border-[#E8E8E8] dark:border-[#333333]">
                            <div className="w-10 h-10 rounded-lg bg-[#E8E8E8] dark:bg-[#333333] flex items-center justify-center shrink-0">
                              <Store className="w-5 h-5 text-[#999999]" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] truncate">{biz.name}</p>
                              <p className="text-xs text-[#999999]">{CATEGORY_ID_KO[biz.categoryId || ""] || biz.categoryId}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#999999]">
                        제휴업체 정보 준비 중
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      서비스
                    </h3>
                    {place.services && place.services.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {place.services.map((service, idx) => (
                          <span 
                            key={idx}
                            className="px-3 py-1.5 rounded-full text-xs font-medium border border-[#E0E0E0] dark:border-[#444444] text-[#666666] dark:text-[#BBBBBB] bg-[#F8F9FA] dark:bg-[#333333]"
                          >
                            {service}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#999999]">서비스 정보 없음</p>
                    )}
                  </div>
                  
                  {!isTourAgency && !isTransportBooking && (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      {place.menuTitle || "메뉴 가격표"}
                    </h3>
                    {place.menu && place.menu.length > 0 ? (
                      <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl overflow-hidden">
                        {place.menu.map((item, idx) => (
                          <div 
                            key={idx} 
                            className={`flex justify-between items-center px-4 py-3 ${idx !== place.menu!.length - 1 ? 'border-b border-[#E8E8E8] dark:border-[#333333]' : ''}`}
                          >
                            <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</span>
                            <span className="text-sm font-medium" style={{ color: primaryColor }}>{item.price}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#999999]">메뉴 정보 없음</p>
                    )}
                  </div>
                  )}
                  
                  {(isTourAgency || isTransportBooking) ? (
                    /* 투어여행사/교통편예약: 홈페이지 섹션만 표시 */
                    <div>
                      <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                        홈페이지
                      </h3>
                      <div className="flex items-center gap-3 py-2">
                        <Globe className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                        {place.website ? (
                          <a
                            href={place.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm underline break-all"
                            style={{ color: primaryColor }}
                            data-testid="link-website-tour"
                          >
                            {place.website}
                          </a>
                        ) : (
                          <span className="text-sm text-[#999999]">홈페이지 정보 없음</span>
                        )}
                      </div>
                    </div>
                  ) : (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      위치 및 연락처
                    </h3>
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 py-2">
                        <MapPin className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                        <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] leading-relaxed">{place.address || "주소 정보 없음"}</span>
                      </div>
                      
                      <div className="flex items-center gap-3 py-2">
                        <Clock className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                        <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                          {place.hours ||
                            (place.businessHours?.weekday
                              ? (place.businessHours.weekday.trim().startsWith('매일') ? '' : '평일: ') + place.businessHours.weekday
                              : place.businessHours?.text || "영업시간 정보 없음")}
                        </span>
                      </div>
                      
                      {place.phone && (
                        <div className="flex items-center gap-3 py-2">
                          <Phone className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                          <a href={`tel:${place.phone}`} className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{place.phone}</a>
                        </div>
                      )}
                      
                      {place.website && (
                        <div className="flex items-center gap-3 py-2">
                          {place.website.includes('youtube.com') || place.website.includes('youtu.be') ? (
                            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="#FF0000"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                          ) : (
                            <Globe className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                          )}
                          <a 
                            href={place.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm underline"
                            style={{ color: primaryColor }}
                            data-testid="link-website"
                          >
                            {place.website.includes('youtube.com') || place.website.includes('youtu.be')
                              ? '유튜브 채널 바로가기'
                              : place.website}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  )}
                </>
              )}
              
              <div className="mt-4 pt-4 border-t border-[#E8E8E8] dark:border-[#333] flex gap-2">
                {place.category === 'youtuber' ? (
                  <>
                    <a
                      href={place.website || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex-1 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 no-underline text-white ${!place.website ? 'opacity-50 pointer-events-none' : ''}`}
                      style={{ backgroundColor: '#FF0000' }}
                      data-testid="button-youtube-channel"
                      onClick={() => trackPlaceInteraction("youtube_click")}
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="white"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                      유튜브 채널
                    </a>
                    <button
                      onClick={() => {
                        if (!user) {
                          setLocation("/login");
                          return;
                        }
                        trackPlaceInteraction("reservation_click");
                        setIsReservationModalOpen(true);
                      }}
                      className="flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-1 text-white"
                      style={{ backgroundColor: "#1a237e" }}
                      data-testid="button-affiliate-reservation"
                    >
                      <CalendarPlus className="w-4 h-4" />
                      <span className="tracking-tighter">제휴업체예약</span>
                    </button>
                    <a
                      href={place.kakaoUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 no-underline ${place.kakaoUrl ? '' : 'opacity-50 pointer-events-none'}`}
                      style={{ backgroundColor: '#FEE500', color: '#3A1D1D' }}
                      data-testid="button-kakao-openchat"
                      onClick={() => place.kakaoUrl && trackPlaceInteraction("kakao_click")}
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z"/></svg>
                      오픈채팅
                    </a>
                  </>
                ) : isTransportBooking ? (
                  /* 교통편예약: 홈페이지로 이동 버튼만 표시 */
                  <button
                    onClick={() => {
                      if (place.website) window.open(place.website, "_blank", "noopener,noreferrer");
                    }}
                    className={`flex-1 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 text-white ${place.website ? '' : 'opacity-50 cursor-not-allowed'}`}
                    style={{ backgroundColor: primaryColor }}
                    disabled={!place.website}
                    data-testid="button-transport-website"
                  >
                    <Globe className="w-4 h-4 text-white" />
                    홈페이지로 이동
                  </button>
                ) : isTourAgency ? (
                  /* 투어여행사: 여행사로 이동 버튼만 표시 */
                  <button
                    onClick={() => {
                      if (place.website) window.open(place.website, "_blank", "noopener,noreferrer");
                    }}
                    className={`flex-1 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 text-white ${place.website ? '' : 'opacity-50 cursor-not-allowed'}`}
                    style={{ backgroundColor: primaryColor }}
                    disabled={!place.website}
                    data-testid="button-tour-website"
                  >
                    <Globe className="w-4 h-4 text-white" />
                    여행사로 이동
                  </button>
                ) : (
                  <>
                    {(place.category === "restaurant" || place.category === "vn-restaurant") ? (
                      <button
                        onClick={() => {
                          if (place.deliverykUrl) {
                            window.open(place.deliverykUrl, "_blank", "noopener,noreferrer");
                          }
                        }}
                        className={`flex-1 py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 text-white ${place.deliverykUrl ? '' : 'opacity-50 cursor-not-allowed'}`}
                        style={{ backgroundColor: "#1a237e" }}
                        disabled={!place.deliverykUrl}
                        data-testid="button-deliveryk"
                      >
                        <FaMotorcycle size={16} color="white" />
                        <span className="text-white">배달K</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          if (!user) {
                            setLocation("/login");
                            return;
                          }
                          trackPlaceInteraction("reservation_click");
                          setIsReservationModalOpen(true);
                        }}
                        className="flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 text-white"
                        style={{ backgroundColor: "#1a237e" }}
                        data-testid="button-reservation"
                      >
                        <CalendarPlus className="w-4 h-4" />
                        예약문의
                      </button>
                    )}
                    {(!place.mapUrl && place.kakaoUrl) ? (
                      <a
                        href={place.kakaoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 no-underline"
                        style={{ backgroundColor: '#FEE500', color: '#3A1D1D' }}
                        data-testid="button-kakao-open"
                        onClick={() => trackPlaceInteraction("kakao_click")}
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#3A1D1D"><path d="M12 3C6.477 3 2 6.477 2 10.8c0 2.76 1.77 5.18 4.44 6.6l-.93 3.47a.3.3 0 0 0 .46.32l4.08-2.72c.63.08 1.28.13 1.95.13 5.523 0 10-3.477 10-7.8S17.523 3 12 3z"/></svg>
                        카카오톡 문의
                      </a>
                    ) : (
                      <button
                        onClick={place.mapUrl ? () => openGoogleMaps(place.mapUrl) : undefined}
                        className={`flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 ${
                          place.mapUrl ? 'bg-[#60AFFF] text-white' : 'bg-[#E5E5E5] dark:bg-[#333] text-[#999999] cursor-not-allowed'
                        }`}
                        disabled={!place.mapUrl}
                        data-testid="button-detail-map"
                      >
                        <MapPin className="w-4 h-4" />
                        위치보기
                      </button>
                    )}
                    <button
                      onClick={(place.latitude && place.longitude) || place.address ? openGrabApp : undefined}
                      className={`flex-1 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-center gap-2 ${
                        (place.latitude && place.longitude) || place.address ? 'bg-[#00B14F] text-white' : 'bg-[#E5E5E5] dark:bg-[#333] text-[#999999] cursor-not-allowed'
                      }`}
                      disabled={!((place.latitude && place.longitude) || place.address)}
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
      </div>

      <ReservationModal
        isOpen={isReservationModalOpen}
        onClose={() => setIsReservationModalOpen(false)}
        businessId={place.id}
        businessOwnerId={place.userId || ""}
        businessName={place.name}
        affiliateBusinesses={place.category === "youtuber" && affiliateBusinesses.length > 0 ? affiliateBusinesses : undefined}
        partnerId={partnerId || undefined}
      />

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
                          const newIds = [...(place.affiliateBusinessIds || affiliateBusinesses.map(b => b.id)), biz.id];
                          updateAffiliates.mutate(newIds);
                          setBizSearchQuery("");
                        }}
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#1A1A1A] hover:bg-[#F0F0F0] dark:hover:bg-[#333] text-left"
                      >
                        <Store className="w-4 h-4 text-[#999999] shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] truncate">{biz.name}</p>
                          <p className="text-xs text-[#999999]">{CATEGORY_ID_KO[biz.categoryId] || biz.categoryId}</p>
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
                        <Store className="w-4 h-4 text-[#999999] shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] truncate">{biz.name}</p>
                          <p className="text-xs text-[#999999]">{CATEGORY_ID_KO[biz.categoryId || ""] || biz.categoryId}</p>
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
});

interface Place {
  id: string;
  shortId?: number; // 숫자 단축 ID (한국: 1001~, 베트남: 2001~)
  name: string;
  category: string;
  subcategory: string;
  rating: number;
  reviews: string;
  description: string;
  address: string;
  mapUrl: string;
  phone?: string;
  website?: string;
  hours?: string;
  menu?: { name: string; price: string }[];
  notices?: string[];
  kakaoUrl?: string;
  deliverykUrl?: string;
  grabUrl?: string;
  images?: string[];
  galleryImages?: string[];
  mainImage?: string;
  services?: string[];
  alerts?: PlaceAlert[];
  menuTitle?: string;
  latitude?: number;
  longitude?: number;
  userId?: string;
  affiliateBusinessIds?: string[];
  order?: number;
  isSponsored?: boolean;
  businessOrigin?: 'korean' | 'vietnamese';
  businessHours?: {
    weekday?: string;
    weekend?: string;
    breakTime?: string;
    holiday?: string;
    emergencyClosure?: string;
  };
}

const CATEGORY_ICONS: Record<string, any> = {
  "Sparkles": Sparkles,
  "Utensils": Utensils,
  "Scissors": Scissors,
  "Coffee": Coffee,
  "Flame": Flame,
  "ShoppingCart": ShoppingCart,
  "Building": Building,
  "Hotel": Hotel,
  "Flag": Flag,
  "Gift": Gift,
  "ShoppingBag": ShoppingBag,
  "Wine": Wine,
  "MessageCircle": MessageCircle,
  "Mic": Mic,
  "Waves": Waves,
  "Bike": Bike,
  "Music": Music,
  "Car": Car,
  "Coins": Coins,
  "Smartphone": Smartphone,
  "GraduationCap": GraduationCap,
  "Stethoscope": Stethoscope,
  "Plane": Plane,
  "Dumbbell": Dumbbell,
  "Landmark": Landmark,
  "Youtube": Youtube,
  "Users": Users,
  "Store": Store,
};

const HOTPLACE_ACTION_ICON_STYLES = {
  nearby: "from-sky-400 via-blue-500 to-indigo-500 shadow-blue-500/20",
  partner: "from-violet-400 via-fuchsia-500 to-pink-500 shadow-fuchsia-500/20",
  search: "from-emerald-400 via-teal-500 to-cyan-500 shadow-teal-500/20",
} as const;

function HotplaceActionIcon({
  Icon,
  tone,
  size = "sm",
}: {
  Icon: any;
  tone: keyof typeof HOTPLACE_ACTION_ICON_STYLES;
  size?: "sm" | "md";
}) {
  const boxSize = size === "md" ? "w-8 h-8 rounded-xl" : "w-5 h-5 rounded-lg";
  const iconSize = size === "md" ? "w-4 h-4" : "w-3 h-3";

  return (
    <span
      className={`${boxSize} inline-flex shrink-0 items-center justify-center bg-gradient-to-br ${HOTPLACE_ACTION_ICON_STYLES[tone]} shadow-sm`}
    >
      <Icon className={`${iconSize} text-white`} strokeWidth={2.35} />
    </span>
  );
}

const SAMPLE_IMAGES: Record<string, string> = {
  "massage": "/category-images/massage.jpg",
  "restaurant": "/category-images/restaurant.jpg",
  "barbershop": "/category-images/barbershop.jpg",
  "cafe": "/category-images/cafe.jpeg",
  "sauna": "/category-images/sauna.jpeg",
  "mart": "/category-images/mart.webp",
  "realestate": "/category-images/realestate.jpeg",
  "hotel": "/category-images/hotel.jpg",
  "golf": "/category-images/golf.webp",
  "souvenir": "/category-images/souvenir.jpg",
  "imitation": "/category-images/luxury.jpg",
  "bar": "/category-images/bar.jpg",
  "talkingbar": "/category-images/talkingbar.jpg",
  "karaoke": "/category-images/karaoke.jpeg",
  "poolvilla": "/category-images/poolvilla.jpeg",
  "rentcar": "/category-images/rentcar.jpg",
  "motorbike": "/category-images/motorbike.jpg",
  "exchange": "/category-images/exchange.webp",
  "club": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop",
  "clinic": "/category-images/clinic.jpg",
  "sports": "/sports-images/dalat-phansurf.jpg",
  "bank": "/bank-images/shinhan-bank.jpg",
  "youtuber": "/youtuber-images/youtube-logo.svg",
  "navercafe": "/category-images/navercafe.svg",
  "tour-agency": "/tour-images/tour-agency.jpg",
};

const FLAG_KOREAN = "https://flagcdn.com/w40/kr.png";
const FLAG_VIETNAM = "https://flagcdn.com/w40/vn.png";
const HIDDEN_PARTNER_IDS = new Set(["youtuber-dalatcutie", "youtuber-seodori"]);

const SAMPLE_IMAGES_VN: Record<string, string> = {
  "vn-massage": "/category-images/massage.jpg",
  "vn-restaurant": "/category-images/vn-restaurant.jpg",
  "vn-barbershop": "/category-images/barbershop.jpg",
  "vn-cafe": "/category-images/cafe.jpeg",
  "vn-sauna": "/category-images/sauna.jpeg",
  "vn-mart": "/category-images/mart.webp",
  "vn-realestate": "/category-images/realestate.jpeg",
  "vn-hotel": "/category-images/hotel.jpg",
  "vn-golf": "/category-images/golf.webp",
  "vn-souvenir": "/category-images/crocs.jpg",
  "vn-imitation": "/category-images/luxury.jpg",
  "vn-bar": "/category-images/bar.jpg",
  "vn-talkingbar": "/category-images/talkingbar.jpg",
  "vn-karaoke": "/category-images/karaoke.jpeg",
  "vn-poolvilla": "/category-images/poolvilla.jpeg",
  "vn-rentcar": "/category-images/rentcar.jpg",
  "vn-motorbike": "/category-images/motorbike.jpg",
  "vn-exchange": "/category-images/exchange.webp",
  "vn-club": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop",
  "vn-language": "/category-images/dalat-language-school.png",
  "vn-guide": "/category-images/guide.jpg",
  "vn-visarun": "/category-images/dalat-transport-visa.png",
  "vn-clinic": "/category-images/dalat-clinic-pharmacy.png",
  "vn-electronics": "/electronics-images/thegioidong.jpg",
  "vn-sports": "/sports-images/aurora-sport.jpg",
  "vn-market": "/category-images/dalat-local-market.png",
};

// 카테고리 기반 fallback 이미지 가져오기 헬퍼 함수
function getCategoryFallbackImage(categoryId: string, businessOrigin?: string): string {
  const isVietnamese = businessOrigin === "vietnamese" || categoryId.startsWith("vn-");
  if (isVietnamese) {
    // vn- prefix가 없으면 붙여서 SAMPLE_IMAGES_VN에서 찾기
    const vnCategoryId = categoryId.startsWith("vn-") ? categoryId : `vn-${categoryId}`;
    return SAMPLE_IMAGES_VN[vnCategoryId] || SAMPLE_IMAGES[categoryId] || SAMPLE_IMAGES["massage"];
  }
  return SAMPLE_IMAGES[categoryId] || SAMPLE_IMAGES["massage"];
}

// sessionStorage에서 업소 탐색 상태 읽기
// 뒤로가기(history.state.placesNavRestore === true)인 경우에만 복원
// 새 클릭으로 진입하면 history.state에 마킹이 없으므로 기본값 사용
const readPlacesNavState = () => {
  try {
    if (window.history.state?.placesNavRestore !== true) return null;
    const saved = sessionStorage.getItem('places_nav_state');
    return saved ? JSON.parse(saved) : null;
  } catch { return null; }
};

function seededRandom(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967296;
}

function shufflePlaces<T extends { id: string }>(items: T[], seed: number): T[] {
  return [...items]
    .map((item) => ({ item, sortKey: seededRandom(`${seed}:${item.id}`) }))
    .sort((a, b) => a.sortKey - b.sortKey)
    .map(({ item }) => item);
}

function sponsorFirstRandomRest(items: Place[], seed: number): Place[] {
  const sponsored = items.filter((item) => item.isSponsored);
  const regular = items.filter((item) => !item.isSponsored);
  return [...sponsored, ...shufflePlaces(regular, seed)];
}

export default function Places() {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { user } = useAuth();
  // 마운트 시 sessionStorage에서 이전 카테고리 상태 복원 (뒤로가기 지원)
  const [expandedCategory, setExpandedCategory] = useState<string | null>(
    () => readPlacesNavState()?.expandedCategory || null
  );
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(
    () => readPlacesNavState()?.selectedSubcategory || "전체"
  );
  const [selectedSubSubcategory, setSelectedSubSubcategory] = useState<string>("전체");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [businessOriginTab, setBusinessOriginTab] = useState<"korean" | "vietnamese">(
    () => readPlacesNavState()?.businessOriginTab || "korean"
  );
  
  // Nearby places state
  const [nearbyMode, setNearbyMode] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [manualLocationName, setManualLocationName] = useState("달랏 시내");
  const [manualLatitude, setManualLatitude] = useState("11.9404");
  const [manualLongitude, setManualLongitude] = useState("108.4583");
  const [placesShuffleSeed, setPlacesShuffleSeed] = useState(() => Math.random());
  const [showOpenOnly, setShowOpenOnly] = useState(true);
  const [showDiscountEventOnly, setShowDiscountEventOnly] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<string | null>(() => {
    return new URLSearchParams(window.location.search).get('partner');
  });
  const [showPartnerPicker, setShowPartnerPicker] = useState(false);
  const [showPartnerQr, setShowPartnerQr] = useState(false);
  const [partnerFilterActive, setPartnerFilterActive] = useState(() => {
    return !!new URLSearchParams(window.location.search).get('partner');
  });
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Place[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [parsedSearchInfo, setParsedSearchInfo] = useState<string>("");
  const [cameFromSearchModal, setCameFromSearchModal] = useState(false);
  
  // Check if we're loading a specific place from URL
  const urlPlaceId = new URLSearchParams(window.location.search).get('id') || new URLSearchParams(window.location.search).get('business');
  const urlFromParam = new URLSearchParams(window.location.search).get('from');
  const [isLoadingDirectPlace, setIsLoadingDirectPlace] = useState(!!urlPlaceId);
  const [directLoadError, setDirectLoadError] = useState<string | null>(null);
  const [initialUrlPlaceId] = useState(urlPlaceId);
  const [cameFromMyList] = useState(urlFromParam === 'my-list');
  const [, setLocation] = useLocation();

  // 마운트 시 URL 정리: 직접 URL 접근이 아닌데 /places/:id이면 /places로 복구
  useEffect(() => {
    if (!initialUrlPlaceId && window.location.pathname !== '/places') {
      window.history.replaceState({}, '', '/places');
    }
  }, [initialUrlPlaceId]);

  // 마운트 직후 현재 /places history 엔트리에 placesNavRestore 마킹
  // 이 마킹이 있어야 뒤로가기로 돌아왔을 때 sessionStorage 복원이 허용됨
  // 새 클릭으로 진입할 때는 이 마킹이 없으므로 기본값이 사용됨
  useEffect(() => {
    window.history.replaceState(
      { ...window.history.state, placesNavRestore: true },
      '',
      window.location.href
    );
  }, []);

  // 카테고리 상태 변경 시마다 sessionStorage에 저장 (뒤로가기 복원용)
  useEffect(() => {
    sessionStorage.setItem('places_nav_state', JSON.stringify({
      expandedCategory,
      businessOriginTab,
      selectedSubcategory,
    }));
  }, [expandedCategory, businessOriginTab, selectedSubcategory]);

  useEffect(() => {
    setPlacesShuffleSeed(Math.random());
  }, [expandedCategory, selectedSubcategory, selectedSubSubcategory, businessOriginTab, selectedPartner, partnerFilterActive]);

  // 파트너 선택 시 URL 파라미터 동기화 (?partner=youtuber-seodori)
  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedPartner && partnerFilterActive) {
      url.searchParams.set('partner', selectedPartner);
    } else {
      url.searchParams.delete('partner');
    }
    window.history.replaceState(window.history.state, '', url.toString());
  }, [selectedPartner, partnerFilterActive]);

  // Set loading state when URL changes to a place ID
  useEffect(() => {
    if (urlPlaceId && !selectedPlace) {
      setIsLoadingDirectPlace(true);
    }
  }, [urlPlaceId]);

  // Fetch nearby businesses when in nearby mode
  const { data: nearbyData, isLoading: nearbyLoading, refetch: refetchNearby } = useQuery<{
    businesses: (Place & { distance: number })[];
    total: number;
  }>({
    queryKey: ["/api/businesses/nearby", userLocation?.lat, userLocation?.lng],
    queryFn: async () => {
      if (!userLocation) return { businesses: [], total: 0 };
      const response = await fetch(`/api/businesses/nearby?lat=${userLocation.lat}&lng=${userLocation.lng}&radius=300`);
      if (!response.ok) throw new Error("Failed to fetch nearby businesses");
      const data = await response.json();
      
      // Transform nearby business data to Place format (same as search results)
      const transformedBusinesses = data.businesses.map((b: any) => {
        // Parse services
        let servicesArr: string[] = [];
        if (b.services) {
          try {
            const svc = typeof b.services === 'string' ? JSON.parse(b.services) : b.services;
            if (Array.isArray(svc)) servicesArr = svc.filter((s: any) => typeof s === 'string' && s.trim());
          } catch { servicesArr = []; }
        }
        
        // Parse menu items
        let menuItems: { name: string; price: string }[] = [];
        if (b.menuItems) {
          try {
            const mi = typeof b.menuItems === 'string' ? JSON.parse(b.menuItems) : b.menuItems;
            if (Array.isArray(mi)) {
              menuItems = mi.map((item: any) => ({
                name: String(item?.name || ''),
                price: String(item?.price || ''),
              })).filter(item => item.name);
            }
          } catch { menuItems = []; }
        }
        
        // Parse gallery images
        let galleryArr: string[] = [];
        if (b.galleryImages) {
          try {
            const gi = typeof b.galleryImages === 'string' ? JSON.parse(b.galleryImages) : b.galleryImages;
            if (Array.isArray(gi)) galleryArr = gi.filter((g: any) => typeof g === 'string' && g.trim());
          } catch { galleryArr = []; }
        }
        
        // Parse alerts
        let alertsArr: PlaceAlert[] = [];
        if (b.alerts) {
          try {
            const al = typeof b.alerts === 'string' ? JSON.parse(b.alerts) : b.alerts;
            if (Array.isArray(al)) {
              alertsArr = al.map((alert: any) => ({
                id: String(alert?.id || `alert-${Date.now()}`),
                type: ['notice', 'event', 'discount', 'coupon'].includes(alert?.type) ? alert.type : 'notice',
                title: String(alert?.title || ''),
                message: alert?.message ? String(alert.message) : undefined,
                details: alert?.details ? String(alert.details) : undefined,
                isActive: Boolean(alert?.isActive ?? true),
                discountRate: alert?.discountRate ? String(alert.discountRate) : undefined,
              })).filter((a: PlaceAlert) => a.title);
            }
          } catch { alertsArr = []; }
        }
        
        // Parse business hours for display
        let hoursStr = '';
        if (b.businessHours) {
          try {
            const bh = typeof b.businessHours === 'string' ? JSON.parse(b.businessHours) : b.businessHours;
            if (typeof bh === 'object' && bh !== null) {
              const parts: string[] = [];
              if (bh.weekday) {
                const label = bh.weekday.trim().startsWith('매일') ? '' : '평일: ';
                parts.push(`${label}${bh.weekday}`);
              }
              if (bh.weekend) parts.push(`주말: ${bh.weekend}`);
              if (bh.breakTime) parts.push(`브레이크: ${bh.breakTime}`);
              if (bh.holiday) parts.push(`휴무: ${bh.holiday}`);
              hoursStr = parts.join(' | ');
            }
          } catch { hoursStr = ''; }
        }
        
        const categoryId = b.categoryId || '';
        const fallbackImage = getCategoryFallbackImage(categoryId, b.businessOrigin);
        
        return {
          id: `business-${b.id}`,
          name: b.name,
          category: categoryId,
          subcategory: b.subcategoryId || '',
          rating: 0,
          reviews: '',
          description: b.description || '',
          address: b.address || '',
          mapUrl: b.mapUrl || '',
          phone: b.phone,
          website: b.website,
          hours: hoursStr,
          kakaoUrl: b.kakaoUrl,
          deliverykUrl: (b as any).deliverykUrl || undefined,
          images: (b.mainImage && !b.mainImage.startsWith('/category-images/')) ? [b.mainImage] : [fallbackImage],
          mainImage: (b.mainImage && !b.mainImage.startsWith('/category-images/')) ? b.mainImage : null,
          galleryImages: galleryArr.length > 0 ? galleryArr : undefined,
          services: servicesArr.length > 0 ? servicesArr : undefined,
          menu: menuItems.length > 0 ? menuItems : undefined,
          menuTitle: b.menuTitle || undefined,
          alerts: alertsArr.length > 0 ? alertsArr : undefined,
          latitude: b.latitude,
          longitude: b.longitude,
          shortId: (b as any).shortId ?? undefined,
          order: (b as any).order ?? 0,
          businessOrigin: b.businessOrigin,
          businessHours: b.businessHours ? (typeof b.businessHours === 'string' ? JSON.parse(b.businessHours) : b.businessHours) : undefined,
          distance: b.distance,
        };
      });
      
      return {
        businesses: transformedBusinesses,
        total: data.total,
      };
    },
    enabled: nearbyMode && !!userLocation,
  });

  // Filter nearby businesses by subcategory, open status, and discount/event
  const filteredNearbyBusinesses = useMemo(() => {
    if (!nearbyData?.businesses) return [];
    
    let filtered = nearbyData.businesses;
    
    // Filter by current subcategory if selected
    // Support both short IDs (Korean: 'bakery') and full IDs (Vietnamese: 'vn-cafe-bakery')
    if (selectedSubcategory !== "전체") {
      const cat = categories.find(c => c.id === expandedCategory);
      const selectedFull = cat?.subcategories?.find((s: any) => s.id === selectedSubcategory)?.fullId;
      filtered = filtered.filter((business: any) =>
        business.subcategory === selectedSubcategory ||
        (selectedFull && business.subcategory === selectedFull)
      );
    }
    
    // Filter by current category if in a category view
    if (expandedCategory) {
      filtered = filtered.filter((business: any) => business.category === expandedCategory);
    }
    
    // Filter by open status
    if (showOpenOnly) {
      filtered = filtered.filter((business: any) => {
        if (!business.businessHours) return false;
        const hours = typeof business.businessHours === 'string' 
          ? JSON.parse(business.businessHours) 
          : business.businessHours;
        const status = getBusinessStatus(hours);
        return status.status === 'open';
      });
    }
    
    // Filter by discount/event
    if (showDiscountEventOnly) {
      filtered = filtered.filter((business: any) => {
        const activeAlerts = business.alerts?.filter((a: any) => a.isActive) || [];
        return activeAlerts.some((a: any) => 
          a.type === 'discount' || a.type === 'event' || a.type === 'coupon'
        );
      });
    }
    
    return filtered;
  }, [nearbyData?.businesses, showOpenOnly, showDiscountEventOnly, selectedSubcategory, expandedCategory]);

  // Request user location
  const requestLocation = () => {
    setLocationLoading(true);
    setLocationError(null);
    setShowLocationModal(false);
    
    if (!navigator.geolocation) {
      setLocationError("이 브라우저에서는 위치 서비스를 지원하지 않습니다.");
      setLocationLoading(false);
      setShowLocationModal(true);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setNearbyMode(true);
        setLocationLoading(false);
        toast({ title: "현재 위치를 확인했습니다" });
      },
      (error) => {
        let message = "위치를 가져올 수 없습니다.";
        if (error.code === error.PERMISSION_DENIED) {
          message = "위치 권한이 거부되었습니다. 브라우저 주소창의 위치 권한을 허용하거나 아래에서 위치를 직접 설정해주세요.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = "위치 정보를 사용할 수 없습니다. 아래에서 위치를 직접 설정해주세요.";
        } else if (error.code === error.TIMEOUT) {
          message = "위치 요청 시간이 초과되었습니다. 다시 시도하거나 위치를 직접 설정해주세요.";
        }
        setLocationError(message);
        setLocationLoading(false);
        setShowLocationModal(true);
        toast({ title: "위치 설정이 필요합니다", description: message, variant: "destructive" });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const applyManualLocation = () => {
    const lat = Number(manualLatitude);
    const lng = Number(manualLongitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      toast({
        title: "위치 좌표를 확인해주세요",
        description: "위도와 경도를 숫자로 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    setUserLocation({ lat, lng });
    setNearbyMode(true);
    setLocationError(null);
    setShowLocationModal(false);
    toast({
      title: `${manualLocationName || "선택한 위치"} 기준으로 검색합니다`,
      description: "내 주변업소 목록을 불러오는 중입니다.",
    });
  };

  // Toggle nearby mode
  const toggleNearbyMode = () => {
    if (nearbyMode) {
      setNearbyMode(false);
      setUserLocation(null);
    } else {
      setShowLocationModal(true);
    }
  };

  // Fetch categories from API filtered by business origin tab
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery<{ categories: DBCategory[]; flat: DBCategory[]; total: number }>({
    queryKey: ["/api/categories", businessOriginTab],
    queryFn: async () => {
      const response = await fetch(`/api/categories?origin=${businessOriginTab}`);
      if (!response.ok) throw new Error("Failed to fetch categories");
      return response.json();
    },
    staleTime: 1000 * 60 * 1, // 1 minute - refresh more frequently for admin changes
  });

  // Transform DB categories to the expected format
  // Note: exchange is already excluded server-side from /api/categories
  const categories: Category[] = useMemo(() => {
    if (!categoriesData?.categories) return [];
    
    return categoriesData.categories.map(cat => ({
      id: cat.id,
      name: cat.name,
      icon: cat.icon || "Building2",
      subcategories: (cat.children || []).map(sub => {
        // Extract the simple ID from full ID (e.g., "restaurant-korean" -> "korean")
        // This matches how business registrations store subcategoryId
        const simpleId = sub.id.startsWith(`${cat.id}-`) 
          ? sub.id.slice(cat.id.length + 1) 
          : sub.id;
        return {
          id: simpleId,
          fullId: sub.id, // Keep full ID for reference
          name: sub.name,
          hasSubcategories: (sub.children?.length || 0) > 0,
          subSubcategories: sub.children?.map(subsub => subsub.name) || [],
          children: sub.children,
        };
      }),
    }));
  }, [categoriesData]);

  // Partner affiliates from DB (moved before approvedBusinesses so queryFn can reference it)
  const { data: partnerAffiliatesData } = useQuery<{ partners: any[] }>({
    queryKey: ['/api/partner-affiliates'],
    staleTime: 1000 * 60 * 5,
  });
  const partners = (partnerAffiliatesData?.partners ?? []).filter((partner: any) => !HIDDEN_PARTNER_IDS.has(partner.id));

  useEffect(() => {
    if (selectedPartner && HIDDEN_PARTNER_IDS.has(selectedPartner)) {
      setSelectedPartner(null);
      setPartnerFilterActive(false);
    }
  }, [selectedPartner]);

  // Fetch businesses per-category (lazy: only when a category is expanded)
  // This avoids loading all 400+ businesses upfront, loading only the selected category instead
  const { data: approvedBusinesses, isLoading: businessesLoading } = useQuery<{ businesses: any[]; total: number }>({
    queryKey: ['/api/businesses', expandedCategory, partnerFilterActive ? 'partner' : null, (partnerFilterActive && !expandedCategory) ? selectedPartner : businessOriginTab, partnerFilterActive ? (partnerAffiliatesData ? 'loaded' : 'pending') : null],
    queryFn: async () => {
      // 파트너 필터 모드: 제휴업소 ID 목록으로 직접 조회 (500개 제한 우회)
      if (partnerFilterActive && !expandedCategory && selectedPartner) {
        const partner = partnerAffiliatesData?.partners?.find((p: any) => p.id === selectedPartner);
        const affiliateIds: string[] = (partner?.affiliateBusinessIds || []).map((e: any) =>
          typeof e === 'string' ? e : e.id
        );
        if (affiliateIds.length === 0) return { businesses: [] };
        const params = new URLSearchParams({ ids: affiliateIds.join(',') });
        const res = await fetch(`/api/businesses/by-ids?${params}`);
        if (!res.ok) throw new Error('Failed to fetch affiliate businesses');
        return res.json();
      }
      if (!expandedCategory) return { businesses: [], total: 0 };
      const params = new URLSearchParams({
        categoryId: expandedCategory,
        origin: businessOriginTab,
        skipCount: '1',
      });
      const res = await fetch(`/api/businesses?${params}`);
      if (!res.ok) throw new Error('Failed to fetch businesses');
      return res.json();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes cache per category
    enabled: !!expandedCategory || (partnerFilterActive && !!partnerAffiliatesData),
  });

  // Lightweight query for total business count (shown in subtitle when no category expanded)
  // Uses limit=1 + COUNT query to avoid loading all businesses upfront
  const { data: totalCountData } = useQuery<{ total: number }>({
    queryKey: ['/api/businesses/total-count', businessOriginTab],
    queryFn: async () => {
      const params = new URLSearchParams({ origin: businessOriginTab, limit: '1' });
      const res = await fetch(`/api/businesses?${params}`);
      if (!res.ok) return { total: 0 };
      const data = await res.json();
      return { total: data.total ?? 0 };
    },
    staleTime: 1000 * 60 * 10, // 10 minutes - changes rarely
    enabled: !expandedCategory,
  });


  // Merge static places with approved businesses
  const places = useMemo(() => {
    const registrations = approvedBusinesses?.businesses || [];
    
    const businessPlaces: Place[] = registrations.map((b: any) => {
      // Safely extract business hours string
      let hoursStr = "";
      if (b.businessHours) {
        try {
          const bh = typeof b.businessHours === "string" ? JSON.parse(b.businessHours) : b.businessHours;
          if (typeof bh === "object" && bh !== null) {
            const parts: string[] = [];
            if (bh.weekday && typeof bh.weekday === "string") {
              const label = bh.weekday.trim().startsWith('매일') ? '' : '평일: ';
              parts.push(`${label}${bh.weekday}`);
            }
            if (bh.weekend && typeof bh.weekend === "string") parts.push(`주말: ${bh.weekend}`);
            if (bh.breakTime && typeof bh.breakTime === "string") parts.push(`브레이크: ${bh.breakTime}`);
            if (bh.holiday && typeof bh.holiday === "string") parts.push(`휴무: ${bh.holiday}`);
            hoursStr = parts.join(" | ");
          }
        } catch { hoursStr = ""; }
      }
      
      // Safely extract menu items array
      let menuItems: { name: string; price: string }[] = [];
      if (b.menuItems) {
        try {
          const mi = typeof b.menuItems === "string" ? JSON.parse(b.menuItems) : b.menuItems;
          if (Array.isArray(mi)) {
            menuItems = mi.map((item: any) => ({
              name: String(item?.name || ""),
              price: String(item?.price || ""),
            })).filter(item => item.name);
          }
        } catch { menuItems = []; }
      }
      
      // Safely extract services array
      let servicesArr: string[] = [];
      if (b.services) {
        try {
          const svc = typeof b.services === "string" ? JSON.parse(b.services) : b.services;
          if (Array.isArray(svc)) {
            servicesArr = svc.filter((s: any) => typeof s === "string" && s.trim());
          }
        } catch { servicesArr = []; }
      }
      
      // Safely extract gallery images
      let galleryArr: string[] = [];
      if (b.galleryImages) {
        try {
          const gi = typeof b.galleryImages === "string" ? JSON.parse(b.galleryImages) : b.galleryImages;
          if (Array.isArray(gi)) {
            galleryArr = gi.filter((g: any) => typeof g === "string" && g.trim());
          }
        } catch { galleryArr = []; }
      }
      
      // Safely extract alerts with validation
      let alertsArr: PlaceAlert[] = [];
      if (b.alerts) {
        try {
          const al = typeof b.alerts === "string" ? JSON.parse(b.alerts) : b.alerts;
          if (Array.isArray(al)) {
            alertsArr = al.map((alert: any) => ({
              id: String(alert?.id || `alert-${Date.now()}`),
              type: ["notice", "event", "discount", "coupon"].includes(alert?.type) ? alert.type : "notice",
              title: String(alert?.title || ""),
              message: alert?.message ? String(alert.message) : undefined,
              details: alert?.details ? String(alert.details) : undefined,
              linkLabel: alert?.linkLabel ? String(alert.linkLabel) : undefined,
              linkUrl: alert?.linkUrl ? String(alert.linkUrl) : undefined,
              isActive: Boolean(alert?.isActive ?? true),
              discountRate: alert?.discountRate ? String(alert.discountRate) : undefined,
            })).filter((a: PlaceAlert) => a.title);
          }
        } catch { alertsArr = []; }
      }
      
      // Get fallback image based on category and business origin
      const categoryId = b.categoryId || "";
      const fallbackImage = getCategoryFallbackImage(categoryId, b.businessOrigin);
      const validMainImage = (b.mainImage && !b.mainImage.startsWith('/category-images/')) ? b.mainImage : null;
      const mainImage = validMainImage || fallbackImage;
      
      return {
        id: b.id,
        shortId: b.shortId ?? undefined,
        name: b.name || "",
        category: categoryId,
        subcategory: b.subcategoryId || "",
        rating: 0,
        reviews: "신규",
        description: b.description || "",
        address: b.address || "",
        mapUrl: b.mapUrl || "",
        phone: b.phone || undefined,
        website: b.website || undefined,
        hours: hoursStr || undefined,
        menu: menuItems.length > 0 ? menuItems : undefined,
        kakaoUrl: b.kakaoUrl || undefined,
        deliverykUrl: (b as any).deliverykUrl || undefined,
        mainImage: validMainImage || undefined,
        images: [mainImage],
        galleryImages: galleryArr.length > 0 ? galleryArr : undefined,
        services: servicesArr.length > 0 ? servicesArr : undefined,
        alerts: alertsArr.length > 0 ? alertsArr : undefined,
        menuTitle: b.menuTitle || undefined,
        latitude: b.latitude || undefined,
        longitude: b.longitude || undefined,
        userId: b.userId || undefined,
        isSponsored: Boolean(b.isSponsored ?? b.isFeatured),
        businessOrigin: b.businessOrigin,
        businessHours: b.businessHours ? (typeof b.businessHours === "string" ? JSON.parse(b.businessHours) : b.businessHours) : undefined,
      };
    });
    
    // 달랏 핫플레이스: 100% 데이터베이스에서만 업소 데이터 가져오기
    // exchange(환전소)는 환전/ATM 페이지에서만 표시하므로 여기서 제외
    const featuredBusinesses = businessPlaces.filter((p, i) => 
      p.category !== "exchange" && registrations[i]?.isFeatured
    );
    const regularBusinesses = businessPlaces.filter((p, i) => 
      p.category !== "exchange" && !registrations[i]?.isFeatured
    );
    
    // 스폰서/추천 업소를 먼저 표시하고, 일반 업소는 화면 진입 시점의 랜덤 시드로 섞어서 표시
    return [...featuredBusinesses, ...regularBusinesses];
  }, [approvedBusinesses]);

  // Direct API fetch for URL-based place loading (runs once on mount)
  useEffect(() => {
    const targetId = initialUrlPlaceId;
    if (!targetId) {
      setIsLoadingDirectPlace(false);
      return;
    }
    
    const fetchAndSetBusiness = async (id: string) => {
      try {
        const response = await fetch(`/api/businesses/${id}`);
        if (response.ok) {
          const business = await response.json();
          
          // Parse business data to Place format
          let hoursStr = "";
          if (business.businessHours) {
            try {
              const bh = typeof business.businessHours === "string" ? JSON.parse(business.businessHours) : business.businessHours;
              if (typeof bh === "object" && bh !== null) {
                const parts: string[] = [];
                if (bh.weekday && typeof bh.weekday === "string") {
                  const label = bh.weekday.trim().startsWith('매일') ? '' : '평일: ';
                  parts.push(`${label}${bh.weekday}`);
                }
                if (bh.weekend && typeof bh.weekend === "string") parts.push(`주말: ${bh.weekend}`);
                if (bh.breakTime && typeof bh.breakTime === "string") parts.push(`브레이크: ${bh.breakTime}`);
                if (bh.holiday && typeof bh.holiday === "string") parts.push(`휴무: ${bh.holiday}`);
                hoursStr = parts.join(" | ");
              }
            } catch { hoursStr = ""; }
          }
          
          let menuItems: { name: string; price: string }[] = [];
          if (business.menuItems) {
            try {
              const mi = typeof business.menuItems === "string" ? JSON.parse(business.menuItems) : business.menuItems;
              if (Array.isArray(mi)) {
                menuItems = mi.map((item: any) => ({
                  name: String(item?.name || ""),
                  price: String(item?.price || ""),
                })).filter(item => item.name);
              }
            } catch { menuItems = []; }
          }
          
          let servicesArr: string[] = [];
          if (business.services) {
            try {
              const svc = typeof business.services === "string" ? JSON.parse(business.services) : business.services;
              if (Array.isArray(svc)) {
                servicesArr = svc.filter((s: any) => typeof s === "string" && s.trim());
              }
            } catch { servicesArr = []; }
          }
          
          let galleryArr: string[] = [];
          if (business.galleryImages) {
            try {
              const gi = typeof business.galleryImages === "string" ? JSON.parse(business.galleryImages) : business.galleryImages;
              if (Array.isArray(gi)) galleryArr = gi.filter((g: any) => typeof g === "string" && g.trim());
            } catch { galleryArr = []; }
          }
          
          let alertsArr: PlaceAlert[] = [];
          if (business.alerts) {
            try {
              const al = typeof business.alerts === "string" ? JSON.parse(business.alerts) : business.alerts;
              if (Array.isArray(al)) {
                alertsArr = al.map((alert: any) => ({
                  id: String(alert?.id || `alert-${Date.now()}`),
                  type: ["notice", "event", "discount", "coupon"].includes(alert?.type) ? alert.type : "notice",
                  title: String(alert?.title || ""),
                  message: alert?.message ? String(alert.message) : undefined,
                  details: alert?.details ? String(alert.details) : undefined,
                  linkLabel: alert?.linkLabel ? String(alert.linkLabel) : undefined,
                  linkUrl: alert?.linkUrl ? String(alert.linkUrl) : undefined,
                  isActive: Boolean(alert?.isActive ?? true),
                  discountRate: alert?.discountRate ? String(alert.discountRate) : undefined,
                })).filter((a: PlaceAlert) => a.title);
              }
            } catch { alertsArr = []; }
          }
          
          const categoryId = business.categoryId || "";
          const fallbackImage = getCategoryFallbackImage(categoryId, business.businessOrigin);
          const validMainImage = (business.mainImage && !business.mainImage.startsWith('/category-images/')) ? business.mainImage : null;
          const mainImage = validMainImage || fallbackImage;
          
          const place: Place = {
            id: business.id,
            name: business.name || "",
            category: categoryId,
            subcategory: business.subcategoryId || "",
            rating: 0,
            reviews: "신규",
            description: business.description || "",
            address: business.address || "",
            mapUrl: business.mapUrl || "",
            phone: business.phone || undefined,
            website: business.website || undefined,
            hours: hoursStr || undefined,
            menu: menuItems.length > 0 ? menuItems : undefined,
            kakaoUrl: business.kakaoUrl || undefined,
            mainImage: validMainImage || undefined,
            images: [mainImage],
            galleryImages: galleryArr.length > 0 ? galleryArr : undefined,
            services: servicesArr.length > 0 ? servicesArr : undefined,
            alerts: alertsArr.length > 0 ? alertsArr : undefined,
            menuTitle: business.menuTitle || undefined,
            latitude: business.latitude || undefined,
            longitude: business.longitude || undefined,
            userId: business.userId || undefined,
            businessHours: business.businessHours ? (typeof business.businessHours === "string" ? JSON.parse(business.businessHours) : business.businessHours) : undefined,
          };
          
          setSelectedPlace(place);
          setIsLoadingDirectPlace(false);
        } else {
          setDirectLoadError("업소 정보를 찾을 수 없습니다.");
          setIsLoadingDirectPlace(false);
        }
      } catch (error) {
        console.error("Failed to fetch business:", error);
        setDirectLoadError("업소 정보를 불러오는데 실패했습니다.");
        setIsLoadingDirectPlace(false);
      }
    };
    
    // Immediately fetch from API without waiting for places list
    fetchAndSetBusiness(targetId);
  }, [initialUrlPlaceId]);

  // Handle browser back button + URL sync for place detail view
  useEffect(() => {
    if (selectedPlace) {
      // 업소 shortId 기반 URL 동기화: /places/{shortId} 또는 /places/business-{id}
      // pushState로 URL을 업데이트하되 wouter 라우터는 트리거하지 않음 (뒤로가기 시 popstate로 캐치)
      const urlId = (selectedPlace as any).shortId ?? `business-${selectedPlace.id}`;
      const partnerQuery = (partnerFilterActive && selectedPartner) ? `?partner=${selectedPartner}` : '';
      window.history.pushState({ 
        placeDetailOpen: true, 
        placeId: selectedPlace.id,
        fromMyList: cameFromMyList,
        fromSearchModal: cameFromSearchModal
      }, '', `/places/${urlId}${partnerQuery}`);
    } else if (window.location.pathname !== '/places') {
      // selectedPlace가 null로 바뀌면 /places로 URL 복구
      window.history.replaceState({}, '', '/places');
    }
  }, [selectedPlace?.id]);

  // Handle browser back button for nearby mode
  useEffect(() => {
    if (nearbyMode) {
      window.history.pushState({ nearbyModeOpen: true, placesNavRestore: true }, '');
    }
  }, [nearbyMode]);

  // Handle browser back button for expanded category
  useEffect(() => {
    if (expandedCategory) {
      window.history.pushState({ categoryOpen: true, categoryId: expandedCategory, placesNavRestore: true }, '');
    }
  }, [expandedCategory]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (selectedPlace) {
        event.preventDefault();
        setSelectedPlace(null);
        
        if (cameFromMyList) {
          setLocation('/my-list');
        } else if (cameFromSearchModal) {
          setShowSearchModal(true);
          setCameFromSearchModal(false);
        }
        return;
      }
      
      if (nearbyMode) {
        event.preventDefault();
        setNearbyMode(false);
        setUserLocation(null);
        return;
      }

      if (expandedCategory) {
        event.preventDefault();
        setExpandedCategory(null);
        setSelectedSubcategory("전체");
        return;
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [selectedPlace, nearbyMode, expandedCategory, cameFromMyList, cameFromSearchModal, setLocation]);

  const toggleCategory = (categoryId: string) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
      setSelectedSubcategory("전체");
    } else {
      setExpandedCategory(categoryId);
      setSelectedSubcategory("전체");
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  const getCurrentCategory = () => {
    return categories.find(c => c.id === expandedCategory);
  };

  // 파트너 제휴업소 ID 목록 헬퍼 (string | { id, discountRate } 혼합 지원)
  const getAffiliateId = (entry: any): string => typeof entry === 'string' ? entry : entry.id;
  const getAffiliateDiscount = (partner: any, businessId: string): string => {
    const entry = (partner?.affiliateBusinessIds || []).find((e: any) => getAffiliateId(e) === businessId);
    if (!entry) return partner?.discountRate || '';
    return typeof entry === 'object' && entry.discountRate ? entry.discountRate : partner?.discountRate || '';
  };
  const getPartnerAffiliateIds = (partnerId: string): string[] => {
    const partner = partners.find(p => p.id === partnerId);
    return (partner?.affiliateBusinessIds || []).map((e: any) => getAffiliateId(e));
  };

  const getFilteredPlaces = () => {
    // 제휴업소 필터: 카테고리 없이도 전체 제휴업소 표시
    if (selectedPartner && !expandedCategory) {
      const affiliateIds = getPartnerAffiliateIds(selectedPartner);
      return sponsorFirstRandomRest(places.filter((p: Place) => affiliateIds.includes(p.id)), placesShuffleSeed);
    }

    // If discount/event filter is active but no category selected, show all places with discounts/events
    if (showDiscountEventOnly && !expandedCategory) {
      const filtered = places.filter((p: Place) => {
        const activeAlerts = p.alerts?.filter((a: PlaceAlert) => a.isActive) || [];
        return activeAlerts.some((a: PlaceAlert) => 
          a.type === 'discount' || a.type === 'event' || a.type === 'coupon'
        );
      });
      return sponsorFirstRandomRest(filtered, placesShuffleSeed);
    }
    
    if (!expandedCategory) return [];
    
    const category = getCurrentCategory();
    if (!category) return [];

    let filtered: Place[];
    if (selectedSubcategory === "전체") {
      filtered = places.filter(p => p.category === expandedCategory);
    } else {
      // Support both short IDs (Korean: 'bakery') and full IDs (Vietnamese: 'vn-cafe-bakery')
      const selectedFull = category.subcategories.find((s: any) => s.id === selectedSubcategory)?.fullId;
      filtered = places.filter(p =>
        p.category === expandedCategory &&
        (p.subcategory === selectedSubcategory || (selectedFull && p.subcategory === selectedFull))
      );
    }

    // 제휴업소 필터: 카테고리 내 제휴업소만
    if (selectedPartner) {
      const affiliateIds = getPartnerAffiliateIds(selectedPartner);
      filtered = filtered.filter(p => affiliateIds.includes(p.id));
    }
    
    // Filter by discount/event
    if (showDiscountEventOnly) {
      filtered = filtered.filter((p: Place) => {
        const activeAlerts = p.alerts?.filter((a: PlaceAlert) => a.isActive) || [];
        return activeAlerts.some((a: PlaceAlert) => 
          a.type === 'discount' || a.type === 'event' || a.type === 'coupon'
        );
      });
    }
    
    // 유튜버 카테고리는 구독자수 내림차순 정렬
    const parseCountFromPhone = (phone: string): number => {
      if (!phone) return 0;
      const cleaned = phone.replace(/구독자 |회원 /g, '').replace('명', '').replace(/,/g, '').trim();
      if (cleaned.includes('만')) return Math.round(parseFloat(cleaned.replace('만', '')) * 10000);
      if (cleaned.includes('천')) return Math.round(parseFloat(cleaned.replace('천', '')) * 1000);
      return parseInt(cleaned, 10) || 0;
    };
    if (expandedCategory === 'youtuber') {
      filtered = [...filtered].sort((a, b) => parseCountFromPhone(b.phone || '') - parseCountFromPhone(a.phone || ''));
      return filtered;
    }
    // 네이버카페 카테고리는 수동 order 오름차순 정렬
    if (expandedCategory === 'navercafe') {
      filtered = [...filtered].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      return filtered;
    }

    return sponsorFirstRandomRest(filtered, placesShuffleSeed);
  };


  const openMap = (url: string) => {
    window.open(url, '_blank');
  };

  const openLink = (url: string) => {
    window.open(url, '_blank');
  };

  const getAlertTypeStyle = (type: string) => {
    switch (type) {
      case "notice":
        return { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-300", label: "공지" };
      case "event":
        return { bg: "bg-purple-100 dark:bg-purple-900/30", text: "text-purple-700 dark:text-purple-300", label: "이벤트" };
      case "discount":
        return { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-700 dark:text-red-300", label: "할인" };
      case "coupon":
        return { bg: "bg-green-100 dark:bg-green-900/30", text: "text-green-700 dark:text-green-300", label: "쿠폰" };
      default:
        return { bg: "bg-gray-100 dark:bg-gray-800", text: "text-gray-700 dark:text-gray-300", label: "알림" };
    }
  };

  const currentCategoryForDetail = (categoryId: string) => {
    return categories.find(c => c.id === categoryId);
  };

  const openKakaoTalk = (kakaoUrl: string) => {
    window.open(kakaoUrl, '_blank');
  };

  const openGoogleMaps = (mapUrl: string) => {
    window.open(mapUrl, '_blank');
  };

  const openGrabApp = (place: Place) => {
    const addressToCopy = place.address || place.name;
    
    // 주소를 클립보드에 복사
    if (navigator.clipboard) {
      navigator.clipboard.writeText(addressToCopy).catch(() => {});
    } else {
      try {
        const el = document.createElement('textarea');
        el.value = addressToCopy;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      } catch {}
    }
    
    toast({
      title: "📋 주소가 복사되었습니다",
      description: "Grab 앱에서 목적지 검색창에 붙여넣기 하세요",
      duration: 4000,
    });

    // Grab 딥링크로 앱 실행 (GPS 좌표 우선, 없으면 주소 검색)
    setTimeout(() => {
      if (place.latitude && place.longitude) {
        const grabDeepLink = `grab://open?screenType=BOOKING&dropoffLatLng=${place.latitude},${place.longitude}&dropoffAddress=${encodeURIComponent(addressToCopy)}`;
        window.location.href = grabDeepLink;
      } else {
        const grabDeepLink = `grab://open?screenType=BOOKING&dropoffAddress=${encodeURIComponent(addressToCopy)}`;
        window.location.href = grabDeepLink;
      }
    }, 300);
  };

// 한식식당도 일반 식당 카테고리로 통합 (데이터베이스에서 restaurant/korean으로 조회)
  const filteredPlaces = getFilteredPlaces();
  const currentCategory = getCurrentCategory();

  const getPlacesCount = () => {
    if (!expandedCategory) return 0;
    return filteredPlaces.length;
  };

  const getTotalPlacesCount = () => {
    // Use the dedicated total count query (available before any category is expanded)
    return totalCountData?.total ?? 0;
  };

  const handleBackPress = () => {
    if (expandedCategory) {
      setExpandedCategory(null);
      setSelectedSubcategory("전체");
    }
  };

  const CategoryIcon = currentCategory ? CATEGORY_ICONS[currentCategory.icon] || Building2 : Building2;

  // Show loading when navigating directly to a place via URL
  // Also show loading if URL has id but selectedPlace is not yet set (prevents flash)
  if (isLoadingDirectPlace || (initialUrlPlaceId && !selectedPlace && !directLoadError)) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin mx-auto mb-2" style={{ borderColor: primaryColor, borderTopColor: 'transparent' }} />
          <p className="text-sm text-[#666666] dark:text-[#999999]">로딩 중...</p>
        </div>
      </div>
    );
  }
  
  // Show error state if direct load failed
  if (directLoadError && initialUrlPlaceId) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#666666] dark:text-[#999999] mb-4">{directLoadError}</p>
          <Button 
            onClick={() => {
              setDirectLoadError(null);
              setLocation('/places');
            }}
            style={{ backgroundColor: primaryColor }}
            className="text-white"
            data-testid="button-go-to-places"
          >
            업소 목록으로 이동
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="달랏 핫플레이스"
        subtitle={expandedCategory && currentCategory ? `${currentCategory.name} ${getPlacesCount()}곳` : `${categories.length}개 카테고리 ${getTotalPlacesCount()}곳`}
        icon={Building2}
        onBack={expandedCategory ? handleBackPress : undefined}
      />

      {/* 광고 히어로 배너 */}
      <div className="mx-1 mt-1 mb-0 rounded-xl overflow-hidden bg-white" style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.10), 0 0 0 1px rgba(0,0,0,0.04)' }}>
        <div className="flex items-center justify-center gap-2 px-2 py-3">
          <img
            src="/ad-mascot.png"
            alt="씬짜오 달랏 마스코트"
            className="h-[120px] w-auto object-contain flex-shrink-0"
          />
          <div className="flex flex-col justify-center gap-0.5">
            <span className="text-[13px] font-semibold text-[#999] whitespace-nowrap">달랏여행 필수 앱</span>
            <span className="text-[24px] font-black leading-tight whitespace-nowrap" style={{ color: primaryColor }}>씬짜오 달랏</span>
            <span className="text-[14px] font-medium text-[#555] whitespace-nowrap">달랏여행 이거하나면 끝</span>
          </div>
        </div>
      </div>

      <div className="px-2 pt-2 pb-2 max-w-lg lg:max-w-7xl mx-auto">
        {!nearbyMode && (
          <div className="flex bg-[#E8E8E8] dark:bg-[#2A2C2E] rounded-xl p-1">
            <button
              onClick={() => {
                setBusinessOriginTab("korean");
                setExpandedCategory(null);
                setSelectedSubcategory("전체");
                setSelectedSubSubcategory("전체");
                setNearbyMode(false);
              }}
              className="flex-1 py-3 px-4 rounded-lg text-lg font-semibold transition-all flex items-center justify-center gap-2"
              style={{
                backgroundColor: businessOriginTab === "korean" ? '#FFFFFF' : 'transparent',
                color: businessOriginTab === "korean" ? '#1A1A1A' : '#999999',
              }}
              data-testid="tab-korean-business"
            >
              <img src={FLAG_KOREAN} alt="한국" className="w-7 h-5 object-cover rounded-sm" />
              한인업소
            </button>
            <button
              onClick={() => {
                setBusinessOriginTab("vietnamese");
                setExpandedCategory(null);
                setSelectedSubcategory("전체");
                setSelectedSubSubcategory("전체");
                setNearbyMode(false);
              }}
              className="flex-1 py-3 px-4 rounded-lg text-lg font-semibold transition-all flex items-center justify-center gap-2"
              style={{
                backgroundColor: businessOriginTab === "vietnamese" ? '#FFFFFF' : 'transparent',
                color: businessOriginTab === "vietnamese" ? '#1A1A1A' : '#999999',
              }}
              data-testid="tab-vietnamese-business"
            >
              <img src={FLAG_VIETNAM} alt="베트남" className="w-7 h-5 object-cover rounded-sm" />
              베트남업소
            </button>
          </div>
        )}
        
        {!nearbyMode && (
          <div className="flex gap-0.5 mt-3">
            <Button
              onClick={toggleNearbyMode}
              variant="outline"
              className="flex-[0.7] py-1 px-1 h-auto text-sm font-semibold border-0 justify-center"
              disabled={locationLoading}
              data-testid="button-nearby-mode"
            >
              {locationLoading ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin text-blue-500 shrink-0" />
                  <span>확인중...</span>
                </span>
              ) : (
                <span className="flex items-center gap-0.5">
                  <HotplaceActionIcon Icon={Navigation} tone="nearby" />
                  <span>내 주변업소</span>
                </span>
              )}
            </Button>
            <div className="relative flex-[1.3] flex">
              <Button
                onClick={() => {
                  if (!partnerFilterActive) {
                    setPartnerFilterActive(true);
                    setShowPartnerPicker(true);
                  } else {
                    setShowPartnerPicker(!showPartnerPicker);
                  }
                }}
                variant="outline"
                className={`flex-1 min-w-0 py-1 px-1 h-auto text-sm font-semibold border-0 justify-center whitespace-nowrap ${selectedPartner ? 'bg-blue-500 text-white hover:bg-blue-600' : ''} ${(partnerFilterActive || selectedPartner) ? 'rounded-r-none' : ''}`}
                data-testid="button-partner-filter"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <HotplaceActionIcon Icon={Store} tone="partner" />
                  <span className="truncate">
                    {selectedPartner
                      ? partners.find(p => p.id === selectedPartner)?.name
                      : '카페/유튜버 제휴업체'
                    }
                  </span>
                </span>
              </Button>
              {/* X 버튼: Button 외부에 분리 → 클릭 이벤트 간섭 없음 */}
              {(partnerFilterActive || selectedPartner) && (
                <button
                  className={`py-1 px-1.5 h-auto flex items-center rounded-r-md ${selectedPartner ? 'bg-blue-500 hover:bg-blue-600 text-white' : 'text-blue-500 hover:bg-muted'}`}
                  onClick={() => {
                    setSelectedPartner(null);
                    setPartnerFilterActive(false);
                    setShowPartnerPicker(false);
                  }}
                  data-testid="button-close-partner-filter"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <Button
              onClick={() => setShowSearchModal(true)}
              variant="outline"
              className="flex-[0.7] py-1 px-1 h-auto text-sm font-semibold border-0 justify-center"
              data-testid="button-search-modal"
            >
              <span className="flex items-center gap-1.5">
                <HotplaceActionIcon Icon={Search} tone="search" />
                <span>상세검색</span>
              </span>
            </Button>
          </div>
        )}
        
        {/* 제휴업소 파트너 선택 드롭다운 */}
        {showPartnerPicker && (
          <div className="mt-1.5 bg-white dark:bg-[#2A2C2E] rounded-xl shadow-lg border border-[#E5E7EB] dark:border-[#404244] p-3 z-50">
            <p className="text-[11px] text-[#999] mb-2 font-medium">제휴 채널 선택</p>
            <div className="flex flex-col gap-1.5">
              {partners.map(partner => (
                <button
                  key={partner.id}
                  data-testid={`partner-chip-${partner.id}`}
                  onClick={() => {
                    setSelectedPartner(selectedPartner === partner.id ? null : partner.id);
                    setExpandedCategory(null);
                    setShowPartnerPicker(false);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all ${
                    selectedPartner === partner.id
                      ? 'text-white'
                      : 'bg-[#F5F5F5] dark:bg-[#353739] text-[#1A1A1A] dark:text-[#ECEDEE]'
                  }`}
                  style={selectedPartner === partner.id ? { backgroundColor: partner.color } : {}}
                >
                  <img
                    src={partner.image}
                    alt={partner.name}
                    className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-white/30"
                    onError={e => { (e.target as HTMLImageElement).src = '/category-images/navercafe.svg'; }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm">{partner.name}</div>
                    <div className={`text-[11px] ${selectedPartner === partner.id ? 'text-white/80' : 'text-[#999]'}`}>
                      {partner.type === 'navercafe' ? '네이버카페' : '유튜버'} · 제휴할인 {partner.discountRate}
                    </div>
                  </div>
                  <span
                    className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: selectedPartner === partner.id ? 'rgba(255,255,255,0.25)' : partner.color + '20',
                      color: selectedPartner === partner.id ? 'white' : partner.color,
                    }}
                  >
                    {partner.discountRate} 할인
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {locationError && (
          <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
            <p className="text-sm text-red-600 dark:text-red-400">{locationError}</p>
            <Button
              variant="ghost"
              size="sm"
              onClick={requestLocation}
              className="mt-2 text-red-600 dark:text-red-400"
              data-testid="button-retry-location"
            >
              다시 시도
            </Button>
          </div>
        )}
      </div>

      <main className="px-2 py-2 max-w-lg lg:max-w-7xl mx-auto">
        {/* 제휴업소 파트너 배너 */}
        {selectedPartner && (() => {
          const partner = partners.find(p => p.id === selectedPartner);
          if (!partner) return null;
          return (
            <div
              className="mb-3 rounded-xl p-3 relative"
              style={{ backgroundColor: partner.color + '15', border: `1px solid ${partner.color}40` }}
            >
              {/* X 버튼 - 절대 위치로 우측 상단 고정 */}
              <button
                onClick={() => setSelectedPartner(null)}
                className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center bg-black/10 dark:bg-white/10"
              >
                <X className="w-3.5 h-3.5 text-[#666] dark:text-[#999]" />
              </button>
              {/* 이름+배지+자막 행: pr-8로 우측 X버튼과 겹침 방지 */}
              <div className="flex items-center gap-3 pr-8">
                <img
                  src={partner.image}
                  alt={partner.name}
                  className={`w-14 h-14 rounded-full object-cover flex-shrink-0 border-2 ${(partner as any).youtubeUrl ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                  style={{ borderColor: partner.color }}
                  onError={e => { (e.target as HTMLImageElement).src = '/category-images/navercafe.svg'; }}
                  onClick={() => { if ((partner as any).youtubeUrl) window.open((partner as any).youtubeUrl, '_blank'); }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-bold text-base text-[#1A1A1A] dark:text-[#ECEDEE] ${(partner as any).youtubeUrl ? 'cursor-pointer hover:underline' : ''}`}
                      onClick={() => { if ((partner as any).youtubeUrl) window.open((partner as any).youtubeUrl, '_blank'); }}
                    >{partner.name}</span>
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: partner.color }}
                    >
                      {partner.discountRate} 할인
                    </span>
                  </div>
                  <p className="text-[11px] text-[#666] dark:text-[#999] mt-0.5">{partner.discountNote} · {partner.affiliateBusinessIds.length}개 제휴업소</p>
                </div>
              </div>
              {/* URL 행: pr-8 밖 → X버튼 위치(상단)와 겹치지 않아 전체 너비 사용 가능 */}
              {(() => {
                const SITE_ORIGIN = 'https://xinchao.co.kr';
                const partnerUrl = `${SITE_ORIGIN}/places?partner=${partner.id}`;
                const displayUrl = `${SITE_ORIGIN}/places?partner=${partner.id}`;
                return (
                  <div className="mt-1 flex items-center gap-1">
                    <p className="text-[10px] text-[#888] dark:text-[#AAA] truncate font-mono flex-1 min-w-0">{displayUrl}</p>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        title="URL 복사"
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-black/10 dark:hover:bg-white/10"
                        onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(partnerUrl); }}
                      >
                        <svg className="w-3.5 h-3.5 text-[#888] dark:text-[#AAA]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                      </button>
                      <button
                        title="QR코드 보기"
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-black/10 dark:hover:bg-white/10"
                        onClick={(e) => { e.stopPropagation(); setShowPartnerQr(true); }}
                      >
                        <svg className="w-3.5 h-3.5 text-[#888] dark:text-[#AAA]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="5" y="5" width="3" height="3" fill="currentColor" stroke="none"/><rect x="16" y="5" width="3" height="3" fill="currentColor" stroke="none"/><rect x="5" y="16" width="3" height="3" fill="currentColor" stroke="none"/><path d="M14 14h3v3h-3zM17 17h3v3h-3zM14 20h3" strokeLinecap="round"/></svg>
                      </button>
                    </div>
                  </div>
                );
              })()}
              {partner.id === "youtuber-seodori" && (
                <a
                  href="https://open.kakao.com/o/suhIP45g"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex items-center justify-center gap-1.5 w-full py-2 rounded-lg font-bold text-xs"
                  style={{ backgroundColor: "#FEE500", color: "#3C1E1E" }}
                  onClick={(e) => e.stopPropagation()}
                  data-testid="button-kakao-openchat-seodori"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#3C1E1E">
                    <path d="M12 3C6.477 3 2 6.582 2 11c0 2.9 1.742 5.45 4.38 7.02L5.5 21l3.26-1.87C9.7 19.35 10.84 19.5 12 19.5c5.523 0 10-3.582 10-8s-4.477-8-10-8z"/>
                  </svg>
                  서도리 제휴업체 예약문의 카카오톡
                </a>
              )}
            </div>
          );
        })()}
        {nearbyMode && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
                  <HotplaceActionIcon Icon={Navigation} tone="nearby" size="md" />
                  {expandedCategory ? `${getCurrentCategory()?.name || ''} 주변업소` : '내 주변업소'} ({filteredNearbyBusinesses.length}곳)
                </h2>
                <button
                  onClick={() => setShowOpenOnly(!showOpenOnly)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    showOpenOnly
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                  }`}
                  data-testid="toggle-open-only"
                >
                  <Clock className="w-3.5 h-3.5" />
                  현재영업중인 업소
                </button>
              </div>
            </div>
            
            {nearbyLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
              </div>
            ) : filteredNearbyBusinesses.length > 0 ? (
              <div className="space-y-3">
                {/* If category is selected, show flat list. Otherwise group by category */}
                {expandedCategory ? (
                  // Flat list for selected category
                  filteredNearbyBusinesses.map((business: any) => (
                    <div
                      key={business.id}
                      className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => {
                        const shortId = business.shortId;
                        if (shortId) {
                          const pSuffix = (partnerFilterActive && selectedPartner) ? `?partner=${selectedPartner}` : '';
                          setLocation(`/places/${shortId}${pSuffix}`);
                        } else {
                          setSelectedPlace({ ...business, category: business.categoryId || business.category || '' } as Place);
                        }
                      }}
                      data-testid={`nearby-business-${business.id}`}
                    >
                      <div className="flex gap-3">
                        <div className="relative flex-shrink-0">
                          {(business.mainImage && !business.mainImage.startsWith('/category-images/')) ? (
                            <OptimizedImage
                              src={business.mainImage}
                              alt={business.name}
                              className="w-20 h-20 rounded-lg object-cover"
                            />
                          ) : (
                            <img
                              src={getCategoryFallbackImage(business.categoryId || '', business.businessOrigin)}
                              alt={business.name}
                              className="w-20 h-20 rounded-lg object-cover"
                            />
                          )}
                          <img 
                            src={business.businessOrigin === "korean" ? FLAG_KOREAN : FLAG_VIETNAM}
                            alt={business.businessOrigin === "korean" ? "한국" : "베트남"}
                            className="absolute bottom-1 right-1 w-6 h-4 object-cover rounded-sm shadow-md border border-white dark:border-gray-700"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                            {business.name}
                          </h3>
                          <p className="text-sm text-[#666666] dark:text-[#94A3B8] flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {business.distance}m
                          </p>
                          {business.address && (
                            <p className="text-xs text-[#94A3B8] dark:text-[#666666] truncate mt-1">
                              {business.address}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  // Group by category when no category selected
                  (() => {
                    const grouped = filteredNearbyBusinesses.reduce((acc: Record<string, any[]>, business: any) => {
                      const catId = business.category || "other";
                      if (!acc[catId]) acc[catId] = [];
                      acc[catId].push(business);
                      return acc;
                    }, {} as Record<string, any[]>);
                    
                    const getCategoryName = (catId: string) => {
                      const cat = categoriesData?.flat?.find(c => c.id === catId || c.id === `vn-${catId}`);
                      return cat?.name || CATEGORY_ID_KO[catId] || catId;
                    };
                    
                    return Object.entries(grouped).map(([catId, businesses]) => (
                      <div key={catId} className="space-y-3">
                        <h3 className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
                          {(() => {
                            const IconComponent = CATEGORY_ICONS[categories.find(c => c.id === catId)?.icon || "Building"] || Building2;
                            return <IconComponent className="w-4 h-4" style={{ color: primaryColor }} />;
                          })()}
                          {getCategoryName(catId)}
                          <span className="text-sm font-normal text-[#94A3B8]">({(businesses as any[]).length})</span>
                        </h3>
                        {(businesses as any[]).map((business: any) => (
                          <div
                            key={business.id}
                            className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                            onClick={() => {
                              const shortId = business.shortId;
                              if (shortId) {
                                const pSuffix = (partnerFilterActive && selectedPartner) ? `?partner=${selectedPartner}` : '';
                                setLocation(`/places/${shortId}${pSuffix}`);
                              } else {
                                setSelectedPlace({ ...business, category: business.categoryId || business.category || '' } as Place);
                              }
                            }}
                            data-testid={`nearby-business-${business.id}`}
                          >
                            <div className="flex gap-3">
                              <div className="relative flex-shrink-0">
                                {(business.mainImage && !business.mainImage.startsWith('/category-images/')) ? (
                                  <OptimizedImage
                                    src={business.mainImage}
                                    alt={business.name}
                                    className="w-20 h-20 rounded-lg object-cover"
                                  />
                                ) : (
                                  <img
                                    src={getCategoryFallbackImage(business.categoryId || '', business.businessOrigin)}
                                    alt={business.name}
                                    className="w-20 h-20 rounded-lg object-cover"
                                  />
                                )}
                                <img 
                                  src={business.businessOrigin === "korean" ? FLAG_KOREAN : FLAG_VIETNAM}
                                  alt={business.businessOrigin === "korean" ? "한국" : "베트남"}
                                  className="absolute bottom-1 right-1 w-6 h-4 object-cover rounded-sm shadow-md border border-white dark:border-gray-700"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                                  {business.name}
                                </h3>
                                <p className="text-sm text-[#666666] dark:text-[#94A3B8] flex items-center gap-1 mt-1">
                                  <MapPin className="w-3.5 h-3.5" />
                                  {business.distance}m
                                </p>
                                {business.address && (
                                  <p className="text-xs text-[#94A3B8] dark:text-[#666666] truncate mt-1">
                                    {business.address}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ));
                  })()
                )}
              </div>
            ) : (
              <div className="text-center py-12">
                <Navigation className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                <p className="text-[#666666] dark:text-[#94A3B8]">
                  주변에 등록된 업소가 없습니다.
                </p>
                <p className="text-sm text-[#94A3B8] dark:text-[#666666] mt-1">
                  다른 위치에서 다시 시도해보세요.
                </p>
              </div>
            )}
          </div>
        )}

        {/* 제휴업소 필터 활성화 시 카테고리 없이 업소 목록 표시 */}
        {selectedPartner && !expandedCategory && !nearbyMode && (
          <div>
            {businessesLoading && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-sm">
                    <div className="aspect-[16/9] bg-[#E0E0E0] dark:bg-[#3A3C3E]" />
                    <div className="px-2 py-1.5">
                      <div className="h-4 bg-[#E0E0E0] dark:bg-[#3A3C3E] rounded mb-1" />
                      <div className="h-3 bg-[#E0E0E0] dark:bg-[#3A3C3E] rounded w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {!businessesLoading && filteredPlaces.length > 0 && (() => {
              const PARTNER_CAT_LABELS: Record<string, string> = {
                'massage': '💆 마사지&네일', 'barbershop': '💈 이발관/미용실',
                'sauna': '🛁 때밀이/사우나', 'restaurant': '🍽️ 식당',
                'restaurant-bbq': '🥩 고깃집/BBQ', 'imitation': '🛍️ 명품스타일샵',
                'souvenir': '🎁 기념품샵', 'cafe': '☕ 카페',
              };
              const CAT_ORDER = ['massage','barbershop','sauna','restaurant','restaurant-bbq','imitation','souvenir','cafe'];
              const normalizeCat = (c: string) => {
                if (!c) return 'other';
                if (c.startsWith('vn-')) return c.replace(/^vn-/, '');
                return c;
              };
              const grouped = filteredPlaces.reduce((acc: Record<string, typeof filteredPlaces>, p) => {
                const cat = normalizeCat(p.category || 'other');
                if (!acc[cat]) acc[cat] = [];
                acc[cat].push(p);
                return acc;
              }, {});
              const sortedCats = Object.keys(grouped).sort((a, b) => {
                const ai = CAT_ORDER.indexOf(a); const bi = CAT_ORDER.indexOf(b);
                return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
              });
              const activePartner = partners.find(p => p.id === selectedPartner);
              return sortedCats.map(cat => (
                <div key={cat} className="mb-4">
                  <h3 className="text-base font-bold text-[#555] dark:text-[#AAA] mb-2 px-0.5">
                    {PARTNER_CAT_LABELS[cat] || cat}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
                    {grouped[cat].map((place: any) => (
                      <div
                        key={place.id}
                        className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-sm cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                        data-testid={`place-card-${place.id}`}
                        onClick={() => {
                          const shortId = (place as any).shortId;
                          if (shortId) {
                            const pSuffix = (partnerFilterActive && selectedPartner) ? `?partner=${selectedPartner}` : '';
                            setLocation(`/places/${shortId}${pSuffix}`);
                          } else setSelectedPlace(place);
                        }}
                      >
                        <div className="aspect-[16/9] relative">
                          <OptimizedImage
                            src={place.mainImage || place.images?.[0] || getCategoryFallbackImage(place.category, place.businessOrigin)}
                            alt={place.name}
                            className="w-full h-full object-cover"
                            fallbackSrc={getCategoryFallbackImage(place.category, place.businessOrigin)}
                          />
                          <FavoriteButton
                            placeId={place.id}
                            placeName={place.name}
                            category={place.category}
                            image={place.mainImage}
                            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full flex items-center justify-center bg-black/50"
                          />
                          {/* 제휴 할인 배지 - 우측 하단 */}
                          {activePartner && (() => {
                            const entry = (activePartner.affiliateBusinessIds || []).find((e: any) => getAffiliateId(e) === place.id);
                            if (!entry) return null;
                            if (typeof entry !== 'string' && entry.badges) {
                              return (
                                <div className="absolute bottom-1.5 right-1.5 flex flex-col gap-0.5 items-end">
                                  {entry.badges.map((b: any) => (
                                    <div key={b.label} className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[11px] font-bold shadow leading-tight whitespace-nowrap">
                                      {b.label} -{b.rate}↓
                                    </div>
                                  ))}
                                </div>
                              );
                            }
                            const entry2 = (activePartner.affiliateBusinessIds || []).find((e: any) => getAffiliateId(e) === place.id);
                            const isRaw = entry2 && typeof entry2 !== 'string' && (entry2 as any).raw;
                            const discount = getAffiliateDiscount(activePartner, place.id);
                            return (
                              <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold shadow leading-tight">
                                {isRaw ? discount : `-${discount}↓`}
                              </div>
                            );
                          })()}
                        </div>
                        <div className="px-2 py-1.5">
                          <h3 className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate">{place.name}</h3>
                          <p className="text-[11px] text-[#999999] truncate">
                            {CATEGORY_ID_KO[place.subcategory] || CATEGORY_ID_KO[place.category] || place.subcategory}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ));
            })()}
            {selectedPartner === "navercafe-dalatdokkaebi" && (
              <div className="mt-6">
                <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2 flex items-center gap-2 text-sm">
                  <span className="w-1.5 h-5 rounded-full bg-[#22C55E]" />
                  달랏도깨비 추천 장소 지도
                </h3>
                <div className="rounded-xl overflow-hidden border border-[#E5E7EB] dark:border-[#2A2C2E]">
                  <iframe
                    src="https://www.google.com/maps/d/embed?mid=1_pqN1aZ9I_iznWACM9hTcKiDgPakUpI&ehbc=2E312F"
                    width="100%"
                    height="500"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="달랏도깨비 추천 장소 지도"
                    data-testid="iframe-dokkebi-map"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {!expandedCategory && !nearbyMode && !selectedPartner && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-1.5">
            {categories.map((category) => {
              const IconComponent = CATEGORY_ICONS[category.icon] || Building2;

              return (
                <button
                  key={category.id}
                  onClick={() => toggleCategory(category.id)}
                  className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow text-left"
                  data-testid={`category-${category.id}`}
                >
                  <div className="aspect-[3/2] relative overflow-hidden">
                    <img 
                      src={businessOriginTab === "vietnamese" 
                        ? (SAMPLE_IMAGES_VN[category.id] || SAMPLE_IMAGES["massage"])
                        : (SAMPLE_IMAGES[category.id] || SAMPLE_IMAGES["massage"])}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                      <h3 className="font-bold text-white text-base flex items-center gap-1.5">
                        <IconComponent className="w-4 h-4" />
                        {category.name}
                      </h3>
                      <img 
                        src={businessOriginTab === "korean" ? FLAG_KOREAN : FLAG_VIETNAM}
                        alt={businessOriginTab === "korean" ? "한국" : "베트남"}
                        className="w-6 h-4 object-cover rounded-sm shadow-sm"
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {expandedCategory && currentCategory && !nearbyMode && (
          <div>
            <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
              <CategoryIcon className="w-5 h-5" style={{ color: primaryColor }} />
              {currentCategory.name}
            </h2>
            
            {currentCategory.subcategories && currentCategory.subcategories.length > 0 && (
              <div 
                ref={scrollRef}
                className="mb-4"
              >
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedSubcategory("전체")}
                    className="px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1"
                    style={{
                      backgroundColor: selectedSubcategory === "전체" ? primaryColor : '#F0F0F0',
                      color: selectedSubcategory === "전체" ? '#FFFFFF' : '#666666',
                    }}
                    data-testid="filter-all"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    전체
                  </button>
                  {currentCategory.subcategories.map((sub) => (
                    <button
                      key={sub.id}
                      onClick={() => setSelectedSubcategory(sub.id)}
                      className="px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap"
                      style={{
                        backgroundColor: selectedSubcategory === sub.id ? primaryColor : '#F0F0F0',
                        color: selectedSubcategory === sub.id ? '#FFFFFF' : '#666666',
                      }}
                      data-testid={`filter-${sub.id}`}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {businessesLoading && expandedCategory && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-sm animate-pulse">
                    <div className="aspect-[16/9] bg-[#E0E0E0] dark:bg-[#3A3C3E]" />
                    <div className="px-2 py-1.5 space-y-1.5">
                      <div className="h-3.5 bg-[#E0E0E0] dark:bg-[#3A3C3E] rounded w-3/4" />
                      <div className="h-2.5 bg-[#E0E0E0] dark:bg-[#3A3C3E] rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!businessesLoading && filteredPlaces.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
                {filteredPlaces.map((place) => (
                  <div
                    key={place.id}
                    className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-sm cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                    data-testid={`place-card-${place.id}`}
                    onClick={() => {
                      if (place.category === 'navercafe') {
                        if (place.website) window.open(place.website, '_blank', 'noopener,noreferrer');
                      } else {
                        const shortId = (place as any).shortId;
                        if (shortId) {
                          const pSuffix = (partnerFilterActive && selectedPartner) ? `?partner=${selectedPartner}` : '';
                          setLocation(`/places/${shortId}${pSuffix}`);
                        } else {
                          setSelectedPlace(place);
                        }
                      }
                    }}
                  >
                    <div 
                      className="aspect-[16/9] relative"
                    >
                      {place.category === 'youtuber' && !place.mainImage ? (
                        <div className="w-full h-full bg-[#F5F5F5] dark:bg-[#2A2A2A] flex items-center justify-center">
                          <svg viewBox="0 0 68 48" className="w-2/5" fill="none">
                            <rect width="68" height="48" rx="14" fill="#FF0000"/>
                            <path d="M45 24L27 14V34L45 24Z" fill="white"/>
                          </svg>
                        </div>
                      ) : place.subcategory === 'vn-visarun-transport' ? (
                        <div className="w-full h-full bg-white dark:bg-[#F8F9FA] flex items-center justify-center p-3">
                          <OptimizedImage 
                            src={place.mainImage || place.images?.[0] || getCategoryFallbackImage(place.category, place.businessOrigin)}
                            alt={place.name}
                            className="max-w-full max-h-full object-contain"
                            fallbackSrc={getCategoryFallbackImage(place.category, place.businessOrigin)}
                          />
                        </div>
                      ) : (
                        <OptimizedImage 
                          src={place.mainImage || place.images?.[0] || getCategoryFallbackImage(place.category, place.businessOrigin)}
                          alt={place.name}
                          className="w-full h-full object-cover"
                          fallbackSrc={getCategoryFallbackImage(place.category, place.businessOrigin)}
                        />
                      )}
                      {place.category !== 'navercafe' && (
                        <FavoriteButton
                          placeId={place.id}
                          placeName={place.name}
                          category={place.category}
                          image={place.mainImage || place.galleryImages?.[0] || place.images?.[0]}
                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full flex items-center justify-center bg-black/50"
                        />
                      )}
                      {/* 제휴 할인 배지: 파트너 선택 시에만 표시 */}
                      {selectedPartner && (() => {
                        const activePartner = partners.find(p => {
                          const ids = (p.affiliateBusinessIds || []).map((e: any) => getAffiliateId(e));
                          return ids.includes(place.id) && p.id === selectedPartner;
                        });
                        if (!activePartner) return null;
                        const entry = (activePartner.affiliateBusinessIds || []).find((e: any) => getAffiliateId(e) === place.id);
                        if (entry && typeof entry !== 'string' && (entry as any).badges) {
                          return (
                            <div className="absolute bottom-1.5 right-1.5 flex flex-col gap-0.5 items-end" data-testid={`partner-badge-${place.id}`}>
                              {(entry as any).badges.map((b: any) => (
                                <div key={b.label} className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[11px] font-bold shadow leading-tight whitespace-nowrap">
                                  {b.label} -{b.rate}↓
                                </div>
                              ))}
                            </div>
                          );
                        }
                        const isRaw2 = entry && typeof entry !== 'string' && (entry as any).raw;
                        const discount = getAffiliateDiscount(activePartner, place.id);
                        return (
                          <div
                            className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold shadow leading-tight"
                            data-testid={`partner-badge-${place.id}`}
                          >
                            {isRaw2 ? discount : `-${discount}↓`}
                          </div>
                        );
                      })()}
                    </div>
                    <div className="px-2 py-1.5">
                      <div className="flex items-center gap-1 min-w-0">
                        <h3 className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate flex-1">{place.name}</h3>
                        {place.category === 'youtuber' && place.phone && (
                          <span className="flex items-center gap-0.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0 whitespace-nowrap">
                            <Users className="w-2 h-2" />
                            {place.phone.replace('구독자 ', '')}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#999999] truncate">
                        {place.category === 'youtuber' ? '달랏 유튜버' : place.category === 'navercafe' ? '네이버 카페' : (currentCategory.subcategories.find(s => s.id === place.subcategory || s.fullId === place.subcategory)?.name || CATEGORY_ID_KO[place.subcategory] || CATEGORY_ID_KO[place.category] || place.subcategory)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!businessesLoading && filteredPlaces.length === 0 && (
              <div className="text-center py-12">
                <Building2 className="w-12 h-12 mx-auto text-[#CCCCCC] mb-3" />
                <p className="text-[#999999]">등록된 업소가 없습니다</p>
              </div>
            )}
          </div>
        )}
      </main>

      {showLocationModal && (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/45 backdrop-blur-sm sm:items-center"
          onClick={() => setShowLocationModal(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[28px] bg-white p-5 shadow-2xl dark:bg-[#1E2022] sm:mx-4 sm:rounded-[28px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white"
                style={{ backgroundColor: primaryColor }}
              >
                <Navigation className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">내 주변업소 위치 설정</h2>
                <p className="mt-1 text-sm leading-5 text-[#666666] dark:text-[#A8A8A8]">
                  현재 위치 권한을 허용하거나 달랏의 기준 위치를 직접 설정해 주변 업소를 확인할 수 있습니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLocationModal(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F2F2F7] text-[#555555] dark:bg-[#2C2C2E] dark:text-[#D1D1D6]"
                aria-label="위치 설정 닫기"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {locationError && (
              <div className="mb-4 flex gap-2 rounded-2xl bg-red-50 px-3 py-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="leading-5">{locationError}</p>
              </div>
            )}

            <button
              type="button"
              onClick={requestLocation}
              disabled={locationLoading}
              className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-base font-bold text-white disabled:opacity-70"
              style={{ backgroundColor: primaryColor }}
            >
              {locationLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <MapPin className="h-5 w-5" />}
              현재 위치 권한 허용하기
            </button>

            <div className="mb-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[#8E8E93]">빠른 위치 선택</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { name: "달랏 시내", lat: "11.9404", lng: "108.4583" },
                  { name: "달랏 야시장", lat: "11.9406", lng: "108.4374" },
                  { name: "쑤언흐엉 호수", lat: "11.9410", lng: "108.4450" },
                ].map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setManualLocationName(preset.name);
                      setManualLatitude(preset.lat);
                      setManualLongitude(preset.lng);
                    }}
                    className="rounded-2xl bg-[#F2F2F7] px-2 py-3 text-center text-sm font-semibold text-[#2C2C2E] transition hover:bg-[#E5E5EA] dark:bg-[#2C2C2E] dark:text-[#F5F5F7] dark:hover:bg-[#3A3A3C]"
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-[#8E8E93]">위치 이름</span>
                <input
                  value={manualLocationName}
                  onChange={(e) => setManualLocationName(e.target.value)}
                  className="w-full rounded-2xl border border-[#E5E5EA] bg-white px-4 py-3 text-sm font-medium text-[#1A1A1A] outline-none focus:border-[#8E7CC3] dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
                  placeholder="예: 달랏 시내"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#8E8E93]">위도</span>
                  <input
                    value={manualLatitude}
                    onChange={(e) => setManualLatitude(e.target.value)}
                    inputMode="decimal"
                    className="w-full rounded-2xl border border-[#E5E5EA] bg-white px-4 py-3 text-sm font-medium text-[#1A1A1A] outline-none focus:border-[#8E7CC3] dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
                    placeholder="11.9404"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold text-[#8E8E93]">경도</span>
                  <input
                    value={manualLongitude}
                    onChange={(e) => setManualLongitude(e.target.value)}
                    inputMode="decimal"
                    className="w-full rounded-2xl border border-[#E5E5EA] bg-white px-4 py-3 text-sm font-medium text-[#1A1A1A] outline-none focus:border-[#8E7CC3] dark:border-[#3A3A3C] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
                    placeholder="108.4583"
                  />
                </label>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setShowLocationModal(false)}
                className="flex-1 rounded-2xl bg-[#F2F2F7] px-4 py-3 text-sm font-bold text-[#3A3A3C] dark:bg-[#2C2C2E] dark:text-[#F5F5F7]"
              >
                닫기
              </button>
              <button
                type="button"
                onClick={applyManualLocation}
                className="flex-[1.4] rounded-2xl px-4 py-3 text-sm font-bold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                이 위치로 검색
              </button>
            </div>
          </div>
        </div>
      )}
      
      {selectedPlace && (
        <PlaceDetailView 
          place={selectedPlace} 
          onClose={() => {
            setSelectedPlace(null);
            if (cameFromMyList) {
              setLocation('/my-list');
            } else if (cameFromSearchModal) {
              setShowSearchModal(true);
              setCameFromSearchModal(false);
            }
          }}
          categories={categories}
          setLightboxImages={setLightboxImages}
          setLightboxIndex={setLightboxIndex}
          setLightboxImage={setLightboxImage}
          partnerId={partnerFilterActive ? selectedPartner : null}
        />
      )}


      {lightboxImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={() => setLightboxImage(null)}
        >
          <button
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center z-10"
            data-testid="button-close-lightbox"
          >
            <X className="w-6 h-6 text-white" />
          </button>
          
          {lightboxImages.length > 1 && lightboxIndex > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                const newIndex = lightboxIndex - 1;
                setLightboxIndex(newIndex);
                setLightboxImage(lightboxImages[newIndex]);
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
              data-testid="button-lightbox-prev"
            >
              <ChevronLeft className="w-6 h-6 text-white" />
            </button>
          )}
          
          {lightboxImages.length > 1 && lightboxIndex < lightboxImages.length - 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                const newIndex = lightboxIndex + 1;
                setLightboxIndex(newIndex);
                setLightboxImage(lightboxImages[newIndex]);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center"
              data-testid="button-lightbox-next"
            >
              <ChevronRight className="w-6 h-6 text-white" />
            </button>
          )}
          
          <img 
            src={lightboxImage} 
            alt="확대 이미지" 
            className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          
          {lightboxImages.length > 1 && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {lightboxImages.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(idx);
                    setLightboxImage(lightboxImages[idx]);
                  }}
                  className={`w-2 h-2 rounded-full transition-all ${idx === lightboxIndex ? 'bg-white w-4' : 'bg-white/50'}`}
                  data-testid={`lightbox-dot-${idx}`}
                />
              ))}
            </div>
          )}
        </div>
      )}
      
      {showSearchModal && (
        <SearchModal
          isOpen={showSearchModal}
          onClose={() => {
            setShowSearchModal(false);
            setSearchQuery("");
            setSearchResults([]);
            setParsedSearchInfo("");
          }}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchResults={searchResults}
          setSearchResults={setSearchResults}
          isSearching={isSearching}
          setIsSearching={setIsSearching}
          parsedSearchInfo={parsedSearchInfo}
          setParsedSearchInfo={setParsedSearchInfo}
          primaryColor={primaryColor}
          onSelectPlace={(place) => {
            setSelectedPlace(place);
            setShowSearchModal(false);
            setCameFromSearchModal(true);
          }}
        />
      )}

      {/* 파트너 QR 코드 모달 */}
      {showPartnerQr && selectedPartner && (() => {
        const partner = partners.find(p => p.id === selectedPartner);
        if (!partner) return null;
        const partnerUrl = `https://xinchao.co.kr/places?partner=${partner.id}`;
        return (
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowPartnerQr(false)}
          >
            <div
              className="bg-white dark:bg-[#1E2022] rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-4 mx-4 w-full max-w-xs"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 w-full">
                <img src={partner.image} alt={partner.name} className="w-8 h-8 rounded-full object-cover border-2" style={{ borderColor: partner.color }} onError={e => { (e.target as HTMLImageElement).src = '/category-images/navercafe.svg'; }} />
                <div>
                  <p className="font-bold text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{partner.name}</p>
                  <p className="text-[10px] text-[#999]">{partner.discountNote}</p>
                </div>
                <button className="ml-auto w-7 h-7 flex items-center justify-center rounded-full bg-[#F0F0F0] dark:bg-[#3A3C3E]" onClick={() => setShowPartnerQr(false)}>
                  <X className="w-4 h-4 text-[#666]" />
                </button>
              </div>
              <div className="bg-white p-3 rounded-xl shadow-inner">
                <QRCodeSVG value={partnerUrl} size={200} level="M" />
              </div>
              <div className="w-full">
                <p className="text-[11px] text-[#888] dark:text-[#AAA] text-center font-mono break-all">{partnerUrl}</p>
                <button
                  className="mt-2 w-full py-2 rounded-lg text-sm font-bold text-white flex items-center justify-center gap-1.5"
                  style={{ backgroundColor: partner.color }}
                  onClick={() => navigator.clipboard.writeText(partnerUrl)}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                  URL 복사
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
