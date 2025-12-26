import { useState, useEffect } from "react";
import { Heart, MapPin, Utensils, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SavedItem {
  id: string;
  name: string;
  type: "spot" | "place";
  category?: string;
}

export default function MyList() {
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
      <header className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 pt-12 pb-4">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2" data-testid="text-page-title">
            <Heart className="w-5 h-5 text-[#5DBDBD]" />
            내 리스트
          </h1>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">
            저장한 관광지와 장소를 확인하세요
          </p>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        {savedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="empty-state">
            <div className="w-20 h-20 bg-[#5DBDBD]/10 rounded-full flex items-center justify-center mb-4">
              <Heart className="w-10 h-10 text-[#5DBDBD]" />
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
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  item.type === "spot" ? "bg-[#FF6B6B]/10" : "bg-[#FF9800]/10"
                }`}>
                  {item.type === "spot" ? (
                    <MapPin className="w-5 h-5 text-[#FF6B6B]" />
                  ) : (
                    <Utensils className="w-5 h-5 text-[#FF9800]" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {item.name}
                  </h3>
                  {item.category && (
                    <span className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                      {item.category}
                    </span>
                  )}
                </div>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => removeItem(item.id)}
                  data-testid={`button-remove-${item.id}`}
                >
                  <Trash2 className="w-4 h-4 text-[#999999]" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
