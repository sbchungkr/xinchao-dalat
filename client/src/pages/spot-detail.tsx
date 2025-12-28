import { useParams, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { ArrowLeft, Heart, CheckCircle, MapPin, Clock, Tag, Map, Navigation } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import spotsData from "@/data/spots.json";
import spotsDetailData from "@/data/spots-detail.json";

interface SpotDetail {
  name: string;
  description: string;
  highlights: string[];
  address: string;
  hours: string;
  price: string;
  mapUrl: string;
}

const spotsDetail: Record<string, SpotDetail> = spotsDetailData;

export default function SpotDetail() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { primaryColor } = useTheme();
  const spotId = params.id || "1";
  
  const spot = spotsDetail[spotId];
  const spotBasic = spotsData.spots.find(s => s.id === spotId);
  
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const savedFavorites = JSON.parse(localStorage.getItem("favoriteSpots") || "[]");
    setIsFavorite(savedFavorites.includes(spotId));
  }, [spotId]);

  const toggleFavorite = () => {
    const savedFavorites = JSON.parse(localStorage.getItem("favoriteSpots") || "[]");
    let updated: string[];
    
    if (isFavorite) {
      updated = savedFavorites.filter((id: string) => id !== spotId);
    } else {
      updated = [...savedFavorites, spotId];
    }
    
    localStorage.setItem("favoriteSpots", JSON.stringify(updated));
    setIsFavorite(!isFavorite);

    const savedItems = JSON.parse(localStorage.getItem("savedItems") || "[]");
    if (!isFavorite) {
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
      const imageUrl = SPOT_IMAGES[spotBasic?.category || "default"] || SPOT_IMAGES["default"];
      savedItems.push({ 
        id: spotId, 
        name: spot?.name, 
        type: "spot", 
        category: spotBasic?.category,
        image: imageUrl,
        mapUrl: spot?.mapUrl
      });
    } else {
      const idx = savedItems.findIndex((item: any) => item.id === spotId && item.type === "spot");
      if (idx > -1) savedItems.splice(idx, 1);
    }
    localStorage.setItem("savedItems", JSON.stringify(savedItems));
  };

  const openMaps = () => {
    if (spot?.mapUrl) {
      window.open(spot.mapUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const goBack = () => {
    setLocation("/spots");
  };

  if (!spot) {
    return (
      <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] flex items-center justify-center">
        <p className="text-[#666666] dark:text-[#BBBBBB]">관광지를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-24">
      <div className="relative h-[250px] md:h-[350px]">
        <div 
          className="w-full h-full bg-gradient-to-br"
          style={{ 
            background: `linear-gradient(135deg, ${primaryColor}40, ${primaryColor}20)` 
          }}
        />
        
        <button
          onClick={goBack}
          className="absolute top-4 left-4 w-11 h-11 rounded-full bg-black/30 flex items-center justify-center transition-opacity hover:opacity-80"
          data-testid="button-back"
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        
        <button
          onClick={toggleFavorite}
          className="absolute top-4 right-4 w-11 h-11 rounded-full bg-black/30 flex items-center justify-center transition-opacity hover:opacity-80"
          data-testid="button-favorite"
        >
          <Heart 
            className={`w-6 h-6 ${isFavorite ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-white"}`}
          />
        </button>
      </div>

      <div 
        className="bg-white dark:bg-[#1A1A1A] rounded-[20px] -mt-5 mx-4 md:mx-5 p-5 md:p-6 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] relative z-10"
      >
        <h1 
          className="text-2xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3"
          data-testid="text-spot-name"
        >
          {spot.name}
        </h1>
        <p className="text-[15px] text-[#666666] dark:text-[#BBBBBB] leading-[22px] mb-5">
          {spot.description}
        </p>

        <div className="mb-5">
          <h2 className="text-[22px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">
            주요 포인트
          </h2>
          <div className="flex flex-wrap gap-2">
            {spot.highlights.map((highlight, index) => (
              <div
                key={index}
                className="flex items-center gap-1 px-3 py-1 rounded-full"
                style={{ backgroundColor: `${primaryColor}15` }}
              >
                <CheckCircle className="w-4 h-4" style={{ color: primaryColor }} />
                <span 
                  className="text-[13px] font-medium"
                  style={{ color: primaryColor }}
                >
                  {highlight}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <MapPin className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
            <span className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-5 flex-1">
              {spot.address}
            </span>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
            <span className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-5 flex-1">
              {spot.hours}
            </span>
          </div>
          <div className="flex items-start gap-3">
            <Tag className="w-[18px] h-[18px] flex-shrink-0 mt-0.5" style={{ color: primaryColor }} />
            <span className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-5 flex-1">
              {spot.price}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-3 mx-4 md:mx-5 mt-5 pb-5">
        <button
          onClick={openMaps}
          className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-white dark:bg-[#1A1A1A] shadow-[0px_2px_4px_rgba(0,0,0,0.08)] transition-opacity hover:opacity-80"
          data-testid="button-view-map"
        >
          <Map className="w-5 h-5" style={{ color: primaryColor }} />
          <span 
            className="text-sm font-semibold"
            style={{ color: primaryColor }}
          >
            지도에서 보기
          </span>
        </button>

        <button
          onClick={openMaps}
          className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl transition-opacity hover:opacity-80"
          style={{ backgroundColor: primaryColor }}
          data-testid="button-directions"
        >
          <Navigation className="w-5 h-5 text-white" />
          <span className="text-sm font-semibold text-white">
            길찾기
          </span>
        </button>
      </div>
    </div>
  );
}
