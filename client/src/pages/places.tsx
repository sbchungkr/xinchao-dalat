import { useState } from "react";
import { Utensils, Heart, Star, ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import placesData from "@/data/places.json";

export default function Places() {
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
      <header className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 pt-12 pb-4 sticky top-0 z-40">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]" data-testid="text-page-title">
              맛집/장소
            </h1>
            <span className="ml-auto text-sm text-[#666666] dark:text-[#BBBBBB]">
              {filteredPlaces.length}곳
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {placesData.categories.map((cat) => (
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
        <div className="space-y-3">
          {filteredPlaces.map((place) => (
            <div
              key={place.id}
              className="bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] flex"
              data-testid={`card-place-${place.id}`}
            >
              <div className="w-24 h-24 bg-gradient-to-br from-[#FF9800]/20 to-[#FFB74D]/20 flex items-center justify-center flex-shrink-0">
                <Utensils className="w-8 h-8 text-[#FF9800]" />
              </div>
              <div className="flex-1 p-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs text-[#FF9800] font-medium">
                        {place.category}
                      </span>
                      <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">
                        {place.name}
                      </h3>
                    </div>
                    <button
                      onClick={() => toggleFavorite(place.id, place.name)}
                      className="flex-shrink-0"
                      data-testid={`button-favorite-${place.id}`}
                    >
                      <Heart 
                        className={`w-5 h-5 ${
                          favorites.includes(place.id) 
                            ? "fill-[#F44336] text-[#F44336]" 
                            : "text-[#999999]"
                        }`} 
                      />
                    </button>
                  </div>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mt-1 line-clamp-1">
                    {place.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-[#FFC107] text-[#FFC107]" />
                    <span className="text-xs font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {place.rating}
                    </span>
                  </div>
                  <span className="text-xs text-[#999999]">
                    {place.reviews}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
