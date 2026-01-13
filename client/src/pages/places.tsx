import { useState, useEffect, useRef } from "react";
import { Building2, Heart, MapPin, ChevronRight, Sparkles, Utensils, Scissors, Coffee, Flame, ShoppingCart, Building, Hotel, Flag, Gift, ShoppingBag, Wine, MessageCircle, Mic, Waves, ExternalLink, Bike, Phone, Globe, Clock, X, MessageSquare, Car, Eye } from "lucide-react";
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
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("전체");
  const [selectedKoreanSubcat, setSelectedKoreanSubcat] = useState<string>("전체");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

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
              <h2 className="text-2xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{place.name}</h2>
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

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="추천 업소"
        subtitle={expandedCategory && currentCategory ? `${getPlacesCount()}곳` : `${categories.length}개 카테고리`}
        icon={Building2}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        {!expandedCategory && (
          <div className="grid grid-cols-2 gap-3">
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
            <button
              onClick={() => {
                setExpandedCategory(null);
                setSelectedSubcategory("전체");
              }}
              className="flex items-center gap-2 text-sm text-[#666666] dark:text-[#BBBBBB] mb-4 hover:text-[#1A1A1A] dark:hover:text-white transition-colors"
              data-testid="button-back-categories"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              전체 카테고리
            </button>
            
            <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
              {currentCategory.name}
            </h2>
            
            {currentCategory.subcategories && currentCategory.subcategories.length > 0 && (
              <div 
                ref={scrollRef}
                className="overflow-x-auto mb-4 -mx-4 px-4 scrollbar-hide"
              >
                <div className="flex flex-wrap gap-2 max-w-full" style={{ maxHeight: '76px' }}>
                  <button
                    onClick={() => {
                      setSelectedSubcategory("전체");
                      setSelectedKoreanSubcat("전체");
                    }}
                    className="px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap"
                    style={{
                      backgroundColor: selectedSubcategory === "전체" ? primaryColor : '#F0F0F0',
                      color: selectedSubcategory === "전체" ? '#FFFFFF' : '#666666',
                    }}
                    data-testid="filter-all"
                  >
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
              <div className="overflow-x-auto mb-4 -mx-4 px-4 scrollbar-hide">
                <div className="flex gap-1.5 w-max">
                  {koreanRestaurantCategories.map((cat) => (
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
              <div className="grid grid-cols-2 gap-3">
                {filteredPlaces.map((place) => (
                  <div
                    key={place.id}
                    className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                    onMouseEnter={() => setHoveredCard(place.id)}
                    onMouseLeave={() => setHoveredCard(null)}
                    data-testid={`place-card-${place.id}`}
                  >
                    <div className="aspect-[3/2] relative">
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
                      {hoveredCard === place.id && (
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center transition-opacity">
                          <button
                            onClick={() => setSelectedPlace(place)}
                            className="px-4 py-2 rounded-full text-sm font-medium text-white flex items-center gap-1.5"
                            style={{ backgroundColor: primaryColor }}
                            data-testid={`button-detail-${place.id}`}
                          >
                            <Eye className="w-4 h-4" />
                            상세보기
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate mb-1">{place.name}</h3>
                      <p className="text-xs text-[#999999]">
                        {currentCategory.subcategories.find(s => s.id === place.subcategory)?.name || place.subcategory}
                      </p>
                    </div>
                    <div className="px-3 pb-3">
                      <button
                        onClick={() => setSelectedPlace(place)}
                        className="w-full py-2 rounded-lg text-xs font-medium text-white flex items-center justify-center gap-1"
                        style={{ backgroundColor: primaryColor }}
                        data-testid={`button-view-${place.id}`}
                      >
                        <Eye className="w-3 h-3" />
                        상세보기
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {isKoreanRestaurantSelected && filteredKoreanRestaurants.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {filteredKoreanRestaurants.map((restaurant, idx) => (
                  <div
                    key={idx}
                    className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]"
                    onMouseEnter={() => setHoveredCard(`korean-${idx}`)}
                    onMouseLeave={() => setHoveredCard(null)}
                    data-testid={`korean-restaurant-${idx}`}
                  >
                    <div className="aspect-[3/2] relative">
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
                      {hoveredCard === `korean-${idx}` && (
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center transition-opacity">
                          <button
                            onClick={() => openMap(restaurant.mapUrl)}
                            className="px-4 py-2 rounded-full text-sm font-medium text-white flex items-center gap-1.5"
                            style={{ backgroundColor: primaryColor }}
                            data-testid={`button-map-korean-${idx}`}
                          >
                            <MapPin className="w-4 h-4" />
                            지도보기
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <h3 className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate mb-1">{restaurant.name}</h3>
                      <p className="text-xs text-[#999999]">{restaurant.category}</p>
                    </div>
                    <div className="px-3 pb-3">
                      <button
                        onClick={() => openMap(restaurant.mapUrl)}
                        className="w-full py-2 rounded-lg text-xs font-medium text-white flex items-center justify-center gap-1"
                        style={{ backgroundColor: primaryColor }}
                        data-testid={`button-view-korean-${idx}`}
                      >
                        <MapPin className="w-3 h-3" />
                        지도보기
                      </button>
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
    </div>
  );
}
