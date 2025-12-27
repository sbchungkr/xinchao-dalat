import { useState, useEffect } from "react";
import { Heart, MapPin, Building2, Trash2, CreditCard, Landmark, Utensils, Hotel } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";

type ItemType = "spot" | "restaurant" | "hotel" | "exchange" | "card" | "atm";

interface SavedItem {
  id: string;
  name: string;
  type: ItemType;
  category?: string;
  image?: string;
}

interface CategoryConfig {
  label: string;
  icon: typeof Heart;
  color: string;
}

const CATEGORY_CONFIG: Record<ItemType, CategoryConfig> = {
  spot: { label: "관광지", icon: MapPin, color: "#4CAF50" },
  restaurant: { label: "맛집", icon: Utensils, color: "#FF9800" },
  hotel: { label: "숙박", icon: Hotel, color: "#2196F3" },
  exchange: { label: "환전소", icon: Landmark, color: "#9C27B0" },
  card: { label: "트래블카드", icon: CreditCard, color: "#E91E63" },
  atm: { label: "ATM", icon: Building2, color: "#00BCD4" },
};

export default function MyList() {
  const { primaryColor } = useTheme();
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);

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

  const categoryOrder: ItemType[] = ["spot", "restaurant", "hotel", "exchange", "card", "atm"];
  const sortedCategories = categoryOrder.filter(cat => groupedItems[cat]?.length > 0);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="내 리스트"
        subtitle="저장한 관광지와 장소"
        icon={Heart}
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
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
                    {items.map((item) => (
                      <div 
                        key={`${item.type}-${item.id}`}
                        className="bg-white dark:bg-[#2A2C2E] rounded-xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
                        data-testid={`saved-item-${item.type}-${item.id}`}
                      >
                        {item.image && (
                          <div className="relative h-[80px]">
                            <img 
                              src={item.image} 
                              alt={item.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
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
                              onClick={() => removeItem(item.id, item.type)}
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
                        </div>
                      </div>
                    ))}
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
