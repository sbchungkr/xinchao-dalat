import { useState } from "react";
import { Link } from "wouter";
import { Heart, LayoutGrid, MapPin } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useSavedItems } from "@/hooks/use-saved-items";
import spotsData from "@/data/spots.json";
import { getSpotImage } from "@/lib/spot-images";

export default function Spots() {
  const { primaryColor } = useTheme();
  const { isItemSaved, toggleItem } = useSavedItems();
  const categories = ["전체", ...Array.from(new Set(spotsData.spots.map((spot) => spot.category)))];
  const [activeCategory, setActiveCategory] = useState("전체");

  const filteredSpots = activeCategory === "전체"
    ? spotsData.spots
    : spotsData.spots.filter((spot) => spot.category === activeCategory);

  const toggleFavorite = (id: string, name: string) => {
    const spot = spotsData.spots.find((item) => item.id === id);
    toggleItem(id, name, "spot", {
      category: spot?.category,
      image: getSpotImage(id),
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader
        title="달랏 추천 관광지"
        subtitle={`${filteredSpots.length}곳`}
        icon={MapPin}
      />

      <div className="bg-white dark:bg-[#1A1A1A] border-b border-[#E0E0E0] dark:border-[#333333]">
        <div className="flex flex-wrap gap-1 p-2 px-3 max-w-lg lg:max-w-7xl mx-auto">
          {categories.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className="px-3 py-1.5 rounded-full transition-opacity hover:opacity-80 flex items-center gap-1.5"
                style={{ backgroundColor: isSelected ? primaryColor : "#F0F0F0" }}
                data-testid={`filter-${category}`}
              >
                {category === "전체" && (
                  <LayoutGrid
                    className="w-3.5 h-3.5"
                    style={{ color: isSelected ? "#FFFFFF" : "#666666" }}
                  />
                )}
                <span
                  className="text-sm font-medium"
                  style={{ color: isSelected ? "#FFFFFF" : "#666666" }}
                >
                  {category}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <main className="px-2 py-4 max-w-lg lg:max-w-7xl mx-auto">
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
                  onError={(event) => {
                    const target = event.target as HTMLImageElement;
                    target.style.display = "none";
                    target.parentElement!.style.background = `linear-gradient(135deg, ${primaryColor}30, ${primaryColor}15)`;
                  }}
                />
                <button
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    toggleFavorite(spot.id, spot.name);
                  }}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/30 flex items-center justify-center z-10"
                  data-testid={`button-favorite-${spot.id}`}
                >
                  <Heart
                    className={`w-4 h-4 ${isItemSaved(spot.id, "spot") ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white fill-transparent"}`}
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
