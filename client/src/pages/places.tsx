import { useState } from "react";
import { Link } from "wouter";
import { Building2, Heart, Star } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import placesData from "@/data/places.json";

export default function Places() {
  const { primaryColor } = useTheme();
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("favoritePlaces");
    return saved ? JSON.parse(saved) : [];
  });

  const toggleFavorite = (id: string, name: string) => {
    const updated = favorites.includes(id)
      ? favorites.filter(f => f !== id)
      : [...favorites, id];
    setFavorites(updated);
    localStorage.setItem("favoritePlaces", JSON.stringify(updated));

    const savedItems = JSON.parse(localStorage.getItem("savedItems") || "[]");
    if (updated.includes(id)) {
      const place = placesData.places.find(p => p.id === id);
      savedItems.push({ id, name, type: "place", category: place?.category });
    } else {
      const idx = savedItems.findIndex((item: any) => item.id === id && item.type === "place");
      if (idx > -1) savedItems.splice(idx, 1);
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

      <div className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 py-3">
        <div className="flex gap-2 overflow-x-auto max-w-lg mx-auto scrollbar-hide">
          {placesData.categories.map((cat) => (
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
        <div className="space-y-3">
          {filteredPlaces.map((place) => (
            <Link 
              key={place.id}
              href={`/places/${place.id}`}
              className="block"
            >
              <div
                className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] flex hover:shadow-md transition-shadow"
                data-testid={`card-place-${place.id}`}
              >
                <div 
                  className="w-24 h-24 flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${primaryColor}20` }}
                >
                  <Building2 className="w-8 h-8" style={{ color: primaryColor }} />
                </div>
                <div className="flex-1 p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] text-sm line-clamp-1">
                        {place.name}
                      </h3>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFavorite(place.id, place.name);
                        }}
                        className="flex-shrink-0 ml-2"
                        data-testid={`button-favorite-${place.id}`}
                      >
                        <Heart 
                          className={`w-4 h-4 ${favorites.includes(place.id) ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-[#999999]"}`}
                        />
                      </button>
                    </div>
                    <p className="text-xs text-[#666666] dark:text-[#BBBBBB] line-clamp-1 mt-0.5">
                      {place.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span 
                      className="text-xs px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {place.category}
                    </span>
                    {place.rating && (
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-[#FFC107] text-[#FFC107]" />
                        <span className="text-xs font-medium text-[#666666] dark:text-[#BBBBBB]">
                          {place.rating}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
