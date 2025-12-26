import { useState } from "react";
import { ChevronLeft, ChevronDown, ChevronUp } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import travelTipsData from "@/data/travel-tips.json";
import * as LucideIcons from "lucide-react";

export default function TravelTips() {
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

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
      <header className="bg-gradient-to-r from-[#FFC107] to-[#FFD54F] px-4 pt-12 pb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white" data-testid="text-page-title">
                여행 팁
              </h1>
              <p className="text-white/90 text-sm">
                다낭 여행에 유용한 정보
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto -mt-2">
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
                  <div className="w-10 h-10 bg-[#FFC107]/10 rounded-xl flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#FFC107]" />
                  </div>
                  <div className="flex-1">
                    <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {section.title}
                    </h2>
                    <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                      {section.items.length}개 항목
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-[#999999]" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#999999]" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t border-[#E0E0E0] dark:border-[#404244]">
                    {section.items.map((item, index) => {
                      const itemId = `${section.id}-${index}`;
                      const isItemExpanded = expandedItems.includes(itemId);

                      return (
                        <div 
                          key={itemId}
                          className="border-b border-[#E0E0E0] dark:border-[#404244] last:border-b-0"
                        >
                          <button
                            onClick={() => toggleItem(itemId)}
                            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8F9FA] dark:hover:bg-[#353739]"
                            data-testid={`button-item-${itemId}`}
                          >
                            <span className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                              {item.title}
                            </span>
                            {isItemExpanded ? (
                              <ChevronUp className="w-4 h-4 text-[#999999] flex-shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#999999] flex-shrink-0" />
                            )}
                          </button>
                          {isItemExpanded && (
                            <div className="px-4 pb-3">
                              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] whitespace-pre-line">
                                {item.content}
                              </p>
                            </div>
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
