import { useState } from "react";
import { Languages, ArrowRightLeft, MessageSquare, Copy, Check, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "wouter";

export default function Translator() {
  const [inputText, setInputText] = useState("");
  const [copied, setCopied] = useState(false);
  const [isKoreanToVietnamese, setIsKoreanToVietnamese] = useState(true);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleLanguage = () => {
    setIsKoreanToVietnamese(!isKoreanToVietnamese);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-gradient-to-r from-[#5DBDBD] to-[#7DD4D4] px-4 pt-12 pb-6">
        <div className="max-w-lg mx-auto">
          <h1 className="text-xl font-bold text-white flex items-center gap-2" data-testid="text-page-title">
            <Languages className="w-5 h-5" />
            통역
          </h1>
          <p className="text-white/90 text-sm mt-1">
            한국어 ↔ 베트남어 번역
          </p>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto -mt-2">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E0E0E0] dark:border-[#404244]">
            <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
              {isKoreanToVietnamese ? "한국어" : "Tiếng Việt"}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLanguage}
              className="text-[#5DBDBD]"
              data-testid="button-toggle-language"
            >
              <ArrowRightLeft className="w-5 h-5" />
            </Button>
            <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
              {isKoreanToVietnamese ? "Tiếng Việt" : "한국어"}
            </span>
          </div>

          <div className="p-4">
            <Textarea
              placeholder={isKoreanToVietnamese ? "번역할 텍스트를 입력하세요..." : "Nhập văn bản để dịch..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="min-h-[120px] border-0 resize-none text-base focus-visible:ring-0 bg-transparent"
              data-testid="textarea-input"
            />
          </div>

          {inputText && (
            <>
              <div className="border-t border-[#E0E0E0] dark:border-[#404244]" />
              <div className="p-4 bg-[#F8F9FA] dark:bg-[#353739]">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-base text-[#1A1A1A] dark:text-[#ECEDEE]" data-testid="text-translation">
                    {isKoreanToVietnamese 
                      ? "Xin chào! (번역 API 연동 필요)"
                      : "안녕하세요! (번역 API 연동 필요)"
                    }
                  </p>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      data-testid="button-speak"
                    >
                      <Volume2 className="w-4 h-4 text-[#666666]" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleCopy("Xin chào!")}
                      data-testid="button-copy"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-[#4CAF50]" />
                      ) : (
                        <Copy className="w-4 h-4 text-[#666666]" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <Link href="/phrases">
          <div className="mt-4 bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] flex items-center gap-3 cursor-pointer hover:shadow-md transition-shadow" data-testid="link-phrases">
            <div className="w-12 h-12 bg-[#9C27B0]/10 rounded-xl flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-[#9C27B0]" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                상황별 회화
              </h3>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                여행에서 자주 쓰는 베트남어 표현
              </p>
            </div>
          </div>
        </Link>

        <div className="mt-4 bg-[#5DBDBD]/10 rounded-2xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">
            빠른 번역
          </h3>
          <div className="flex flex-wrap gap-2">
            {["안녕하세요", "감사합니다", "얼마예요?", "화장실 어디예요?", "맛있어요"].map((phrase) => (
              <Button
                key={phrase}
                variant="outline"
                size="sm"
                className="rounded-full border-[#5DBDBD] text-[#5DBDBD] hover:bg-[#5DBDBD] hover:text-white"
                onClick={() => setInputText(phrase)}
                data-testid={`button-quick-${phrase}`}
              >
                {phrase}
              </Button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
