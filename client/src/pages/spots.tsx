import { useState } from "react";
import { MapPin, Heart, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import spotsData from "@/data/spots.json";

export default function Spots() {
  const { primaryColor } = useTheme();
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("favoriteSpots");
    return saved ? JSON.parse(saved) : [];
  });

  const toggleFavorite = (id: string, name: string) => {
    const updated = favorites.includes(id)
      ? favorites.filter(f => f !== id)
      : [...favorites, id];
    setFavorites(updated);
    localStorage.setItem("favoriteSpots", JSON.stringify(updated));

    const savedItems = JSON.parse(localStorage.getItem("savedItems") || "[]");
    if (updated.includes(id)) {
      const spot = spotsData.spots.find(s => s.id === id);
      savedItems.push({ id, name, type: "spot", category: spot?.category });
    } else {
      const idx = savedItems.findIndex((item: any) => item.id === id && item.type === "spot");
      if (idx > -1) savedItems.splice(idx, 1);
    }
    localStorage.setItem("savedItems", JSON.stringify(savedItems));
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

      <div className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 py-3">
        <div className="flex gap-2 overflow-x-auto max-w-lg mx-auto scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors"
              style={{
                backgroundColor: activeCategory === cat ? primaryColor : undefined,
                color: activeCategory === cat ? "white" : "#666666"
              }}
              data-testid={`filter-${cat}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="grid grid-cols-2 gap-3">
          {filteredSpots.map((spot) => (
            <div 
              key={spot.id}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
              data-testid={`card-spot-${spot.id}`}
            >
              <div className="relative h-28 bg-gradient-to-br from-[#5DBDBD]/20 to-[#7DD4D4]/20">
                <button
                  onClick={() => toggleFavorite(spot.id, spot.name)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 dark:bg-black/50 flex items-center justify-center"
                  data-testid={`button-favorite-${spot.id}`}
                >
                  <Heart 
                    className={`w-4 h-4 ${favorites.includes(spot.id) ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-[#999999]"}`}
                  />
                </button>
                <div className="absolute bottom-2 left-2">
                  <span 
                    className="text-xs px-2 py-1 rounded-full text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {spot.category}
                  </span>
                </div>
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] text-sm mb-1 line-clamp-1">
                  {spot.name}
                </h3>
                <p className="text-xs text-[#666666] dark:text-[#BBBBBB] line-clamp-2 mb-2">
                  {spot.description}
                </p>
                {spot.mapUrl && (
                  <a
                    href={spot.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium"
                    style={{ color: primaryColor }}
                  >
                    <ExternalLink className="w-3 h-3" />
                    지도 보기
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
