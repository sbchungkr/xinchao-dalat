import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Lightbulb, Heart, X } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { useSearch } from "wouter";
import travelTipsData from "@/data/travel-tips.json";
import * as LucideIcons from "lucide-react";

import transportImage from "@assets/stock_images/taxi_car_transportat_d2d351a7.jpg";
import foodImage from "@assets/stock_images/vietnamese_food_pho__119931d1.jpg";
import michelinImage from "@assets/stock_images/michelin_star_restau_94e1e440.jpg";
import itineraryImage from "@assets/stock_images/travel_itinerary_cal_e3a74726.jpg";
import cultureImage from "@assets/stock_images/vietnam_culture_temp_8967e048.jpg";
import shoppingImage from "@assets/stock_images/shopping_bags_retail_9135f2aa.jpg";
import spaImage from "@assets/stock_images/spa_massage_relaxati_2b6743bb.jpg";
import healthImage from "@assets/stock_images/emergency_first_aid__a12259cf.jpg";
import telecomImage from "@assets/stock_images/mobile_phone_apps_sm_0c2bedcf.jpg";
import golfImage from "@assets/stock_images/golf_course_green_fi_e88abbe9.jpg";
import weatherImage from "@assets/stock_images/tropical_weather_sun_762f4201.jpg";
import clothingImage from "@assets/stock_images/summer_clothing_fash_22528b3f.jpg";
import seasonImage from "@assets/stock_images/beach_sunset_summer__0158e0ea.jpg";
import photoImage from "@assets/stock_images/camera_photography_t_2fc10737.jpg";
import electricImage from "@assets/stock_images/electric_power_outle_27471770.jpg";
import restaurantImage from "@assets/stock_images/restaurant_dining_ta_66a9790c.jpg";
import cafeImage from "@assets/stock_images/coffee_cafe_latte_ar_244e3f73.jpg";
import paymentImage from "@assets/stock_images/credit_card_payment__f49b7f13.jpg";
import etcImage from "@assets/stock_images/travel_tips_informat_ff744c17.jpg";

const SECTION_IMAGES: Record<string, string> = {
  transport: transportImage,
  food: foodImage,
  michelin: michelinImage,
  itinerary: itineraryImage,
  culture: cultureImage,
  shopping: shoppingImage,
  spa: spaImage,
  health: healthImage,
  telecom: telecomImage,
  golf: golfImage,
  weather: weatherImage,
  clothing: clothingImage,
  season: seasonImage,
  photo: photoImage,
  electric: electricImage,
  restaurant: restaurantImage,
  cafe: cafeImage,
  payment: paymentImage,
  etc: etcImage,
};

interface SavedItem {
  id: string;
  name: string;
  type: string;
  category?: string;
}

export default function TravelTips() {
  const { primaryColor } = useTheme();
  const { user } = useAuth();
  const searchString = useSearch();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const sectionId = params.get("section");
    if (sectionId) {
      setExpandedSection(sectionId);
    }
  }, [searchString]);

  useEffect(() => {
    const saved = localStorage.getItem(`savedItems_${user?.id}`);
    if (saved) {
      const items: SavedItem[] = JSON.parse(saved);
      const tipIds = items
        .filter(item => item.type === "tip")
        .map(item => item.id);
      setFavorites(tipIds);
    }
  }, [user?.id]);

  const toggleFavorite = (e: React.MouseEvent, sectionId: string, sectionTitle: string) => {
    e.stopPropagation();
    const saved = localStorage.getItem(`savedItems_${user?.id}`);
    let items: SavedItem[] = saved ? JSON.parse(saved) : [];
    
    const exists = items.some(item => item.id === sectionId && item.type === "tip");
    
    if (exists) {
      items = items.filter(item => !(item.id === sectionId && item.type === "tip"));
      setFavorites(prev => prev.filter(id => id !== sectionId));
    } else {
      items.push({
        id: sectionId,
        name: sectionTitle,
        type: "tip"
      });
      setFavorites(prev => [...prev, sectionId]);
    }
    
    if (user?.id) localStorage.setItem(`savedItems_${user.id}`, JSON.stringify(items));
  };

  const toggleSection = (id: string) => {
    setExpandedSection(prev => prev === id ? null : id);
    setExpandedItems([]);
  };

  const toggleItem = (id: string) => {
    setExpandedItems(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const getIcon = (iconName: string) => {
    const pascalCase = iconName
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join("");
    const Icon = (LucideIcons as any)[pascalCase];
    return Icon || LucideIcons.Lightbulb;
  };

  const currentSection = travelTipsData.sections.find(s => s.id === expandedSection);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="다낭여행 꿀팁"
        subtitle="다낭 여행에 유용한 정보"
        icon={Lightbulb}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {travelTipsData.sections.map((section) => {
            const Icon = getIcon(section.icon);
            const isFavorite = favorites.includes(section.id);
            const sectionImage = SECTION_IMAGES[section.id] || etcImage;

            return (
              <div
                key={section.id}
                onClick={() => toggleSection(section.id)}
                className={`bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow text-left cursor-pointer ${expandedSection === section.id ? 'ring-2' : ''}`}
                style={{ boxShadow: expandedSection === section.id ? `0 0 0 2px ${primaryColor}` : undefined }}
                data-testid={`section-card-${section.id}`}
              >
                <div className="relative aspect-[3/2]">
                  <img 
                    src={sectionImage}
                    alt={section.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={(e) => toggleFavorite(e, section.id, section.title)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center"
                    data-testid={`button-favorite-${section.id}`}
                  >
                    <Heart 
                      className="w-5 h-5" 
                      fill={isFavorite ? "#FF6B6B" : "none"}
                      stroke={isFavorite ? "#FF6B6B" : "white"}
                    />
                  </button>
                </div>
                <div className="p-3">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4" style={{ color: primaryColor }} />
                    <h3 className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">
                      {section.title}
                    </h3>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {expandedSection && currentSection && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
          onClick={() => setExpandedSection(null)}
        >
          <div 
            className="bg-white dark:bg-[#2A2C2E] w-full max-w-lg rounded-t-3xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 py-3 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                {(() => {
                  const Icon = getIcon(currentSection.icon);
                  return <Icon className="w-5 h-5" style={{ color: primaryColor }} />;
                })()}
                <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                  {currentSection.title}
                </h2>
              </div>
              <button 
                onClick={() => setExpandedSection(null)}
                className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#404244] flex items-center justify-center"
                data-testid="button-close-modal"
              >
                <X className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
              </button>
            </div>
            
            <div className="overflow-y-auto max-h-[calc(90vh-60px)] pb-20">
              <div className="p-4 space-y-2">
                {currentSection.items && currentSection.items.map((item: any, idx: number) => {
                  const itemId = `${currentSection.id}-${idx}`;
                  const isItemExpanded = expandedItems.includes(itemId);

                  return (
                    <button
                      key={idx}
                      onClick={() => toggleItem(itemId)}
                      className="w-full text-left bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3"
                      data-testid={`item-${itemId}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-base text-[#1A1A1A] dark:text-[#ECEDEE]">
                          {item.title}
                        </span>
                        {isItemExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#999999]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#999999]" />
                        )}
                      </div>
                      {isItemExpanded && (
                        <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-2 whitespace-pre-line">
                          {item.content}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
