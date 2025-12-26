import { useState } from "react";
import { MapPin, Heart, ExternalLink, ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import spotsData from "@/data/spots.json";

export default function Spots() {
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
      <header className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 pt-12 pb-4 sticky top-0 z-40">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]" data-testid="text-page-title">
              관광지
            </h1>
            <span className="ml-auto text-sm text-[#666666] dark:text-[#BBBBBB]">
              {filteredSpots.length}곳
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === cat
                    ? "bg-[#5DBDBD] text-white"
                    : "bg-[#F0F0F0] dark:bg-[#404244] text-[#666666] dark:text-[#BBBBBB]"
                }`}
                data-testid={`filter-${cat}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="grid grid-cols-2 gap-3">
          {filteredSpots.map((spot) => (
            <div
              key={spot.id}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
              data-testid={`card-spot-${spot.id}`}
            >
              <div className="relative aspect-[4/3] bg-gradient-to-br from-[#5DBDBD]/20 to-[#7DD4D4]/20 flex items-center justify-center">
                <MapPin className="w-8 h-8 text-[#5DBDBD]" />
                <button
                  onClick={() => toggleFavorite(spot.id, spot.name)}
                  className="absolute top-2 right-2 w-8 h-8 bg-white/80 dark:bg-black/50 rounded-full flex items-center justify-center"
                  data-testid={`button-favorite-${spot.id}`}
                >
                  <Heart 
                    className={`w-4 h-4 ${
                      favorites.includes(spot.id) 
                        ? "fill-[#F44336] text-[#F44336]" 
                        : "text-[#666666]"
                    }`} 
                  />
                </button>
              </div>
              <div className="p-3">
                <span className="text-xs text-[#5DBDBD] font-medium">
                  {spot.category}
                </span>
                <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mt-1 line-clamp-1">
                  {spot.name}
                </h3>
                <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mt-1 line-clamp-2">
                  {spot.description}
                </p>
                {spot.mapUrl && (
                  <a
                    href={spot.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 mt-2 text-xs text-[#5DBDBD] font-medium"
                    data-testid={`link-map-${spot.id}`}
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
