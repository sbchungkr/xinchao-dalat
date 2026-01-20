import { useState, useEffect } from "react";
import { Link } from "wouter";
import { MapPin, Heart, LayoutGrid, Landmark, Store, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import spotsData from "@/data/spots.json";
import { getSpotImage } from "@/lib/spot-images";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "전체": LayoutGrid,
  "랜드마크": Landmark,
  "시장": Store,
};

export default function Spots() {
  const { primaryColor } = useTheme();
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const loadFavorites = () => {
      const saved = localStorage.getItem(`savedItems_${user?.id}`);
      if (saved) {
        const items = JSON.parse(saved);
        const spotIds = items
          .filter((item: any) => item.type === "spot")
          .map((item: any) => item.id);
        setFavorites(spotIds);
      }
    };
    loadFavorites();
    
    window.addEventListener("storage", loadFavorites);
    return () => window.removeEventListener("storage", loadFavorites);
  }, [user?.id]);

  const toggleFavorite = (id: string, name: string) => {
    const savedItems = JSON.parse(localStorage.getItem(`savedItems_${user?.id}`) || "[]");
    const exists = savedItems.some((item: any) => item.id === id && item.type === "spot");
    
    if (exists) {
      const idx = savedItems.findIndex((item: any) => item.id === id && item.type === "spot");
      if (idx > -1) savedItems.splice(idx, 1);
      setFavorites(prev => prev.filter(f => f !== id));
    } else {
      const spot = spotsData.spots.find(s => s.id === id);
      const imageUrl = getSpotImage(id);
      savedItems.push({ 
        id, 
        name, 
        type: "spot", 
        category: spot?.category,
        image: imageUrl
      });
      setFavorites(prev => [...prev, id]);
    }
    if (user?.id) localStorage.setItem(`savedItems_${user.id}`, JSON.stringify(savedItems));
  };

  const categories = ["전체", ...Array.from(new Set(spotsData.spots.map(s => s.category)))];
  const [activeCategory, setActiveCategory] = useState("전체");

  const filteredSpots = activeCategory === "전체" 
    ? spotsData.spots 
    : spotsData.spots.filter(s => s.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="추천 관광지"
        subtitle={`${filteredSpots.length}곳`}
        icon={MapPin}
      />

      <div className="bg-white dark:bg-[#1A1A1A] border-b border-[#E0E0E0] dark:border-[#333333]">
        <div className="flex flex-wrap gap-1 p-2 px-3 max-w-lg lg:max-w-7xl mx-auto">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat;
            const showIcon = cat === "전체";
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
                {showIcon && (
                  <LayoutGrid 
                    className="w-3.5 h-3.5" 
                    style={{ color: isSelected ? '#FFFFFF' : '#666666' }}
                  />
                )}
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

      <main className="px-4 py-4 max-w-lg lg:max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {filteredSpots.map((spot) => (
            <Link 
              key={spot.id}
              href={`/spots/${spot.id}`}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden block hover-elevate active-elevate-2"
              data-testid={`card-spot-${spot.id}`}
            >
              <div className="relative h-24">
                <img
                  src={getSpotImage(spot.id)}
                  alt={spot.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.parentElement!.style.background = `linear-gradient(135deg, ${primaryColor}30, ${primaryColor}15)`;
                  }}
                />
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleFavorite(spot.id, spot.name);
                  }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/30 flex items-center justify-center z-10"
                  data-testid={`button-favorite-${spot.id}`}
                >
                  <Heart 
                    className={`w-4 h-4 ${favorites.includes(spot.id) ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white fill-transparent"}`}
                    strokeWidth={1.5}
                  />
                </button>
                <div className="absolute bottom-2 left-2">
                  <span className="text-xs px-2 py-1 rounded-full text-white bg-black/60">
                    {spot.category}
                  </span>
                </div>
              </div>
              <div className="p-2.5">
                <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] text-sm mb-0.5 line-clamp-1">
                  {spot.name}
                </h3>
                <p className="text-xs text-[#666666] dark:text-[#BBBBBB] line-clamp-2">
                  {spot.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

      </main>
    </div>
  );
}
