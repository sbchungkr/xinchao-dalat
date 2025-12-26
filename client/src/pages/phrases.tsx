import { useState } from "react";
import { MessageSquare, ChevronLeft, Copy, Check, Volume2 } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import phrasesData from "@/data/phrases.json";

interface Phrase {
  korean: string;
  vietnamese: string;
  pronunciation?: string;
}

type CategoryId = keyof typeof phrasesData.phrases;

export default function Phrases() {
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
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 pt-12 pb-4 sticky top-0 z-40">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-3">
            <Link href="/translator">
              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2" data-testid="text-page-title">
              <MessageSquare className="w-5 h-5 text-[#9C27B0]" />
              상황별 회화
            </h1>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
            {categoryIds.map((catId) => {
              const info = phrasesData.categoryInfo[catId as keyof typeof phrasesData.categoryInfo];
              return (
                <button
                  key={catId}
                  onClick={() => setActiveCategory(catId)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeCategory === catId
                      ? "bg-[#9C27B0] text-white"
                      : "bg-[#F0F0F0] dark:bg-[#404244] text-[#666666] dark:text-[#BBBBBB]"
                  }`}
                  data-testid={`filter-${catId}`}
                >
                  {info?.title || catId}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        {categoryInfo && (
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mb-4">
            {categoryInfo.title} 관련 필수 회화 표현
          </p>
        )}

        <div className="space-y-3">
          {activePhrases.map((phrase: Phrase, index: number) => {
            const phraseId = `${activeCategory}-${index}`;
            return (
              <div
                key={phraseId}
                className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
                data-testid={`phrase-${phraseId}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                      {phrase.korean}
                    </p>
                    <p className="text-[#9C27B0] mt-1">
                      {phrase.vietnamese}
                    </p>
                    {phrase.pronunciation && (
                      <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1 italic">
                        {phrase.pronunciation}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      data-testid={`button-speak-${phraseId}`}
                    >
                      <Volume2 className="w-4 h-4 text-[#666666]" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleCopy(phrase.vietnamese, phraseId)}
                      data-testid={`button-copy-${phraseId}`}
                    >
                      {copiedId === phraseId ? (
                        <Check className="w-4 h-4 text-[#4CAF50]" />
                      ) : (
                        <Copy className="w-4 h-4 text-[#666666]" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
