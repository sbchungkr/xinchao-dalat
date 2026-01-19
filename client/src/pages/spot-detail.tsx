import { useParams, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { ArrowLeft, Heart, CheckCircle, MapPin, Clock, Tag, Map, Lightbulb } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import spotsData from "@/data/spots.json";
import spotsDetailData from "@/data/spots-detail.json";
import { getSpotImage } from "@/lib/spot-images";

interface SpotDetail {
  name: string;
  description: string;
  highlights: string[];
  tip?: string;
  address: string;
  hours: string;
  price: string;
  mapUrl: string;
  latitude: number;
  longitude: number;
}

const spotsDetail: Record<string, SpotDetail> = spotsDetailData;

export default function SpotDetail() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { user } = useAuth();
  const spotId = params.id || "1";
  
  const spot = spotsDetail[spotId];
  const spotBasic = spotsData.spots.find(s => s.id === spotId);
  
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const savedItems = JSON.parse(localStorage.getItem(`savedItems_${user?.id}`) || "[]");
    const exists = savedItems.some((item: any) => item.id === spotId && item.type === "spot");
    setIsFavorite(exists);
  }, [spotId, user?.id]);

  const toggleFavorite = () => {
    const savedItems = JSON.parse(localStorage.getItem(`savedItems_${user?.id}`) || "[]");
    
    if (isFavorite) {
      const idx = savedItems.findIndex((item: any) => item.id === spotId && item.type === "spot");
      if (idx > -1) savedItems.splice(idx, 1);
    } else {
      const imageUrl = getSpotImage(spotId);
      savedItems.push({ 
        id: spotId, 
        name: spot?.name, 
        type: "spot", 
        category: spotBasic?.category,
        image: imageUrl,
        mapUrl: spot?.mapUrl,
        address: spot?.address,
        latitude: spot?.latitude,
        longitude: spot?.longitude
      });
    }
    
    if (user?.id) localStorage.setItem(`savedItems_${user.id}`, JSON.stringify(savedItems));
    setIsFavorite(!isFavorite);
  };

  const openMaps = () => {
    if (spot?.mapUrl) {
      window.open(spot.mapUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const openGrab = async () => {
    if (!spot) return;
    
    // Use Vietnamese address for Grab compatibility
    // Convert Korean address parts to Vietnamese/English
    let locationText = spot.address || `${spot.name}, Da Nang, Vietnam`;
    
    // Korean to Vietnamese/English address translations
    const translations: Record<string, string> = {
      '다낭': 'Da Nang',
      '꽝남성': 'Quang Nam',
      '호이안': 'Hoi An',
      '거리 선착장': 'Pier',
      '거리': 'Street',
    };
    
    for (const [korean, vietnamese] of Object.entries(translations)) {
      locationText = locationText.replace(new RegExp(korean, 'g'), vietnamese);
    }
    
    // Ensure it ends with Vietnam if not already
    if (!locationText.toLowerCase().includes('vietnam')) {
      locationText += ', Vietnam';
    }
    
    try {
      await navigator.clipboard.writeText(locationText);
      toast({
        title: "주소가 복사되었습니다",
        description: "Grab 앱에서 목적지에 붙여넣기 하세요",
      });
      
      // Open Grab app after short delay
      setTimeout(() => {
        window.location.href = "grab://open";
      }, 500);
    } catch (err) {
      // Clipboard failed - show location in toast for manual copying, don't open Grab
      toast({
        title: "직접 복사해주세요",
        description: locationText,
        duration: 10000,
      });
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
      <div className="max-w-4xl mx-auto">
      <div className="relative h-[250px] md:h-[350px]">
        <img 
          src={getSpotImage(spotId)}
          alt={spot.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        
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

        {spot.tip && (
          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
              <Lightbulb className="w-5 h-5" />
              Tip!
            </h2>
            <div 
              className="flex flex-col gap-2 p-4 rounded-xl"
              style={{ backgroundColor: `${primaryColor}15` }}
            >
              {spot.tip.split('.').filter(s => s.trim()).map((sentence, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span 
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2"
                    style={{ backgroundColor: primaryColor }}
                  />
                  <span className="text-[15px] text-[#666666] dark:text-[#BBBBBB] leading-[22px]">
                    {sentence.trim()}.
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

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
              {spot.price.split('\n').map((line, idx) => (
                <span key={idx}>
                  {line}
                  {idx < spot.price.split('\n').length - 1 && <br />}
                </span>
              ))}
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
          onClick={openGrab}
          className="flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl bg-[#00B14F] transition-opacity hover:opacity-80"
          data-testid="button-grab"
        >
          <span className="text-[15px] font-bold text-white">Grab</span>
        </button>
      </div>
      </div>
    </div>
  );
}
