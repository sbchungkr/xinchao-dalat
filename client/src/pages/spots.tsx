import { useState, useEffect } from "react";
import { Link } from "wouter";
import { MapPin, Heart, Map } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import spotsData from "@/data/spots.json";
import { getSpotImage } from "@/lib/spot-images";

const spotCoordinates: Record<string, { lat: number; lng: number }> = {
  "1": { lat: 16.0678, lng: 108.2227 },
  "2": { lat: 16.0670, lng: 108.2235 },
  "3": { lat: 16.0611, lng: 108.2272 },
  "4": { lat: 16.0600, lng: 108.2240 },
  "5": { lat: 16.0544, lng: 108.2456 },
  "6": { lat: 16.1091, lng: 108.2747 },
  "7": { lat: 16.1001, lng: 108.2777 },
  "8": { lat: 15.9977, lng: 107.9877 },
  "9": { lat: 16.0045, lng: 108.2631 },
  "10": { lat: 15.9122, lng: 108.3519 },
  "11": { lat: 15.9031, lng: 108.3297 },
  "12": { lat: 15.8801, lng: 108.3350 },
  "13": { lat: 15.8773, lng: 108.3285 },
  "14": { lat: 16.0340, lng: 108.1840 },
  "15": { lat: 15.9800, lng: 108.0150 },
  "16": { lat: 15.7637, lng: 108.1234 },
};

export default function Spots() {
  const { primaryColor } = useTheme();
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const loadFavorites = () => {
      const saved = localStorage.getItem("savedItems");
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
  }, []);

  const toggleFavorite = (id: string, name: string) => {
    const savedItems = JSON.parse(localStorage.getItem("savedItems") || "[]");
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
        <div className="flex flex-wrap gap-y-1.5 gap-x-0 max-w-lg mx-auto justify-start">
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

        <div className="mt-6 bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
          <div className="flex items-center gap-2 p-4 border-b border-[#E0E0E0] dark:border-[#404244]">
            <Map className="w-5 h-5" style={{ color: primaryColor }} />
            <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">관광지 지도</h3>
          </div>
          <div className="relative h-80">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d122267.33604955392!2d108.11545876743865!3d16.047078703846915!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x314219c792252a13%3A0xfc14e3a044436f37!2z64uk64Kg!5e0!3m2!1sko!2skr!4v1704000000000!5m2!1sko!2skr"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="다낭 관광지 지도"
            />
          </div>
          <div className="p-3 bg-[#F8F9FA] dark:bg-[#1A1A1A]">
            <div className="flex flex-wrap gap-2">
              {filteredSpots.slice(0, 6).map((spot) => (
                <Link
                  key={spot.id}
                  href={`/spots/${spot.id}`}
                  className="text-xs px-2 py-1 rounded-full bg-white dark:bg-[#2A2C2E] text-[#666666] dark:text-[#BBBBBB] border border-[#E0E0E0] dark:border-[#404244] hover-elevate"
                  data-testid={`map-link-${spot.id}`}
                >
                  {spot.name}
                </Link>
              ))}
              {filteredSpots.length > 6 && (
                <span className="text-xs px-2 py-1 text-[#999999]">
                  +{filteredSpots.length - 6}곳
                </span>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
