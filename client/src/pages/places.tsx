import { useState, useEffect } from "react";
import { Building2, Heart, MapPin, ChevronDown, ChevronRight, Sparkles, Utensils, Scissors, Coffee, Flame, ShoppingCart, Building, Hotel, Flag, Gift, ShoppingBag, Wine, MessageCircle, Mic, Waves, ExternalLink, Bike, Phone, Globe, Clock, X, MessageSquare, Car } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import placesData from "@/data/places.json";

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
}

interface KoreanRestaurant {
  name: string;
  menu: string;
  category: string;
  mapUrl: string;
  badge?: string;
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
};

const SAMPLE_IMAGES: Record<string, string> = {
  "massage": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "restaurant": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
  "barbershop": "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&h=300&fit=crop",
  "cafe": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop",
  "sauna": "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&h=300&fit=crop",
  "mart": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
  "realestate": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&h=300&fit=crop",
  "hotel": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop",
  "golf": "https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=400&h=300&fit=crop",
  "souvenir": "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=300&fit=crop",
  "imitation": "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=400&h=300&fit=crop",
  "bar": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop",
  "talkingbar": "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=400&h=300&fit=crop",
  "karaoke": "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop",
  "poolvilla": "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=400&h=300&fit=crop",
  "motorbike": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
};

export default function Places() {
  const { primaryColor } = useTheme();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<{categoryId: string, subcategoryId: string} | null>(null);
  const [selectedKoreanSubcat, setSelectedKoreanSubcat] = useState<string>("전체");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  const categories = placesData.categories as Category[];
  const places = placesData.places as Place[];
  const koreanRestaurants = placesData.koreanRestaurants as KoreanRestaurant[];
  const koreanRestaurantCategories = placesData.koreanRestaurantCategories as string[];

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
      setSelectedSubcategory(null);
    } else {
      setExpandedCategory(categoryId);
      setSelectedSubcategory(null);
    }
  };

  const selectSubcategory = (categoryId: string, subcategoryId: string) => {
    setSelectedSubcategory({ categoryId, subcategoryId });
    setSelectedKoreanSubcat("전체");
  };

  const getFilteredPlaces = () => {
    if (!selectedSubcategory) return [];
    
    if (selectedSubcategory.categoryId === "restaurant" && selectedSubcategory.subcategoryId === "korean") {
      return [];
    }
    
    return places.filter(p => 
      p.category === selectedSubcategory.categoryId && 
      p.subcategory === selectedSubcategory.subcategoryId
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

  const PlaceDetailView = ({ place, onClose }: { place: Place; onClose: () => void }) => {
    return (
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center">
        <div className="bg-white dark:bg-[#2A2C2E] w-full max-w-lg rounded-t-3xl max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-300">
          <div className="relative">
            <img 
              src={place.images?.[0] || SAMPLE_IMAGES[place.category] || SAMPLE_IMAGES["massage"]}
              alt={place.name}
              className="w-full aspect-video object-cover"
            />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center"
              data-testid="button-close-detail"
            >
              <X className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={(e) => toggleFavorite(e, place.id, place.name, place.category)}
              className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center"
              data-testid="button-favorite-detail"
            >
              <Heart 
                className={`w-5 h-5 ${favorites.includes(place.id) ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
              />
            </button>
          </div>
          
          <div className="p-4 space-y-4">
            <div>
              <h2 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{place.name}</h2>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">{place.description}</p>
            </div>
            
            <div className="space-y-3">
              {place.hours && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#444444] flex items-center justify-center">
                    <Clock className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
                  </div>
                  <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{place.hours}</span>
                </div>
              )}
              
              {place.phone && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#444444] flex items-center justify-center">
                    <Phone className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
                  </div>
                  <a href={`tel:${place.phone}`} className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{place.phone}</a>
                </div>
              )}
              
              {place.website && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#444444] flex items-center justify-center">
                    <Globe className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
                  </div>
                  <a href={place.website} target="_blank" rel="noopener noreferrer" className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] underline">{place.website}</a>
                </div>
              )}
              
              {place.address && (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#444444] flex items-center justify-center">
                    <MapPin className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
                  </div>
                  <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{place.address}</span>
                </div>
              )}
            </div>
            
            {place.menu && place.menu.length > 0 && (
              <div>
                <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">메뉴 가격표</h3>
                <div className="bg-[#F8F9FA] dark:bg-[#1A1A1A] rounded-xl p-3 space-y-2">
                  {place.menu.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{item.name}</span>
                      <span className="text-sm font-medium" style={{ color: primaryColor }}>{item.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {place.notices && place.notices.length > 0 && (
              <div>
                <h3 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">업소 공지사항</h3>
                <div className="bg-[#FFF8E1] dark:bg-[#3D3000] rounded-xl p-3 space-y-1">
                  {place.notices.map((notice, idx) => (
                    <p key={idx} className="text-sm text-[#8B6914] dark:text-[#FFD54F]">• {notice}</p>
                  ))}
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-3 gap-2 pt-2">
              {place.kakaoUrl && (
                <button
                  onClick={() => openLink(place.kakaoUrl!)}
                  className="py-3 rounded-xl text-sm font-medium bg-[#FEE500] text-[#3C1E1E] flex flex-col items-center gap-1"
                  data-testid="button-kakao"
                >
                  <MessageSquare className="w-5 h-5" />
                  카카오톡
                </button>
              )}
              
              <button
                onClick={() => openMap(place.mapUrl)}
                className="py-3 rounded-xl text-sm font-medium text-white flex flex-col items-center gap-1"
                style={{ backgroundColor: primaryColor }}
                data-testid="button-detail-map"
              >
                <MapPin className="w-5 h-5" />
                지도보기
              </button>
              
              {place.grabUrl && (
                <button
                  onClick={() => openLink(place.grabUrl!)}
                  className="py-3 rounded-xl text-sm font-medium bg-[#00B14F] text-white flex flex-col items-center gap-1"
                  data-testid="button-grab"
                >
                  <Car className="w-5 h-5" />
                  그랩
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const isKoreanRestaurantSelected = selectedSubcategory?.categoryId === "restaurant" && selectedSubcategory?.subcategoryId === "korean";

  const filteredPlaces = getFilteredPlaces();
  const filteredKoreanRestaurants = isKoreanRestaurantSelected ? getFilteredKoreanRestaurants() : [];

  const getCategoryCount = (categoryId: string) => {
    if (categoryId === "imitation") {
      return places.filter(p => p.category === categoryId).length;
    }
    return places.filter(p => p.category === categoryId).length;
  };

  const getSubcategoryCount = (categoryId: string, subcategoryId: string) => {
    if (categoryId === "restaurant" && subcategoryId === "korean") {
      return koreanRestaurants.length;
    }
    return places.filter(p => p.category === categoryId && p.subcategory === subcategoryId).length;
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="추천 업소"
        subtitle={`${categories.length}개 카테고리`}
        icon={Building2}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        {!expandedCategory && !selectedSubcategory && (
          <div className="grid grid-cols-2 gap-3">
            {categories.map((category) => {
              const IconComponent = CATEGORY_ICONS[category.icon] || Building2;
              const hasSubcategories = category.subcategories && category.subcategories.length > 0;
              const count = getCategoryCount(category.id);

              return (
                <button
                  key={category.id}
                  onClick={() => toggleCategory(category.id)}
                  className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow text-left"
                  data-testid={`category-${category.id}`}
                >
                  <div className="aspect-[4/3] relative overflow-hidden">
                    <img 
                      src={SAMPLE_IMAGES[category.id] || SAMPLE_IMAGES["massage"]}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <h3 className="font-bold text-white text-sm">{category.name}</h3>
                      <p className="text-xs text-white/80">
                        {hasSubcategories ? `${category.subcategories.length}개 세부` : `${count}개 업소`}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {expandedCategory && !selectedSubcategory && (
          <div>
            <button
              onClick={() => setExpandedCategory(null)}
              className="flex items-center gap-2 text-sm text-[#666666] dark:text-[#BBBBBB] mb-4 hover:text-[#1A1A1A] dark:hover:text-white transition-colors"
              data-testid="button-back-categories"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              전체 카테고리
            </button>
            
            <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
              {categories.find(c => c.id === expandedCategory)?.name}
            </h2>
            
            {(() => {
              const category = categories.find(c => c.id === expandedCategory);
              if (!category) return null;
              
              const hasSubcategories = category.subcategories && category.subcategories.length > 0;
              
              if (hasSubcategories) {
                return (
                  <div className="grid grid-cols-2 gap-3">
                    {category.subcategories.map((sub) => {
                      const subCount = getSubcategoryCount(category.id, sub.id);
                      
                      return (
                        <button
                          key={sub.id}
                          onClick={() => selectSubcategory(category.id, sub.id)}
                          className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow text-left"
                          data-testid={`subcategory-${category.id}-${sub.id}`}
                        >
                          <h4 className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{sub.name}</h4>
                          <p className="text-xs text-[#999999]">{subCount}개 업소</p>
                        </button>
                      );
                    })}
                  </div>
                );
              } else {
                const categoryPlaces = places.filter(p => p.category === category.id);
                return (
                  <div className="grid grid-cols-2 gap-3">
                    {categoryPlaces.map((place) => (
                      <div
                        key={place.id}
                        onClick={() => setSelectedPlace(place)}
                        className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                        data-testid={`place-card-${place.id}`}
                      >
                        <div className="aspect-[4/3] relative">
                          <img 
                            src={SAMPLE_IMAGES[place.category] || SAMPLE_IMAGES["massage"]}
                            alt={place.name}
                            className="w-full h-full object-cover"
                          />
                          <button
                            onClick={(e) => toggleFavorite(e, place.id, place.name, place.category)}
                            className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center bg-black/50 backdrop-blur-sm"
                            data-testid={`button-favorite-${place.id}`}
                          >
                            <Heart 
                              className={`w-4 h-4 ${favorites.includes(place.id) ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
                            />
                          </button>
                        </div>
                        <div className="p-3">
                          <h3 className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate mb-1">{place.name}</h3>
                          <p className="text-xs text-[#999999] line-clamp-1 mb-2">{place.description}</p>
                          <button
                            onClick={(e) => { e.stopPropagation(); openMap(place.mapUrl); }}
                            className="w-full py-2 rounded-lg text-xs font-medium text-white flex items-center justify-center gap-1"
                            style={{ backgroundColor: primaryColor }}
                            data-testid={`button-map-${place.id}`}
                          >
                            <MapPin className="w-3 h-3" />
                            지도보기
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              }
            })()}
          </div>
        )}

        {selectedSubcategory && !isKoreanRestaurantSelected && (
          <div>
            <button
              onClick={() => setSelectedSubcategory(null)}
              className="flex items-center gap-2 text-sm text-[#666666] dark:text-[#BBBBBB] mb-4 hover:text-[#1A1A1A] dark:hover:text-white transition-colors"
              data-testid="button-back-subcategories"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              {categories.find(c => c.id === selectedSubcategory.categoryId)?.name}
            </button>
            
            <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
              {categories.find(c => c.id === selectedSubcategory.categoryId)?.subcategories.find(s => s.id === selectedSubcategory.subcategoryId)?.name}
            </h2>
            
            {filteredPlaces.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {filteredPlaces.map((place) => (
                  <div
                    key={place.id}
                    onClick={() => setSelectedPlace(place)}
                    className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                    data-testid={`place-card-${place.id}`}
                  >
                    <div className="aspect-[4/3] relative">
                      <img 
                        src={SAMPLE_IMAGES[place.category] || SAMPLE_IMAGES["massage"]}
                        alt={place.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={(e) => toggleFavorite(e, place.id, place.name, place.category)}
                        className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center bg-black/50 backdrop-blur-sm"
                        data-testid={`button-favorite-${place.id}`}
                      >
                        <Heart 
                          className={`w-4 h-4 ${favorites.includes(place.id) ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
                        />
                      </button>
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate mb-1">{place.name}</h3>
                      <p className="text-xs text-[#999999] line-clamp-1 mb-2">{place.description}</p>
                      <button
                        onClick={(e) => { e.stopPropagation(); openMap(place.mapUrl); }}
                        className="w-full py-2 rounded-lg text-xs font-medium text-white flex items-center justify-center gap-1"
                        style={{ backgroundColor: primaryColor }}
                        data-testid={`button-map-${place.id}`}
                      >
                        <MapPin className="w-3 h-3" />
                        지도보기
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Building2 className="w-12 h-12 mx-auto text-[#CCCCCC] mb-3" />
                <p className="text-[#999999]">등록된 업소가 없습니다</p>
              </div>
            )}
          </div>
        )}

        {isKoreanRestaurantSelected && (
          <div>
            <button
              onClick={() => setSelectedSubcategory(null)}
              className="flex items-center gap-2 text-sm text-[#666666] dark:text-[#BBBBBB] mb-4 hover:text-[#1A1A1A] dark:hover:text-white transition-colors"
              data-testid="button-back-korean"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              식당
            </button>
            
            <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
              다낭 한식 맛집 리스트
            </h2>
            
            <div className="overflow-x-auto mb-4 -mx-4 px-4">
              <div className="flex gap-1.5 w-max">
                {koreanRestaurantCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedKoreanSubcat(cat)}
                    className="px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap"
                    style={{
                      backgroundColor: selectedKoreanSubcat === cat ? primaryColor : '#F0F0F0',
                      color: selectedKoreanSubcat === cat ? '#FFFFFF' : '#666666',
                    }}
                    data-testid={`korean-filter-${cat}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {filteredKoreanRestaurants.map((restaurant, idx) => (
                <div
                  key={idx}
                  onClick={() => openMap(restaurant.mapUrl)}
                  className="bg-white dark:bg-[#2A2C2E] rounded-xl p-3.5 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                  data-testid={`korean-restaurant-${idx}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h4 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] text-sm">{restaurant.name}</h4>
                        {restaurant.badge && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#FF6B6B] text-white">
                            {restaurant.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#999999]">{restaurant.menu}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#F5F5F5] dark:bg-[#444444] text-[#666666] dark:text-[#BBBBBB]">
                        {restaurant.category}
                      </span>
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: `${primaryColor}15` }}
                      >
                        <ExternalLink className="w-4 h-4" style={{ color: primaryColor }} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>
      
      {selectedPlace && (
        <PlaceDetailView place={selectedPlace} onClose={() => setSelectedPlace(null)} />
      )}
    </div>
  );
}
