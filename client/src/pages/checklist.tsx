import { useState, useEffect } from "react";
import { Check, ChevronLeft, RotateCcw } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import checklistData from "@/data/checklist.json";
import * as LucideIcons from "lucide-react";

type IconName = keyof typeof LucideIcons;

export default function Checklist() {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem("checklistItems");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("checklistItems", JSON.stringify(checkedItems));
  }, [checkedItems]);

  const toggleItem = (id: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const resetAll = () => {
    setCheckedItems({});
  };

  const totalItems = checklistData.sections.reduce((acc, section) => acc + section.items.length, 0);
  const checkedCount = Object.values(checkedItems).filter(Boolean).length;
  const progress = totalItems > 0 ? (checkedCount / totalItems) * 100 : 0;

  const getIcon = (iconName: string) => {
    const pascalCase = iconName
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join("");
    const Icon = (LucideIcons as any)[pascalCase];
    return Icon || LucideIcons.CheckSquare;
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-gradient-to-r from-[#5DBDBD] to-[#7DD4D4] px-4 pt-12 pb-6 sticky top-0 z-40">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-white" data-testid="text-page-title">
              여행 체크리스트
            </h1>
            <Button 
              variant="ghost" 
              size="icon" 
              className="ml-auto h-8 w-8 text-white hover:bg-white/20"
              onClick={resetAll}
              data-testid="button-reset"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          <div className="bg-white/20 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-white h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-white/90 text-sm mt-2 text-center">
            {checkedCount} / {totalItems} 완료 ({Math.round(progress)}%)
          </p>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-4 text-center">
          {checklistData.description}
        </p>

        <div className="space-y-4">
          {checklistData.sections.map((section) => {
            const Icon = getIcon(section.icon);
            const sectionChecked = section.items.filter(item => checkedItems[item.id]).length;
            
            return (
              <div
                key={section.id}
                className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
                data-testid={`section-${section.id}`}
              >
                <div className="flex items-center gap-3 px-4 py-3 border-b border-[#E0E0E0] dark:border-[#404244]">
                  <div className="w-8 h-8 bg-[#5DBDBD]/10 rounded-lg flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#5DBDBD]" />
                  </div>
                  <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] flex-1">
                    {section.title}
                  </h2>
                  <span className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                    {sectionChecked}/{section.items.length}
                  </span>
                </div>

                <div className="divide-y divide-[#E0E0E0] dark:divide-[#404244]">
                  {section.items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => toggleItem(item.id)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#F8F9FA] dark:hover:bg-[#353739] transition-colors"
                      data-testid={`item-${item.id}`}
                    >
                      <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
                        checkedItems[item.id]
                          ? "bg-[#4CAF50] border-[#4CAF50]"
                          : "border-[#E0E0E0] dark:border-[#404244]"
                      }`}>
                        {checkedItems[item.id] && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </div>
                      <span className={`flex-1 ${
                        checkedItems[item.id]
                          ? "text-[#999999] line-through"
                          : "text-[#1A1A1A] dark:text-[#ECEDEE]"
                      }`}>
                        {item.text}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
