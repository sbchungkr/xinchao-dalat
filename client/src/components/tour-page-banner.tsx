import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { X, ChevronRight } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { APP_TOUR_FLAG, TOUR_PAGE_KEY, type TourPageState } from "@/lib/app-tour";

export function TourPageBanner() {
  const [location, navigate] = useLocation();
  const { primaryColor } = useTheme();
  const [data, setData] = useState<TourPageState | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(TOUR_PAGE_KEY);
    if (!raw) return;
    try {
      const parsed: TourPageState = JSON.parse(raw);
      if (parsed.path === location) {
        setData(parsed);
      } else {
        setData(null);
      }
    } catch {
      setData(null);
    }
  }, [location]);

  if (!data) return null;

  function handleNext() {
    if (!data) return;
    localStorage.removeItem(TOUR_PAGE_KEY);
    localStorage.setItem(APP_TOUR_FLAG, String(data.nextHomeStep));
    setData(null);
    navigate("/");
  }

  function handleClose() {
    localStorage.removeItem(TOUR_PAGE_KEY);
    setData(null);
  }

  return (
    <div
      className="fixed bottom-20 left-3 right-3 z-[9999] rounded-2xl shadow-2xl overflow-hidden"
      data-testid="tour-page-banner"
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}cc 100%)` }}
      >
        <p className="text-white font-bold text-sm">{data.title}</p>
        <button
          onClick={handleClose}
          className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-white/20 border-0"
          aria-label="닫기"
          data-testid="button-close-tour-banner"
        >
          <X className="w-3 h-3 text-white" />
        </button>
      </div>
      {/* Body */}
      <div className="bg-white dark:bg-[#2A2C2E] px-4 py-3">
        <p className="text-sm text-[#444] dark:text-[#CCCCCC] leading-relaxed mb-3">
          {data.description}
        </p>
        <button
          onClick={handleNext}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-white text-sm font-semibold border-0 transition-opacity hover:opacity-90"
          style={{ backgroundColor: primaryColor }}
          data-testid="button-tour-next"
        >
          확인했어요, 다음 기능 보기
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
