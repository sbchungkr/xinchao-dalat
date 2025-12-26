import { useState, useEffect } from "react";
import { Heart, MapPin, Building2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";

interface SavedItem {
  id: string;
  name: string;
  type: "spot" | "place";
  category?: string;
}

export default function MyList() {
  const { primaryColor } = useTheme();
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("savedItems");
    if (saved) {
      setSavedItems(JSON.parse(saved));
    }
  }, []);

  const removeItem = (id: string) => {
    const updated = savedItems.filter(item => item.id !== id);
    setSavedItems(updated);
    localStorage.setItem("savedItems", JSON.stringify(updated));
  };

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
          <div className="space-y-3">
            {savedItems.map((item) => (
              <div 
                key={item.id}
                className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] flex items-center gap-3"
                data-testid={`saved-item-${item.id}`}
              >
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  {item.type === "spot" ? (
                    <MapPin className="w-5 h-5" style={{ color: primaryColor }} />
                  ) : (
                    <Building2 className="w-5 h-5" style={{ color: primaryColor }} />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {item.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span 
                      className="text-xs px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {item.type === "spot" ? "관광지" : "맛집"}
                    </span>
                    {item.category && (
                      <span className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                        {item.category}
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-[#999999] hover:text-[#F44336]"
                  onClick={() => removeItem(item.id)}
                  data-testid={`button-remove-${item.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
