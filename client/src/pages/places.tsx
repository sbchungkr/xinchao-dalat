import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Building2, Heart, Eye, LayoutGrid, Hotel, Utensils, Coffee, Sparkles, ShoppingBag, Pill, Bike, Music, Wine, ShoppingCart, Waves } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import placesData from "@/data/places.json";
import mikazukiImage from "@assets/미카즈키온천_1766918427816.jpg";
import hotSpringParkImage from "@assets/핫스프링파크_1766918431636.jpg";

const CATEGORY_ICONS: Record<string, any> = {
  "전체": LayoutGrid,
  "호텔": Hotel,
  "식당": Utensils,
  "카페": Coffee,
  "마사지": Sparkles,
  "쇼핑": ShoppingBag,
  "약국": Pill,
  "바이크렌탈": Bike,
  "클럽": Music,
  "주점": Wine,
  "마트": ShoppingCart,
  "워터파크": Waves,
};

const PLACE_IMAGES_BY_ID: Record<string, string> = {
  "17": mikazukiImage,
  "18": hotSpringParkImage,
};

const SAMPLE_IMAGES: Record<string, string> = {
  "마사지": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "식당": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
  "호텔": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop",
  "카페": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop",
  "쇼핑": "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=400&h=300&fit=crop",
  "약국": "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=400&h=300&fit=crop",
  "바이크렌탈": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  "클럽": "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=400&h=300&fit=crop",
  "주점": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop",
  "마트": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
  "워터파크": "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&h=300&fit=crop",
};

function getPlaceImage(placeId: string, category: string): string {
  return PLACE_IMAGES_BY_ID[placeId] || SAMPLE_IMAGES[category] || SAMPLE_IMAGES["마사지"];
}

export default function Places() {
  const { primaryColor } = useTheme();
  const [favorites, setFavorites] = useState<string[]>([]);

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

  const toggleFavorite = (e: React.MouseEvent, id: string, name: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const savedItems = JSON.parse(localStorage.getItem("savedItems") || "[]");
    const exists = savedItems.some((item: any) => item.id === id && (item.type === "restaurant" || item.type === "place"));
    
    if (exists) {
      const idx = savedItems.findIndex((item: any) => item.id === id && (item.type === "place" || item.type === "restaurant"));
      if (idx > -1) savedItems.splice(idx, 1);
      setFavorites(prev => prev.filter(f => f !== id));
    } else {
      const place = placesData.places.find(p => p.id === id);
      const imageUrl = getPlaceImage(place?.id || "", place?.category || "마사지");
      savedItems.push({ 
        id, 
        name, 
        type: "restaurant", 
        category: place?.category,
        image: imageUrl
      });
      setFavorites(prev => [...prev, id]);
    }
    localStorage.setItem("savedItems", JSON.stringify(savedItems));
  };

  const [activeCategory, setActiveCategory] = useState("전체");

  const filteredPlaces = activeCategory === "전체" 
    ? placesData.places 
    : placesData.places.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="추천 업소"
        subtitle={`${filteredPlaces.length}곳`}
        icon={Building2}
      />

      <div className="bg-white dark:bg-[#1A1A1A] border-b border-[#E0E0E0] dark:border-[#333333] overflow-x-auto">
        <div className="grid grid-rows-2 grid-flow-col gap-1 p-2 px-3 w-max min-w-full">
          {placesData.categories.map((cat) => {
            const IconComponent = CATEGORY_ICONS[cat] || LayoutGrid;
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="px-3 py-1.5 rounded-full transition-opacity hover:opacity-80 flex items-center gap-1.5"
                style={{
                  backgroundColor: isSelected ? primaryColor : '#F0F0F0',
                }}
                data-testid={`filter-${cat}`}
              >
                <IconComponent 
                  className="w-3.5 h-3.5" 
                  style={{ color: isSelected ? '#FFFFFF' : '#666666' }}
                />
                <span
                  className="text-sm font-medium"
                  style={{ color: isSelected ? '#FFFFFF' : '#666666' }}
                >
                  {cat}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <main className="px-4 py-4 max-w-lg lg:max-w-6xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {filteredPlaces.map((place) => (
            <div
              key={place.id}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
              data-testid={`card-place-${place.id}`}
            >
              <Link href={`/places/${place.id}`} className="block relative">
                <img
                  src={getPlaceImage(place.id, place.category)}
                  alt={place.name}
                  className="w-full aspect-[16/9] object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.parentElement!.style.backgroundColor = `${primaryColor}20`;
                  }}
                />
                <button
                  onClick={(e) => toggleFavorite(e, place.id, place.name)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/30 flex items-center justify-center"
                  data-testid={`button-favorite-${place.id}`}
                >
                  <Heart 
                    className={`w-4 h-4 ${favorites.includes(place.id) ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white fill-transparent"}`}
                    strokeWidth={1.5}
                  />
                </button>
              </Link>

              <div className="p-2.5">
                <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] text-sm line-clamp-1 mb-1">
                  {place.name}
                </h3>
                
                <div className="mb-2 flex items-center gap-1">
                  {(() => {
                    const IconComponent = CATEGORY_ICONS[place.category] || LayoutGrid;
                    return <IconComponent className="w-3.5 h-3.5 text-[#666666] dark:text-[#BBBBBB]" />;
                  })()}
                  <span className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                    {place.category}
                  </span>
                </div>

                <Link href={`/places/${place.id}`}>
                  <button
                    className="w-full py-1 rounded-full text-xs font-medium text-white transition-opacity hover:opacity-90 flex items-center justify-center gap-1"
                    style={{ backgroundColor: primaryColor }}
                    data-testid={`button-detail-${place.id}`}
                  >
                    <Eye className="w-3 h-3" />
                    상세보기
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
