import { useState } from "react";
import { MessageSquare, Copy, Check, Volume2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import phrasesData from "@/data/phrases.json";
import { PremiumMemberGate } from "@/components/premium-member-gate";

interface Phrase {
  korean: string;
  vietnamese: string;
  pronunciation?: string;
}

type CategoryId = keyof typeof phrasesData.phrases;

export default function Phrases() {
  const { primaryColor } = useTheme();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const categoryIds = Object.keys(phrasesData.phrases) as CategoryId[];
  const [activeCategory, setActiveCategory] = useState<CategoryId>(categoryIds[0]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const activePhrases = phrasesData.phrases[activeCategory] as Phrase[];
  const categoryInfo = phrasesData.categoryInfo[activeCategory as keyof typeof phrasesData.categoryInfo];

  return (
    <PremiumMemberGate>
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="상황별 회화"
        subtitle="여행에서 자주 쓰는 표현"
        icon={MessageSquare}
      />

      <div className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 py-3">
        <div className="flex gap-2 overflow-x-auto max-w-lg lg:max-w-4xl mx-auto scrollbar-hide">
          {categoryIds.map((catId) => {
            const info = phrasesData.categoryInfo[catId as keyof typeof phrasesData.categoryInfo];
            return (
              <button
                key={catId}
                onClick={() => setActiveCategory(catId)}
                className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors"
                style={{
                  backgroundColor: activeCategory === catId ? primaryColor : undefined,
                  color: activeCategory === catId ? "white" : "#666666"
                }}
                data-testid={`filter-${catId}`}
              >
                {info?.title || catId}
              </button>
            );
          })}
        </div>
      </div>

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        {categoryInfo && (
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-4">
            {categoryInfo.title} 관련 필수 회화 표현
          </p>
        )}

        <div className="space-y-3">
          {activePhrases.map((phrase: Phrase, index: number) => {
            const itemId = `${activeCategory}-${index}`;
            return (
              <div
                key={index}
                className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
                data-testid={`phrase-${itemId}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {phrase.korean}
                    </p>
                    <p className="text-lg mt-1" style={{ color: primaryColor }}>
                      {phrase.vietnamese}
                    </p>
                    {phrase.pronunciation && (
                      <p className="text-sm text-[#999999] mt-1">
                        [{phrase.pronunciation}]
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      style={{ color: primaryColor }}
                    >
                      <Volume2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleCopy(phrase.vietnamese, itemId)}
                      style={{ color: primaryColor }}
                    >
                      {copiedId === itemId ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
    </PremiumMemberGate>
  );
}
