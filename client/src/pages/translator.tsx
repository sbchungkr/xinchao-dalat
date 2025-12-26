import { useState } from "react";
import { Languages, ArrowRightLeft, Copy, Check, Volume2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { Link } from "wouter";

export default function Translator() {
  const { primaryColor } = useTheme();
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

  const quickPhrases = [
    { ko: "안녕하세요", vi: "Xin chào" },
    { ko: "감사합니다", vi: "Cảm ơn" },
    { ko: "얼마예요?", vi: "Bao nhiêu?" },
    { ko: "맛있어요", vi: "Ngon quá" },
    { ko: "화장실 어디예요?", vi: "Nhà vệ sinh ở đâu?" }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="번역 & 통역"
        subtitle="한국어 ↔ 베트남어 번역"
        icon={Languages}
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden mb-4">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#E0E0E0] dark:border-[#404244]">
            <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
              {isKoreanToVietnamese ? "한국어" : "Tiếng Việt"}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLanguage}
              style={{ color: primaryColor }}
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
                      style={{ color: primaryColor }}
                    >
                      <Volume2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleCopy("Xin chào!")}
                      style={{ color: primaryColor }}
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <MessageSquare className="w-4 h-4" style={{ color: primaryColor }} />
            자주 쓰는 표현
          </h3>
          <div className="space-y-2">
            {quickPhrases.map((phrase, idx) => (
              <button
                key={idx}
                onClick={() => setInputText(phrase.ko)}
                className="w-full flex items-center justify-between p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl text-left hover:bg-[#EFEFEF] dark:hover:bg-[#404244] transition-colors"
                data-testid={`phrase-${idx}`}
              >
                <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{phrase.ko}</span>
                <span className="text-sm" style={{ color: primaryColor }}>{phrase.vi}</span>
              </button>
            ))}
          </div>
        </div>

        <Link href="/phrases">
          <Button 
            className="w-full text-white"
            style={{ backgroundColor: primaryColor }}
            data-testid="button-more-phrases"
          >
            더 많은 상황별 회화 보기
          </Button>
        </Link>
      </main>
    </div>
  );
}
