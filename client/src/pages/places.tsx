import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Building2, Heart, MapPin, Sparkles, Utensils, Scissors, Coffee, Flame, ShoppingCart, Building, Hotel, Flag, Gift, ShoppingBag, Wine, MessageCircle, Mic, Waves, Bike, Phone, Globe, Clock, ChevronLeft, ChevronDown, ChevronUp, ChevronRight, Car, Eye, Music, X, LayoutGrid } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import placesData from "@/data/places.json";
import karaokeImage from "@assets/karaoke_1768330394110.webp";
import motorbikeImage from "@assets/bike_1768330406250.jpg";
import rentcarImage from "@assets/generated_images/white_suv_driving_in_city.png";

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
        className="relative overflow-hidden rounded-2xl p-5 shadow-lg"
        style={{
          background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E53 50%, #FFA07A 100%)',
          minHeight: '180px',
        }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 left-4 w-20 h-20 rounded-full border-4 border-white/30" />
          <div className="absolute bottom-4 right-4 w-32 h-32 rounded-full border-4 border-white/20" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border-2 border-white/10" />
        </div>
        
        <div className="relative z-10 flex flex-col h-full justify-between" style={{ minHeight: '150px' }}>
          <div className="text-center">
            <p className="text-white/90 text-sm font-medium tracking-wide">신짜오다낭 회원 할인</p>
            <h3 className="text-white text-lg font-bold mt-1 px-2 truncate">{placeName}</h3>
          </div>
          
          <div className="text-center my-4">
            <div className="inline-block bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3">
              <span className="text-white text-4xl font-black tracking-tight">{discountRate}</span>
              <span className="text-white text-2xl font-bold ml-1">OFF</span>
            </div>
          </div>
          
          <div className="flex items-end justify-between">
            <p className="text-white/80 text-xs">사장님 감사합니다~</p>
            <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm rounded-lg px-2 py-1">
              <span className="text-white text-[10px] font-bold">XinChào</span>
              <span className="text-white/80 text-[10px]">다낭</span>
            </div>
          </div>
        </div>
        
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.03) 10px, rgba(255,255,255,0.03) 20px)',
          }}
        />
      </div>
      <p className="text-center text-[10px] text-gray-400 dark:text-gray-500 mt-2">
        * 결제 전 화면을 보여주세요 (캡처 불가)
      </p>
    </div>
  );
};

interface Place {
  id: string;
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
  grabUrl?: string;
  images?: string[];
  galleryImages?: string[];
  services?: string[];
  alerts?: PlaceAlert[];
  menuTitle?: string;
  latitude?: number;
  longitude?: number;
}

interface KoreanRestaurant {
  name: string;
  menu: string;
  category: string;
  mapUrl: string;
  badge?: string;
  description?: string;
  address?: string;
  phone?: string;
  hours?: string;
  website?: string;
  services?: string[];
  menuItems?: { name: string; price: string }[];
  galleryImages?: string[];
  alerts?: PlaceAlert[];
  kakaoUrl?: string;
  latitude?: number;
  longitude?: number;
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
};

const SAMPLE_IMAGES: Record<string, string> = {
  "massage": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "restaurant": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
  "barbershop": "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=300&fit=crop",
  "cafe": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop",
  "sauna": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop",
  "mart": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
  "realestate": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&h=300&fit=crop",
  "hotel": "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=400&h=300&fit=crop",
  "golf": "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=400&h=300&fit=crop",
  "souvenir": "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop",
  "imitation": "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=400&h=300&fit=crop",
  "bar": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop",
  "talkingbar": "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=400&h=300&fit=crop",
  "karaoke": karaokeImage,
  "poolvilla": "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&h=300&fit=crop",
  "rentcar": rentcarImage,
  "motorbike": motorbikeImage,
  "club": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop",
};

export default function Places() {
  const { primaryColor } = useTheme();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("전체");
  const [selectedKoreanSubcat, setSelectedKoreanSubcat] = useState<string>("전체");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [selectedKoreanRestaurant, setSelectedKoreanRestaurant] = useState<KoreanRestaurant | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const categories = (placesData.categories as Category[]).filter(c => c.id !== "exchange");
  const staticPlaces = placesData.places as Place[];
  const koreanRestaurants = placesData.koreanRestaurants as KoreanRestaurant[];
  const koreanRestaurantCategories = placesData.koreanRestaurantCategories as string[];

  // Fetch approved business registrations from API
  const { data: approvedBusinesses } = useQuery<{ businesses: any[]; total: number }>({
    queryKey: ["/api/businesses", { limit: 500 }],
    queryFn: () => fetch("/api/businesses?limit=500").then(res => res.json()),
    staleTime: 1000 * 60 * 5, // 5 minutes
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
            if (bh.weekday && typeof bh.weekday === "string") parts.push(`평일: ${bh.weekday}`);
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
      
      // Get fallback image based on category
      const categoryId = b.categoryId || "";
      const fallbackImage = SAMPLE_IMAGES[categoryId] || SAMPLE_IMAGES["massage"];
      const mainImage = b.mainImage || fallbackImage;
      
      return {
        id: `business-${b.id}`,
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
        images: [mainImage],
        galleryImages: galleryArr.length > 0 ? galleryArr : undefined,
        services: servicesArr.length > 0 ? servicesArr : undefined,
        alerts: alertsArr.length > 0 ? alertsArr : undefined,
        menuTitle: b.menuTitle || undefined,
        latitude: b.latitude || undefined,
        longitude: b.longitude || undefined,
      };
    });
    
    // Categories that should use ONLY database businesses (no static places)
    const dbOnlyCategories = ["realestate"];
    
    // Filter out exchange offices and db-only categories from static places
    const filteredStaticPlaces = staticPlaces.filter(p => 
      p.category !== "exchange" && !dbOnlyCategories.includes(p.category)
    );
    
    // Featured businesses first, then static places, then regular businesses
    // Filter out exchange offices from business places
    const featuredBusinesses = businessPlaces.filter((p, i) => 
      p.category !== "exchange" && registrations[i]?.isFeatured
    );
    const regularBusinesses = businessPlaces.filter((p, i) => 
      p.category !== "exchange" && !registrations[i]?.isFeatured
    );
    
    return [...featuredBusinesses, ...filteredStaticPlaces, ...regularBusinesses];
  }, [staticPlaces, approvedBusinesses]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const placeId = urlParams.get('id');
    if (placeId) {
      const foundPlace = places.find(p => p.id === placeId);
      if (foundPlace) {
        setSelectedPlace(foundPlace);
        window.history.replaceState({}, '', '/places');
      }
    }
  }, [places]);

  useEffect(() => {
    const loadFavorites = () => {
      const saved = localStorage.getItem("savedItems");
      if (saved) {
        const items = JSON.parse(saved);
        const placeIds = items
          .filter((item: any) => item.type === "restaurant" || item.type === "place")
          .map((item: any) => item.id);
        setFavorites(placeIds);
      }
    };
    loadFavorites();
    window.addEventListener("storage", loadFavorites);
    return () => window.removeEventListener("storage", loadFavorites);
  }, []);

  const toggleFavorite = (e: React.MouseEvent, id: string, name: string, category: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const savedItems = JSON.parse(localStorage.getItem("savedItems") || "[]");
    const exists = savedItems.some((item: any) => item.id === id && (item.type === "restaurant" || item.type === "place"));
    
    if (exists) {
      const idx = savedItems.findIndex((item: any) => item.id === id && (item.type === "place" || item.type === "restaurant"));
      if (idx > -1) savedItems.splice(idx, 1);
      setFavorites(prev => prev.filter(f => f !== id));
    } else {
      savedItems.push({ 
        id, 
        name, 
        type: "restaurant", 
        category,
        image: SAMPLE_IMAGES[category] || SAMPLE_IMAGES["massage"]
      });
      setFavorites(prev => [...prev, id]);
    }
    localStorage.setItem("savedItems", JSON.stringify(savedItems));
  };

  const toggleCategory = (categoryId: string) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
      setSelectedSubcategory("전체");
    } else {
      setExpandedCategory(categoryId);
      setSelectedSubcategory("전체");
      setSelectedKoreanSubcat("전체");
    }
  };

  const getCurrentCategory = () => {
    return categories.find(c => c.id === expandedCategory);
  };

  const getFilteredPlaces = () => {
    if (!expandedCategory) return [];
    
    const category = getCurrentCategory();
    if (!category) return [];

    if (selectedSubcategory === "전체") {
      return places.filter(p => p.category === expandedCategory);
    }
    
    return places.filter(p => 
      p.category === expandedCategory && 
      p.subcategory === selectedSubcategory
    );
  };

  const getFilteredKoreanRestaurants = () => {
    if (selectedKoreanSubcat === "전체") {
      return koreanRestaurants;
    }
    return koreanRestaurants.filter(r => r.category === selectedKoreanSubcat);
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
    if (place.latitude && place.longitude) {
      const grabDeepLink = `grab://open?screenType=BOOKING&dropoffLatLng=${place.latitude},${place.longitude}&dropoffAddress=${encodeURIComponent(place.address || place.name)}`;
      const grabWebFallback = `https://grab.onelink.me/2695613898?af_dp=${encodeURIComponent(grabDeepLink)}`;
      
      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = grabDeepLink;
      document.body.appendChild(iframe);
      
      setTimeout(() => {
        document.body.removeChild(iframe);
        window.open(grabWebFallback, '_blank');
      }, 1500);
    } else if (place.address) {
      const grabSearchUrl = `https://grab.onelink.me/2695613898?af_dp=${encodeURIComponent(`grab://open?screenType=BOOKING&dropoffAddress=${encodeURIComponent(place.address)}`)}`;
      window.open(grabSearchUrl, '_blank');
    }
  };

  const PlaceDetailView = ({ place, onClose }: { place: Place; onClose: () => void }) => {
    const categoryInfo = currentCategoryForDetail(place.category);
    const subcategoryName = categoryInfo?.subcategories.find(s => s.id === place.subcategory)?.name || place.subcategory;
    const activeAlerts = place.alerts?.filter(a => a.isActive) || [];
    const [expandedAlerts, setExpandedAlerts] = useState<string[]>([]);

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
            <div className="relative w-full aspect-[3/2]">
              <img 
                src={place.images?.[0] || SAMPLE_IMAGES[place.category] || SAMPLE_IMAGES["massage"]}
                alt={place.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
              
              <button
                onClick={onClose}
                className="absolute top-12 left-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center z-10"
                data-testid="button-close-detail"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <button
                onClick={(e) => toggleFavorite(e, place.id, place.name, place.category)}
                className="absolute top-12 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center z-10"
                data-testid="button-favorite-detail"
              >
                <Heart 
                  className={`w-5 h-5 ${favorites.includes(place.id) ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
                />
              </button>
            </div>

            <div className="relative -mt-8 mx-3 bg-white dark:bg-[#2A2C2E] rounded-3xl shadow-2xl pb-6">
              <div className="p-5 space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{place.name}</h2>
                  <p className="text-xs text-[#999999] dark:text-[#888888] mt-0.5">{subcategoryName}</p>
                  <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-3 leading-relaxed">{place.description}</p>
                </div>

                {place.galleryImages && place.galleryImages.length > 0 && (
                  <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
                    {place.galleryImages.slice(0, 4).map((img, idx) => (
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
                        <img src={img} alt={`사진 ${idx + 1}`} className="w-full h-full object-cover" />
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
                        const canExpand = hasExpandableContent || hasDetails;
                        
                        return (
                          <div key={alert.id} className={`${style.bg} rounded-xl overflow-hidden`}>
                            <button
                              onClick={() => canExpand && toggleAlert(alert.id)}
                              className={`w-full p-4 text-left ${canExpand ? 'cursor-pointer' : 'cursor-default'}`}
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
                              <div className="px-4 pb-4 pt-0">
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

                {place.services && place.services.length > 0 && (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      서비스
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
                
                {place.menu && place.menu.length > 0 && (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      {place.menuTitle || "메뉴 가격표"}
                    </h3>
                    <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl overflow-hidden">
                      {place.menu.map((item, idx) => {
                        const priceNum = item.price.replace(/[^0-9]/g, '');
                        const formattedPrice = priceNum ? Number(priceNum).toLocaleString('ko-KR') + ' VND' : item.price;
                        return (
                          <div 
                            key={idx} 
                            className={`flex justify-between items-center px-4 py-3 ${idx !== place.menu!.length - 1 ? 'border-b border-[#E8E8E8] dark:border-[#333333]' : ''}`}
                          >
                            <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</span>
                            <span className="text-sm font-medium" style={{ color: primaryColor }}>{formattedPrice}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                <div className="space-y-1 pt-2">
                  {place.address && (
                    <div className="flex items-start gap-3 py-2">
                      <MapPin className="w-4 h-4 text-[#999999] mt-0.5 shrink-0" />
                      <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] leading-relaxed">{place.address}</span>
                    </div>
                  )}
                  
                  {place.hours && (
                    <div className="flex items-center gap-3 py-2">
                      <Clock className="w-4 h-4 text-[#999999] shrink-0" />
                      <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{place.hours}</span>
                    </div>
                  )}
                  
                  {place.phone && (
                    <div className="flex items-center gap-3 py-2">
                      <Phone className="w-4 h-4 text-[#999999] shrink-0" />
                      <a href={`tel:${place.phone}`} className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{place.phone}</a>
                    </div>
                  )}
                  
                  {place.website && (
                    <div className="flex items-center gap-3 py-2">
                      <Globe className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                      <a 
                        href={place.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm underline"
                        style={{ color: primaryColor }}
                        data-testid="link-website"
                      >
                        {place.website}
                      </a>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2 pt-4">
                  {place.kakaoUrl && (
                    <button
                      onClick={() => openKakaoTalk(place.kakaoUrl!)}
                      className="flex-1 py-3.5 rounded-full text-sm font-medium bg-[#FEE500] text-[#3C1E1E] flex items-center justify-center gap-2"
                      data-testid="button-kakao"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#3C1E1E">
                        <path d="M12 3C6.48 3 2 6.58 2 11c0 2.8 1.86 5.27 4.66 6.67-.15.52-.58 2.03-.67 2.35-.1.38.14.37.3.27.12-.08 1.94-1.32 2.73-1.86.64.1 1.3.15 1.98.15 5.52 0 10-3.58 10-8S17.52 3 12 3z"/>
                      </svg>
                      카톡문의
                    </button>
                  )}
                  
                  <button
                    onClick={() => openGoogleMaps(place.mapUrl)}
                    className="flex-1 py-3.5 rounded-full text-sm font-medium text-white flex items-center justify-center gap-2"
                    style={{ backgroundColor: primaryColor }}
                    data-testid="button-detail-map"
                  >
                    <MapPin className="w-4 h-4" />
                    위치보기
                  </button>
                  
                  {(place.latitude && place.longitude) || place.address ? (
                    <button
                      onClick={() => openGrabApp(place)}
                      className="flex-1 py-3.5 rounded-full text-sm font-medium bg-[#00B14F] text-white flex items-center justify-center gap-2"
                      data-testid="button-grab"
                    >
                      <Car className="w-4 h-4" />
                      Grab
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
            
            <div className="h-6 bg-[#E8E8E8] dark:bg-[#1A1A1A]" />
          </div>
        </div>
      </div>
    );
  };

  const KoreanRestaurantDetailView = ({ restaurant, onClose }: { restaurant: KoreanRestaurant; onClose: () => void }) => {
    const activeAlerts = restaurant.alerts?.filter(a => a.isActive) || [];
    const [expandedAlerts, setExpandedAlerts] = useState<string[]>([]);

    const toggleAlert = (alertId: string) => {
      setExpandedAlerts(prev => 
        prev.includes(alertId) 
          ? prev.filter(id => id !== alertId)
          : [...prev, alertId]
      );
    };

    const openGrabForKorean = () => {
      if (restaurant.latitude && restaurant.longitude) {
        const grabDeepLink = `grab://open?screenType=BOOKING&dropoffLatLng=${restaurant.latitude},${restaurant.longitude}&dropoffAddress=${encodeURIComponent(restaurant.address || restaurant.name)}`;
        const grabWebFallback = `https://grab.onelink.me/2695613898?af_dp=${encodeURIComponent(grabDeepLink)}`;
        
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = grabDeepLink;
        document.body.appendChild(iframe);
        
        setTimeout(() => {
          document.body.removeChild(iframe);
          window.open(grabWebFallback, '_blank');
        }, 1500);
      } else if (restaurant.address) {
        const grabSearchUrl = `https://grab.onelink.me/2695613898?af_dp=${encodeURIComponent(`grab://open?screenType=BOOKING&dropoffAddress=${encodeURIComponent(restaurant.address)}`)}`;
        window.open(grabSearchUrl, '_blank');
      }
    };

    return (
      <div className="fixed inset-0 z-50 bg-[#E8E8E8] dark:bg-[#1A1A1A] animate-in fade-in duration-300">
        <div className="h-full w-full overflow-y-auto">
          <div className="relative min-h-full">
            <div className="relative w-full aspect-[3/2]">
              <img 
                src={SAMPLE_IMAGES["restaurant"]}
                alt={restaurant.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
              
              <button
                onClick={onClose}
                className="absolute top-12 left-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center z-10"
                data-testid="button-close-korean-detail"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <button
                onClick={(e) => toggleFavorite(e, `korean-${restaurant.name}`, restaurant.name, "restaurant")}
                className="absolute top-12 right-4 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center z-10"
                data-testid="button-favorite-korean-detail"
              >
                <Heart 
                  className={`w-5 h-5 ${favorites.includes(`korean-${restaurant.name}`) ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
                />
              </button>
            </div>

            <div className="relative -mt-8 mx-3 bg-white dark:bg-[#2A2C2E] rounded-3xl shadow-2xl pb-6">
              <div className="p-5 space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{restaurant.name}</h2>
                  <p className="text-xs text-[#999999] dark:text-[#888888] mt-0.5">{restaurant.category} · {restaurant.menu}</p>
                  {restaurant.description && (
                    <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-3 leading-relaxed">{restaurant.description}</p>
                  )}
                </div>

                {restaurant.galleryImages && restaurant.galleryImages.length > 0 && (
                  <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
                    {restaurant.galleryImages.slice(0, 4).map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setLightboxImages(restaurant.galleryImages!);
                          setLightboxIndex(idx);
                          setLightboxImage(img);
                        }}
                        className="flex-shrink-0 w-20 h-20 rounded-md overflow-hidden"
                        data-testid={`gallery-image-kr-${idx}`}
                      >
                        <img src={img} alt={`사진 ${idx + 1}`} className="w-full h-full object-cover" />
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
                        const canExpand = hasExpandableContent || hasDetails;
                        
                        return (
                          <div key={alert.id} className={`${style.bg} rounded-xl overflow-hidden`}>
                            <button
                              onClick={() => canExpand && toggleAlert(alert.id)}
                              className={`w-full p-4 text-left ${canExpand ? 'cursor-pointer' : 'cursor-default'}`}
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
                              <div className="px-4 pb-4 pt-0">
                                <div className="border-t border-current/10 pt-3">
                                  {alert.details && (
                                    <p className={`text-xs ${style.text} opacity-70 leading-relaxed whitespace-pre-line`}>{alert.details}</p>
                                  )}
                                  {(alert.type === 'discount' || alert.type === 'coupon') && alert.discountRate && (
                                    <DiscountCard placeName={restaurant.name} discountRate={alert.discountRate} />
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

                {restaurant.services && restaurant.services.length > 0 && (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      서비스
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {restaurant.services.map((service, idx) => (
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
                
                {restaurant.menuItems && restaurant.menuItems.length > 0 && (
                  <div>
                    <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full" style={{ backgroundColor: primaryColor }} />
                      메뉴 가격표
                    </h3>
                    <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl overflow-hidden">
                      {restaurant.menuItems.map((item, idx) => {
                        const priceNum = item.price.replace(/[^0-9]/g, '');
                        const formattedPrice = priceNum ? Number(priceNum).toLocaleString('ko-KR') + ' VND' : item.price;
                        return (
                          <div 
                            key={idx} 
                            className={`flex justify-between items-center px-4 py-3 ${idx !== restaurant.menuItems!.length - 1 ? 'border-b border-[#E8E8E8] dark:border-[#333333]' : ''}`}
                          >
                            <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</span>
                            <span className="text-sm font-medium" style={{ color: primaryColor }}>{formattedPrice}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                <div className="space-y-1 pt-2">
                  {restaurant.address && (
                    <div className="flex items-start gap-3 py-2">
                      <MapPin className="w-4 h-4 text-[#999999] mt-0.5 shrink-0" />
                      <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] leading-relaxed">{restaurant.address}</span>
                    </div>
                  )}
                  
                  {restaurant.hours && (
                    <div className="flex items-center gap-3 py-2">
                      <Clock className="w-4 h-4 text-[#999999] shrink-0" />
                      <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{restaurant.hours}</span>
                    </div>
                  )}
                  
                  {restaurant.phone && (
                    <div className="flex items-center gap-3 py-2">
                      <Phone className="w-4 h-4 text-[#999999] shrink-0" />
                      <a href={`tel:${restaurant.phone}`} className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{restaurant.phone}</a>
                    </div>
                  )}
                  
                  {restaurant.website && (
                    <div className="flex items-center gap-3 py-2">
                      <Globe className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
                      <a 
                        href={restaurant.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm underline"
                        style={{ color: primaryColor }}
                      >
                        {restaurant.website}
                      </a>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2 pt-4">
                  {restaurant.kakaoUrl && (
                    <button
                      onClick={() => openKakaoTalk(restaurant.kakaoUrl!)}
                      className="flex-1 py-3.5 rounded-full text-sm font-medium bg-[#FEE500] text-[#3C1E1E] flex items-center justify-center gap-2"
                      data-testid="button-kakao-korean"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="#3C1E1E">
                        <path d="M12 3C6.48 3 2 6.58 2 11c0 2.8 1.86 5.27 4.66 6.67-.15.52-.58 2.03-.67 2.35-.1.38.14.37.3.27.12-.08 1.94-1.32 2.73-1.86.64.1 1.3.15 1.98.15 5.52 0 10-3.58 10-8S17.52 3 12 3z"/>
                      </svg>
                      카톡문의
                    </button>
                  )}
                  
                  <button
                    onClick={() => openGoogleMaps(restaurant.mapUrl)}
                    className="flex-1 py-3.5 rounded-full text-sm font-medium text-white flex items-center justify-center gap-2"
                    style={{ backgroundColor: primaryColor }}
                    data-testid="button-map-korean"
                  >
                    <MapPin className="w-4 h-4" />
                    위치보기
                  </button>
                  
                  {(restaurant.latitude && restaurant.longitude) || restaurant.address ? (
                    <button
                      onClick={openGrabForKorean}
                      className="flex-1 py-3.5 rounded-full text-sm font-medium bg-[#00B14F] text-white flex items-center justify-center gap-2"
                      data-testid="button-grab-korean"
                    >
                      <Car className="w-4 h-4" />
                      Grab
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
            
            <div className="h-6 bg-[#E8E8E8] dark:bg-[#1A1A1A]" />
          </div>
        </div>
      </div>
    );
  };

  const isKoreanRestaurantSelected = expandedCategory === "restaurant" && selectedSubcategory === "korean";
  const filteredPlaces = getFilteredPlaces();
  const filteredKoreanRestaurants = isKoreanRestaurantSelected ? getFilteredKoreanRestaurants() : [];
  const currentCategory = getCurrentCategory();

  const getPlacesCount = () => {
    if (!expandedCategory) return 0;
    if (isKoreanRestaurantSelected) {
      return filteredKoreanRestaurants.length;
    }
    return filteredPlaces.length;
  };

  const getTotalPlacesCount = () => {
    // Count only database businesses (non-exchange) to match admin dashboard
    const registrations = approvedBusinesses?.businesses || [];
    const nonExchangeBusinessCount = registrations.filter((b: any) => b.categoryId !== "exchange").length;
    return nonExchangeBusinessCount;
  };

  const handleBackPress = () => {
    if (expandedCategory) {
      setExpandedCategory(null);
      setSelectedSubcategory("전체");
      setSelectedKoreanSubcat("전체");
    }
  };

  const CategoryIcon = currentCategory ? CATEGORY_ICONS[currentCategory.icon] || Building2 : Building2;

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="다낭 핫플레이스"
        subtitle={expandedCategory && currentCategory ? `${currentCategory.name} ${getPlacesCount()}곳` : `${categories.length}개 카테고리 ${getTotalPlacesCount()}곳`}
        icon={Building2}
        onBack={expandedCategory ? handleBackPress : undefined}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-7xl mx-auto">
        {!expandedCategory && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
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
                      src={SAMPLE_IMAGES[category.id] || SAMPLE_IMAGES["massage"]}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <h3 className="font-bold text-white text-base flex items-center gap-1.5">
                        <IconComponent className="w-4 h-4" />
                        {category.name}
                      </h3>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {expandedCategory && currentCategory && (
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
                    onClick={() => {
                      setSelectedSubcategory("전체");
                      setSelectedKoreanSubcat("전체");
                    }}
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
                      onClick={() => {
                        setSelectedSubcategory(sub.id);
                        if (sub.id === "korean") {
                          setSelectedKoreanSubcat("전체");
                        }
                      }}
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

            {isKoreanRestaurantSelected && (
              <div className="mb-4">
                <div className="flex flex-wrap gap-1.5">
                  {koreanRestaurantCategories.filter(cat => cat !== "전체").map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedKoreanSubcat(cat)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap border"
                      style={{
                        backgroundColor: selectedKoreanSubcat === cat ? `${primaryColor}20` : 'transparent',
                        borderColor: selectedKoreanSubcat === cat ? primaryColor : '#E0E0E0',
                        color: selectedKoreanSubcat === cat ? primaryColor : '#666666',
                      }}
                      data-testid={`korean-filter-${cat}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!isKoreanRestaurantSelected && filteredPlaces.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                {filteredPlaces.map((place) => (
                  <div
                    key={place.id}
                    className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                    data-testid={`place-card-${place.id}`}
                  >
                    <div 
                      className="aspect-[3/2] relative cursor-pointer"
                      onClick={() => setSelectedPlace(place)}
                    >
                      <img 
                        src={place.images?.[0] || SAMPLE_IMAGES[place.category] || SAMPLE_IMAGES["massage"]}
                        alt={place.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={(e) => toggleFavorite(e, place.id, place.name, place.category)}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center bg-black/50"
                        data-testid={`button-favorite-${place.id}`}
                      >
                        <Heart 
                          className="w-5 h-5" 
                          fill={favorites.includes(place.id) ? "#FF6B6B" : "none"}
                          stroke={favorites.includes(place.id) ? "#FF6B6B" : "white"}
                        />
                      </button>
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-base text-[#1A1A1A] dark:text-[#ECEDEE] truncate mb-1">{place.name}</h3>
                      <p className="text-xs text-[#999999]">
                        {currentCategory.subcategories.find(s => s.id === place.subcategory)?.name || place.subcategory}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {isKoreanRestaurantSelected && filteredKoreanRestaurants.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
                {filteredKoreanRestaurants.map((restaurant, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                    data-testid={`korean-restaurant-${idx}`}
                  >
                    <div 
                      className="aspect-[3/2] relative cursor-pointer"
                      onClick={() => setSelectedKoreanRestaurant(restaurant)}
                    >
                      <img 
                        src={SAMPLE_IMAGES["restaurant"]}
                        alt={restaurant.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(e, `korean-${idx}`, restaurant.name, "restaurant");
                        }}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center bg-black/50"
                        data-testid={`button-favorite-korean-${idx}`}
                      >
                        <Heart 
                          className="w-5 h-5" 
                          fill={favorites.includes(`korean-${idx}`) ? "#FF6B6B" : "none"}
                          stroke={favorites.includes(`korean-${idx}`) ? "#FF6B6B" : "white"}
                        />
                      </button>
                      {restaurant.badge && (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#FF6B6B] text-white text-[10px] font-medium">
                          {restaurant.badge}
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-base text-[#1A1A1A] dark:text-[#ECEDEE] truncate mb-1">{restaurant.name}</h3>
                      <p className="text-xs text-[#999999]">{restaurant.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!isKoreanRestaurantSelected && filteredPlaces.length === 0 && (
              <div className="text-center py-12">
                <Building2 className="w-12 h-12 mx-auto text-[#CCCCCC] mb-3" />
                <p className="text-[#999999]">등록된 업소가 없습니다</p>
              </div>
            )}
          </div>
        )}
      </main>
      
      {selectedPlace && (
        <PlaceDetailView place={selectedPlace} onClose={() => setSelectedPlace(null)} />
      )}

      {selectedKoreanRestaurant && (
        <KoreanRestaurantDetailView restaurant={selectedKoreanRestaurant} onClose={() => setSelectedKoreanRestaurant(null)} />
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
    </div>
  );
}
