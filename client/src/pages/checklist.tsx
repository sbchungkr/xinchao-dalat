import { useState, useEffect } from "react";
import { Check, CheckSquare, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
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
      <PageHeader 
        title="여행 체크리스트"
        icon={CheckSquare}
        showProgress
        progress={progress}
        progressText={`${checkedCount} / ${totalItems} 완료 (${Math.round(progress)}%)`}
        rightAction={
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 text-white hover:bg-white/20"
            onClick={resetAll}
            data-testid="button-reset"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        }
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
        {checklistData.sections.map((section, sIdx) => {
          const SectionIcon = getIcon(section.icon);
          return (
            <div key={section.id} className="mb-6" data-testid={`section-${section.id}`}>
              <div className="flex items-center gap-2 mb-3">
                <SectionIcon className="w-5 h-5 text-[#5DBDBD]" />
                <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                  {section.title}
                </h2>
              </div>
              
              <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
                {section.items.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => toggleItem(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      idx < section.items.length - 1 
                        ? "border-b border-[#E0E0E0] dark:border-[#404244]" 
                        : ""
                    }`}
                    data-testid={`item-${item.id}`}
                  >
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      checkedItems[item.id]
                        ? "bg-[#4CAF50] border-[#4CAF50]"
                        : "border-[#E0E0E0] dark:border-[#404244]"
                    }`}>
                      {checkedItems[item.id] && <Check className="w-4 h-4 text-white" />}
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
      </main>
    </div>
  );
}
