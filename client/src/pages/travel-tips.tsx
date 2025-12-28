import { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Lightbulb, Heart } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import travelTipsData from "@/data/travel-tips.json";
import * as LucideIcons from "lucide-react";

interface SavedItem {
  id: string;
  name: string;
  type: string;
  category?: string;
}

export default function TravelTips() {
  const { primaryColor } = useTheme();
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("savedItems");
    if (saved) {
      const items: SavedItem[] = JSON.parse(saved);
      const tipIds = items
        .filter(item => item.type === "tip")
        .map(item => item.id);
      setFavorites(tipIds);
    }
  }, []);

  const toggleFavorite = (tipId: string, tipTitle: string, sectionTitle: string) => {
    const saved = localStorage.getItem("savedItems");
    let items: SavedItem[] = saved ? JSON.parse(saved) : [];
    
    const exists = items.some(item => item.id === tipId && item.type === "tip");
    
    if (exists) {
      items = items.filter(item => !(item.id === tipId && item.type === "tip"));
      setFavorites(prev => prev.filter(id => id !== tipId));
    } else {
      items.push({
        id: tipId,
        name: tipTitle,
        type: "tip",
        category: sectionTitle
      });
      setFavorites(prev => [...prev, tipId]);
    }
    
    localStorage.setItem("savedItems", JSON.stringify(items));
  };

  const toggleSection = (id: string) => {
    setExpandedSections(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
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

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="다낭 여행팁"
        subtitle="다낭 여행에 유용한 정보"
        icon={Lightbulb}
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="space-y-3">
          {travelTipsData.sections.map((section) => {
            const Icon = getIcon(section.icon);
            const isExpanded = expandedSections.includes(section.id);

            return (
              <div
                key={section.id}
                className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
                data-testid={`section-${section.id}`}
              >
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center gap-3 px-4 py-4 text-left"
                  data-testid={`button-toggle-${section.id}`}
                >
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${primaryColor}15` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: primaryColor }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {section.title}
                    </h3>
                    <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                      {section.items?.length || 0}개 팁
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-[#999999]" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#999999]" />
                  )}
                </button>

                {isExpanded && section.items && (
                  <div className="border-t border-[#E0E0E0] dark:border-[#404244]">
                    {section.items.map((item: any, idx: number) => {
                      const itemId = `${section.id}-${idx}`;
                      const isItemExpanded = expandedItems.includes(itemId);
                      const isFavorite = favorites.includes(itemId);

                      return (
                        <div
                          key={idx}
                          className={`px-4 py-3 ${
                            idx < section.items!.length - 1 
                              ? "border-b border-[#E0E0E0] dark:border-[#404244]" 
                              : ""
                          }`}
                          data-testid={`item-${itemId}`}
                        >
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleItem(itemId)}
                              className="flex-1 text-left flex items-center justify-between"
                            >
                              <span className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                                {item.title}
                              </span>
                              {isItemExpanded ? (
                                <ChevronUp className="w-4 h-4 text-[#999999]" />
                              ) : (
                                <ChevronDown className="w-4 h-4 text-[#999999]" />
                              )}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(itemId, item.title, section.title);
                              }}
                              className="p-1"
                              data-testid={`button-favorite-${itemId}`}
                            >
                              <Heart 
                                className={`w-4 h-4 ${isFavorite ? "fill-[#FF6B6B] text-[#FF6B6B]" : "text-[#999999]"}`}
                                strokeWidth={1.5}
                              />
                            </button>
                          </div>
                          {isItemExpanded && (
                            <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-2">
                              {item.content}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
