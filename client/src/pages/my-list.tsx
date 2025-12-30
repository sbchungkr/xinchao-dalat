import { useState, useEffect } from "react";
import { Heart, MapPin, Building2, Trash2, CreditCard, Landmark, Utensils, Hotel, Map, ExternalLink, Lightbulb, StickyNote, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useLocation } from "wouter";

import kimGiaImage from "@assets/Kim_Gia_1766911161335.png";
import kimYenImage from "@assets/Kim_Yen_1766911197811.png";
import yongdariImage from "@assets/용다리_환전소_1766911214452.png";
import kimMyKimImage from "@assets/KIM_MY_KIM_1766911253414.png";
import { getSpotImage } from "@/lib/spot-images";

const EXCHANGE_IMAGES: Record<string, string> = {
  "1": kimGiaImage,
  "2": kimYenImage,
  "3": yongdariImage,
  "4": kimMyKimImage,
};

const PLACE_IMAGES: Record<string, string> = {
  "마사지": "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&h=300&fit=crop",
  "식당": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
  "호텔": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop",
  "카페": "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop",
  "쇼핑": "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=400&h=300&fit=crop",
  "약국": "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=400&h=300&fit=crop",
  "바이크렌탈": "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  "클럽": "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=400&h=300&fit=crop",
  "주점": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop",
  "마트": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
  "default": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop"
};

type ItemType = "spot" | "restaurant" | "hotel" | "exchange" | "card" | "atm" | "place" | "tip" | "premium";

interface SavedItem {
  id: string;
  name: string;
  type: ItemType;
  category?: string;
  image?: string;
  mapUrl?: string;
}

interface CategoryConfig {
  label: string;
  icon: typeof Heart;
  color: string;
}

const CATEGORY_CONFIG: Record<ItemType, CategoryConfig> = {
  spot: { label: "관광지", icon: MapPin, color: "#4CAF50" },
  restaurant: { label: "맛집/업소", icon: Utensils, color: "#FF9800" },
  hotel: { label: "숙박", icon: Hotel, color: "#2196F3" },
  exchange: { label: "환전소", icon: Landmark, color: "#9C27B0" },
  card: { label: "트래블카드", icon: CreditCard, color: "#E91E63" },
  atm: { label: "ATM", icon: Building2, color: "#00BCD4" },
  place: { label: "추천업소", icon: Building2, color: "#795548" },
  tip: { label: "여행팁", icon: Lightbulb, color: "#FFC107" },
  premium: { label: "프리미엄정보", icon: Crown, color: "#9C27B0" },
};

export default function MyList() {
  const { primaryColor } = useTheme();
  const [, setLocation] = useLocation();
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [memos, setMemos] = useState<Record<string, string>>({});

  useEffect(() => {
    const savedMemos = localStorage.getItem("categoryMemos");
    if (savedMemos) {
      setMemos(JSON.parse(savedMemos));
    }
  }, []);

  const updateMemo = (category: string, value: string) => {
    const updated = { ...memos, [category]: value };
    setMemos(updated);
    localStorage.setItem("categoryMemos", JSON.stringify(updated));
  };

  useEffect(() => {
    const saved = localStorage.getItem("savedItems");
    if (saved) {
      let items: SavedItem[] = JSON.parse(saved);
      
      const migrated = items.map(item => {
        if ((item.type as string) === "place") {
          if (item.id.startsWith("exchange-")) {
            return { ...item, id: item.id.replace("exchange-", ""), type: "exchange" as ItemType };
          } else if (item.id.startsWith("atm-")) {
            return { ...item, id: item.id.replace("atm-", ""), type: "card" as ItemType };
          }
        }
        return item;
      });
      
      const filtered = migrated.filter(item => 
        !item.name.includes("스카이라인") && 
        !item.name.includes("아파트")
      );
      
      const needsUpdate = JSON.stringify(items) !== JSON.stringify(filtered);
      if (needsUpdate) {
        localStorage.setItem("savedItems", JSON.stringify(filtered));
      }
      setSavedItems(filtered);
    }
  }, []);

  const removeItem = (id: string, type: ItemType) => {
    const updated = savedItems.filter(item => !(item.id === id && item.type === type));
    setSavedItems(updated);
    localStorage.setItem("savedItems", JSON.stringify(updated));
  };

  const groupedItems = savedItems.reduce((acc, item) => {
    const type = item.type || "spot";
    if (!acc[type]) {
      acc[type] = [];
    }
    acc[type].push(item);
    return acc;
  }, {} as Record<ItemType, SavedItem[]>);

  const categoryOrder: ItemType[] = ["spot", "restaurant", "place", "hotel", "exchange", "card", "atm", "tip", "premium"];
  const sortedCategories = categoryOrder.filter(cat => groupedItems[cat]?.length > 0);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="내 리스트"
        subtitle="저장한 관광지와 장소"
        icon={Heart}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        {savedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="empty-state">
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center mb-4"
              style={{ backgroundColor: `${primaryColor}15` }}
            >
              <Heart className="w-10 h-10" style={{ color: primaryColor }} />
            </div>
            <h2 className="text-lg font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">
              저장된 장소가 없어요
            </h2>
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
              관광지나 맛집에서 하트 버튼을 눌러<br />
              나만의 리스트를 만들어보세요!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {sortedCategories.map((categoryType) => {
              const config = CATEGORY_CONFIG[categoryType];
              const items = groupedItems[categoryType];
              const IconComponent = config.icon;
              
              return (
                <div key={categoryType} data-testid={`category-${categoryType}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: `${config.color}20` }}
                    >
                      <IconComponent className="w-4 h-4" style={{ color: config.color }} />
                    </div>
                    <h2 className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {config.label}
                    </h2>
                    <span className="text-sm text-[#999999]">({items.length})</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {items.map((item) => {
                      let imageUrl = item.image;
                      
                      if (item.type === 'exchange' && EXCHANGE_IMAGES[item.id]) {
                        imageUrl = EXCHANGE_IMAGES[item.id];
                      } else if (item.type === 'spot') {
                        imageUrl = getSpotImage(item.id);
                      } else if ((item.type === 'restaurant' || item.type === 'place') && !item.image && item.category) {
                        imageUrl = PLACE_IMAGES[item.category] || PLACE_IMAGES["default"];
                      } else if (!item.image && (item.type === 'restaurant' || item.type === 'place')) {
                        imageUrl = PLACE_IMAGES["default"];
                      }
                      const hasMapLink = item.mapUrl && (item.type === 'exchange' || item.type === 'card' || item.type === 'spot');
                      const isNavigable = item.type === 'spot' || item.type === 'restaurant' || item.type === 'hotel' || item.type === 'place' || item.type === 'tip';
                      
                      const handleClick = () => {
                        if (item.type === 'spot' && item.mapUrl) {
                          window.open(item.mapUrl, '_blank');
                        } else if (item.type === 'spot' && !item.mapUrl) {
                          setLocation(`/spots/${item.id}`);
                        } else if (hasMapLink && item.mapUrl && (item.type === 'exchange' || item.type === 'card')) {
                          window.open(item.mapUrl, '_blank');
                        } else if (item.type === 'tip') {
                          setLocation(`/travel-tips?section=${item.id}`);
                        } else if (isNavigable) {
                          if (item.type === 'restaurant' || item.type === 'place') {
                            setLocation(`/places/${item.id}`);
                          } else if (item.type === 'hotel') {
                            setLocation('/accommodations');
                          }
                        }
                      };
                      
                      return (
                        <div 
                          key={`${item.type}-${item.id}`}
                          className={`bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)] ${(hasMapLink || isNavigable) ? 'cursor-pointer hover-elevate' : ''}`}
                          onClick={handleClick}
                          data-testid={`saved-item-${item.type}-${item.id}`}
                        >
                          {imageUrl && (
                            <div className="relative h-[80px]">
                              <img 
                                src={imageUrl} 
                                alt={item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                              {item.type === 'exchange' && (
                                <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded">
                                  <span className="text-white text-[11px] font-medium">환전소</span>
                                </div>
                              )}
                            </div>
                          )}
                          <div className="p-3">
                            <div className="flex items-start justify-between gap-1">
                              <h3 className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-2 flex-1">
                                {item.name}
                              </h3>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-[#999999] hover:text-[#F44336] flex-shrink-0 -mr-1 -mt-1"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeItem(item.id, item.type);
                                }}
                                data-testid={`button-remove-${item.type}-${item.id}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                            {item.category && (
                              <span className="text-xs text-[#999999] mt-1 block">
                                {item.category}
                              </span>
                            )}
                            {(item.type === 'exchange' || item.type === 'card') && item.mapUrl && (
                              <div className="flex items-center gap-1 mt-2">
                                <Map className="w-3 h-3" style={{ color: primaryColor }} />
                                <span className="text-xs font-medium" style={{ color: primaryColor }}>지도 보기</span>
                              </div>
                            )}
                            {item.type === 'spot' && item.mapUrl && (
                              <div className="flex items-center gap-1 mt-2">
                                <Map className="w-3 h-3" style={{ color: primaryColor }} />
                                <span className="text-xs font-medium" style={{ color: primaryColor }}>지도 보기</span>
                              </div>
                            )}
                            {(item.type === 'restaurant' || item.type === 'hotel' || item.type === 'place') && (
                              <div className="flex items-center gap-1 mt-2">
                                <ExternalLink className="w-3 h-3" style={{ color: primaryColor }} />
                                <span className="text-xs font-medium" style={{ color: primaryColor }}>상세 보기</span>
                              </div>
                            )}
                            {item.type === 'spot' && !item.mapUrl && (
                              <div className="flex items-center gap-1 mt-2">
                                <ExternalLink className="w-3 h-3" style={{ color: primaryColor }} />
                                <span className="text-xs font-medium" style={{ color: primaryColor }}>상세 보기</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="mt-3 bg-white dark:bg-[#2A2C2E] rounded-xl p-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
                    <div className="flex items-center gap-2 mb-2">
                      <StickyNote className="w-4 h-4 text-[#999999]" />
                      <span className="text-xs font-medium text-[#666666] dark:text-[#BBBBBB]">메모</span>
                    </div>
                    <Textarea
                      placeholder="메모를 입력하세요..."
                      value={memos[categoryType] || ""}
                      onChange={(e) => updateMemo(categoryType, e.target.value)}
                      className="min-h-[60px] text-sm resize-none border-[#E0E0E0] dark:border-[#404244] bg-[#F8F9FA] dark:bg-[#1A1A1A]"
                      data-testid={`memo-${categoryType}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
