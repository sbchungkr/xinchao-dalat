import { useState, useRef } from "react";
import { 
  ArrowLeft, 
  RefreshCw, 
  XCircle, 
  Volume2,
  Loader2,
  Plane,
  Home,
  UtensilsCrossed,
  Coffee,
  Heart,
  ShoppingBag,
  Car,
  Camera,
  AlertCircle,
  Copy,
  Languages
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import liveTextIcon from "@assets/Live_Text_API_icon_1769726166826.webp";
import googleLensIcon from "@assets/Google_Lens_Icon.svg_1769726175431.png";
import papagoIcon from "@assets/papago_og_1769726188336.png";
import { useTranslator } from "@/hooks/use-translator";
import { CATEGORIES, PHRASES_BY_CATEGORY, getCategoryInfo, type PhraseCategory } from "@/lib/translator-data";
import { PageHeader } from "@/components/page-header";
import { openAppOrStore, detectMobileOS } from "@/lib/app-launcher";

const categoryIcons: Record<string, typeof Plane> = {
  "plane": Plane,
  "home": Home,
  "utensils": UtensilsCrossed,
  "coffee": Coffee,
  "heart": Heart,
  "shopping-bag": ShoppingBag,
  "car": Car,
  "camera": Camera,
  "alert-circle": AlertCircle,
};

export default function Translator() {
  const { primaryColor } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState<PhraseCategory | null>(null);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [isSpeakingResult, setIsSpeakingResult] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const {
    inputText,
    translatedText,
    isTranslating,
    fromLang,
    setInputText,
    translate,
    swapLanguages,
    clearInput,
  } = useTranslator();

  const os = detectMobileOS();
  
  const speakVietnamese = async (text: string, index?: number) => {
    if (!text) return;
    
    try {
      if (index !== undefined) {
        setSpeakingIndex(index);
      } else {
        setIsSpeakingResult(true);
      }
      
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice: "nova" }),
      });
      
      if (!response.ok) throw new Error("TTS failed");
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      
      audio.onended = () => {
        setSpeakingIndex(null);
        setIsSpeakingResult(false);
        URL.revokeObjectURL(url);
      };
      
      audio.onerror = () => {
        setSpeakingIndex(null);
        setIsSpeakingResult(false);
        URL.revokeObjectURL(url);
      };
      
      await audio.play();
    } catch (error) {
      console.error("TTS error:", error);
      setSpeakingIndex(null);
      setIsSpeakingResult(false);
    }
  };
  
  const handleAppleLiveText = () => {
    if (os === 'ios') {
      window.open('https://support.apple.com/ko-kr/HT212630', '_blank', 'noopener,noreferrer');
    } else {
      alert('Apple 라이브 텍스트는 iPhone 전용 기능입니다.\n대신 구글 렌즈를 사용해 주세요.');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).catch(err => {
      console.error('복사 실패:', err);
    });
  };

  if (selectedCategory) {
    const phrases = PHRASES_BY_CATEGORY[selectedCategory] || [];
    const categoryInfo = getCategoryInfo(selectedCategory);
    const IconComponent = categoryInfo ? categoryIcons[categoryInfo.icon] || AlertCircle : AlertCircle;

    return (
      <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-20">
        <div 
          className="relative px-5 py-5 text-center text-white"
          style={{ backgroundColor: primaryColor }}
        >
          <button 
            onClick={() => setSelectedCategory(null)}
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
            data-testid="button-back-phrases"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
            <IconComponent className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white mb-1">
            {categoryInfo?.title || '표현'}에서 자주 쓰는 표현
          </h1>
          <p className="text-sm text-white/80">{phrases.length}개의 표현</p>
        </div>

        <div className="p-4 max-w-lg lg:max-w-4xl mx-auto">
          {phrases.map((phrase, index) => (
            <div 
              key={index} 
              className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
            >
              <div className="flex items-center gap-3 mb-3">
                <div 
                  className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  <span className="text-sm font-bold" style={{ color: primaryColor }}>
                    {index + 1}
                  </span>
                </div>
                <span className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] flex-1">
                  {phrase.korean}
                </span>
              </div>
              <div className="pl-10">
                <div className="text-[15px] font-medium mb-1" style={{ color: primaryColor }}>
                  {phrase.vietnamese}
                </div>
                <div className="text-sm text-[#999999]">{phrase.pronunciation}</div>
              </div>
              <div className="flex gap-2 mt-3 pl-10">
                <button
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${primaryColor}15` }}
                  onClick={() => copyToClipboard(phrase.vietnamese)}
                  data-testid={`button-copy-${index}`}
                >
                  <Copy className="w-[18px] h-[18px]" style={{ color: primaryColor }} />
                </button>
                <button
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${primaryColor}15` }}
                  onClick={() => speakVietnamese(phrase.vietnamese, index)}
                  disabled={speakingIndex === index}
                  data-testid={`button-speak-${index}`}
                >
                  {speakingIndex === index ? (
                    <Loader2 className="w-[18px] h-[18px] animate-spin" style={{ color: primaryColor }} />
                  ) : (
                    <Volume2 className="w-[18px] h-[18px]" style={{ color: primaryColor }} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-20">
      <PageHeader 
        title="번역 & 통역"
        subtitle="한국어 ↔ 베트남어"
        icon={Languages}
      />

      <main className="p-4 max-w-lg lg:max-w-4xl mx-auto">
        <h2 className="text-[22px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">이미지 번역</h2>
        <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-4 mb-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <div className="flex justify-between gap-2">
            <button
              className="flex-1 flex flex-col items-center p-3 rounded-2xl bg-[#F5F5F5] dark:bg-[#2A2A2A]"
              onClick={handleAppleLiveText}
              data-testid="button-live-text"
            >
              <img 
                src={liveTextIcon} 
                alt="라이브 텍스트" 
                className="w-11 h-11 rounded-xl mb-1 object-cover"
              />
              <span className="text-xs font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] text-center">라이브 텍스트</span>
            </button>

            <button
              className="flex-1 flex flex-col items-center p-3 rounded-2xl bg-[#F5F5F5] dark:bg-[#2A2A2A]"
              onClick={() => openAppOrStore('googleLens')}
              data-testid="button-google-lens"
            >
              <img 
                src={googleLensIcon} 
                alt="구글 렌즈" 
                className="w-11 h-11 rounded-xl mb-1 object-contain"
              />
              <span className="text-xs font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] text-center">구글 렌즈</span>
            </button>

            <button
              className="flex-1 flex flex-col items-center p-3 rounded-2xl bg-[#F5F5F5] dark:bg-[#2A2A2A]"
              onClick={() => openAppOrStore('papago')}
              data-testid="button-papago"
            >
              <img 
                src={papagoIcon} 
                alt="파파고" 
                className="w-11 h-11 rounded-xl mb-1 object-contain"
              />
              <span className="text-xs font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] text-center">파파고</span>
            </button>
          </div>
        </div>

        <h2 className="text-[22px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">텍스트 번역</h2>
        <div className="bg-white dark:bg-[#1A1A1A] rounded-[20px] p-5 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1 text-center">
              <span className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                {fromLang === "ko" ? "한국어" : "베트남어"}
              </span>
            </div>
            <button
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${primaryColor}15` }}
              onClick={swapLanguages}
              data-testid="button-swap-languages"
            >
              <RefreshCw className="w-5 h-5" style={{ color: primaryColor }} />
            </button>
            <div className="flex-1 text-center">
              <span className="text-[15px] font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                {fromLang === "ko" ? "베트남어" : "한국어"}
              </span>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[13px] text-[#666666] dark:text-[#999999]">
                {fromLang === "ko" ? "한국어 입력" : "베트남어 입력"}
              </span>
              {inputText.length > 0 && (
                <button onClick={clearInput} className="p-1" data-testid="button-clear-input">
                  <XCircle className="w-5 h-5 text-[#999999]" />
                </button>
              )}
            </div>
            <textarea
              className="w-full min-h-[100px] bg-[#F8F9FA] dark:bg-[#2A2A2A] rounded-2xl p-4 text-lg text-[#1A1A1A] dark:text-[#ECEDEE] border-none resize-y font-[inherit] placeholder:text-[#999999]"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={fromLang === "ko" ? "안녕하세요" : "Xin chào"}
              maxLength={500}
              data-testid="textarea-input"
            />
            <div className="mt-3">
              <button
                className="w-full py-3 rounded-2xl"
                style={{ backgroundColor: primaryColor }}
                onClick={translate}
                disabled={isTranslating}
                data-testid="button-translate"
              >
                <span className="text-[15px] font-semibold text-white">
                  {isTranslating ? "번역 중..." : "번역하기"}
                </span>
              </button>
            </div>
          </div>

          <div className="h-px bg-[#E0E0E0] dark:bg-[#444444] mb-4" />

          <div className="bg-[#F8F9FA] dark:bg-[#2A2A2A] rounded-2xl p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[13px] text-[#666666] dark:text-[#999999]">
                {fromLang === "ko" ? "베트남어" : "한국어"}
              </span>
              {translatedText && fromLang === "ko" && (
                <button
                  className="w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${primaryColor}15` }}
                  onClick={() => speakVietnamese(translatedText)}
                  disabled={isSpeakingResult}
                  data-testid="button-speak-result"
                >
                  {isSpeakingResult ? (
                    <Loader2 className="w-5 h-5 animate-spin" style={{ color: primaryColor }} />
                  ) : (
                    <Volume2 className="w-5 h-5" style={{ color: primaryColor }} />
                  )}
                </button>
              )}
            </div>
            <div className="text-xl font-medium text-[#1A1A1A] dark:text-[#ECEDEE] min-h-[60px]" data-testid="text-translation">
              {translatedText || "번역 결과가 여기에 표시됩니다"}
            </div>
          </div>
        </div>

        <div 
          className="flex rounded-2xl p-3 mb-5 items-start"
          style={{ backgroundColor: `${primaryColor}10` }}
        >
          <div className="flex-1 flex flex-wrap items-start">
            <span className="text-[13px] font-bold mr-1" style={{ color: primaryColor }}>Tip!</span>
            <span className="text-[13px] leading-[18px] flex-1 text-[#1A1A1A] dark:text-[#ECEDEE]">
              베트남어는 정확한 성조 없이 발음하면 현지인이 이해하기 어려우니, 직접 말하기보다 번역된 문장을 보여주세요.
            </span>
          </div>
        </div>

        <h2 className="text-[22px] font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">상황별 자주 쓰는 표현</h2>
        <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
          {CATEGORIES.map((cat) => {
            const IconComponent = categoryIcons[cat.icon] || AlertCircle;
            return (
              <button
                key={cat.id}
                className="flex flex-col items-center p-3 rounded-2xl bg-white dark:bg-[#1A1A1A] shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
                onClick={() => setSelectedCategory(cat.id)}
                data-testid={`category-${cat.id}`}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-2"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  <IconComponent className="w-[22px] h-[22px]" style={{ color: primaryColor }} />
                </div>
                <span className="text-[13px] font-semibold text-center text-[#1A1A1A] dark:text-[#ECEDEE]">
                  {cat.title}
                </span>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
