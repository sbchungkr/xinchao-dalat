import { useState } from "react";
import { Link } from "wouter";
import { MapPin, Heart } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import spotsData from "@/data/spots.json";

const SPOT_IMAGES: Record<string, string> = {
  "해변": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=300&fit=crop",
  "다리": "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=300&fit=crop",
  "자연": "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
  "시장": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
  "문화": "https://images.unsplash.com/photo-1528181304800-259b08848526?w=400&h=300&fit=crop",
  "테마파크": "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=400&h=300&fit=crop",
  "역사": "https://images.unsplash.com/photo-1548013146-72479768bada?w=400&h=300&fit=crop",
  "default": "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=400&h=300&fit=crop"
};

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
      const imageUrl = SPOT_IMAGES[spot?.category || "default"] || SPOT_IMAGES["default"];
      savedItems.push({ 
        id, 
        name, 
        type: "spot", 
        category: spot?.category,
        image: imageUrl
      });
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
        <div className="flex flex-wrap gap-1.5 max-w-lg mx-auto justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className="px-2 py-0.5 rounded-full text-sm font-medium transition-colors"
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
            <Link 
              key={spot.id}
              href={`/spots/${spot.id}`}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden block hover-elevate active-elevate-2"
              data-testid={`card-spot-${spot.id}`}
            >
              <div className="relative h-28">
                <img
                  src={SPOT_IMAGES[spot.category] || SPOT_IMAGES["default"]}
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
