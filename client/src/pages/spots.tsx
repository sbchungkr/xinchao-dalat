import { useState, useEffect } from "react";
import { Link } from "wouter";
import { MapPin, Heart, Map } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import spotsData from "@/data/spots.json";
import { getSpotImage } from "@/lib/spot-images";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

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

const createCustomIcon = (color: string) => {
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      background-color: ${color};
      width: 28px;
      height: 28px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 2px solid white;
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        transform: rotate(45deg);
        color: white;
        font-size: 12px;
        font-weight: bold;
      "></div>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
  });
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

  const customIcon = createCustomIcon(primaryColor);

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
          <div className="h-80">
            <MapContainer
              center={[16.0, 108.2]}
              zoom={10}
              style={{ height: "100%", width: "100%" }}
              scrollWheelZoom={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {spotsData.spots.map((spot) => {
                const coords = spotCoordinates[spot.id];
                if (!coords) return null;
                return (
                  <Marker
                    key={spot.id}
                    position={[coords.lat, coords.lng]}
                    icon={customIcon}
                  >
                    <Popup>
                      <div className="text-center">
                        <strong className="text-sm">{spot.name}</strong>
                        <p className="text-xs text-gray-600 mt-1">{spot.category}</p>
                        <Link 
                          href={`/spots/${spot.id}`}
                          className="text-xs text-blue-600 underline mt-1 block"
                        >
                          상세보기
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        </div>
      </main>
    </div>
  );
}
