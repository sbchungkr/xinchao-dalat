import { useState, useEffect } from "react";
import { AlertTriangle, Phone, Shield, Flag, MapPin, Clock, Info, Map, MessageCircle, Lightbulb, ExternalLink, Heart, X } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { useSearch } from "wouter";
import {
  EMERGENCY_NUMBERS,
  HOSPITALS,
  KOREAN_PHARMACY,
  PASSPORT_LOSS_STEPS,
  PASSPORT_LOSS_DETAILS,
  PASSPORT_MONEY_TIPS,
  PASSPORT_PHRASE,
  THEFT_STEPS,
  THEFT_DETAILS,
  THEFT_TYPES,
  THEFT_TIPS,
  ACCIDENT_STEPS,
  ACCIDENT_DETAILS,
  DANANG_HOSPITALS,
  ACCIDENT_SITUATION_TIPS,
  ACCIDENT_PHRASES,
  ACCIDENT_CHECKLIST,
  DASAMO_INFO,
  TIPS,
  LOST_PERSON_STEPS,
  LOST_PERSON_LOCATION_TIPS,
  LOST_PERSON_PHRASES,
  LOST_PERSON_PREVENTION,
  LOST_PERSON_TIPS,
} from "@/lib/emergency-data";
import "@/styles/emergency.css";

import emergencyCallImage from "@assets/911_1769089240835.jpg";

// 썸네일 URL 생성 헬퍼 함수
function getThumbnailUrl(imageUrl: string | undefined): string {
  if (!imageUrl) return "";
  if (!imageUrl.includes("/objects/uploads/")) return imageUrl;
  return imageUrl.replace(/(\.[^.]+)$/, "_thumb$1");
}

// 썸네일이 없으면 원본으로 폴백하는 이미지 컴포넌트
function OptimizedImage({ 
  src, 
  alt, 
  className,
  fallbackSrc
}: { 
  src: string; 
  alt: string; 
  className?: string;
  fallbackSrc?: string;
}) {
  const thumbnailUrl = getThumbnailUrl(src);
  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget;
    if (target.src !== src) {
      target.src = src;
    } else if (fallbackSrc && target.src !== fallbackSrc) {
      target.src = fallbackSrc;
    }
  };
  
  return (
    <img 
      src={thumbnailUrl || src}
      alt={alt}
      className={className}
      onError={handleError}
      loading="lazy"
      decoding="async"
    />
  );
}
import passportImage from "@assets/download_1769045484245.jpg";
import theftImage from "@assets/generated_images/theft_prevention_image.png";
import accidentImage from "@assets/generated_images/ambulance_with_red_cross.png";
import hospitalImage from "@assets/generated_images/hospital_with_green_sign.png";
import pharmacyImage from "@assets/generated_images/korean_pharmacy_image.png";
import lostPersonImage from "@assets/87396635-H-768x525_1769043510551.webp";
import policeBgImage from "@assets/generated_images/black_white_police_car.png";
import ambulanceBgImage from "@assets/generated_images/ambulance_background_image.png";
import firetruckBgImage from "@assets/generated_images/bright_red_fire_truck.png";

interface EmergencySection {
  id: string;
  title: string;
  icon: string;
  color: string;
  image: string;
}

const EMERGENCY_SECTIONS: EmergencySection[] = [
  { id: "emergency", title: "긴급 전화번호", icon: "phone", color: "#FF4444", image: emergencyCallImage },
  { id: "lostperson", title: "아이/노인 실종시", icon: "lostperson", color: "#FF6B6B", image: lostPersonImage },
  { id: "passport", title: "여권 분실시", icon: "passport", color: "#5B8DEF", image: passportImage },
  { id: "theft", title: "물품 도난시", icon: "theft", color: "#9B59B6", image: theftImage },
  { id: "accident", title: "사고/응급 상황", icon: "accident", color: "#E74C3C", image: accidentImage },
  { id: "hospital", title: "한국어 통역 병원", icon: "hospital", color: "#27AE60", image: hospitalImage },
  { id: "pharmacy", title: "한국인 약국", icon: "pharmacy", color: "#5DADE2", image: pharmacyImage },
];

export default function Emergency() {
  const { primaryColor } = useTheme();
  const { user } = useAuth();
  const searchString = useSearch();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const sectionId = params.get("section");
    if (sectionId) {
      setExpandedSection(sectionId);
    }
  }, [searchString]);

  useEffect(() => {
    const saved = localStorage.getItem(`savedItems_${user?.id}`);
    if (saved) {
      const items = JSON.parse(saved);
      const emergencyIds = items
        .filter((item: any) => item.type === "emergency")
        .map((item: any) => item.id);
      setFavorites(emergencyIds);
    }
  }, [user?.id]);

  const toggleFavorite = (e: React.MouseEvent, sectionId: string, sectionTitle: string) => {
    e.stopPropagation();
    const saved = localStorage.getItem(`savedItems_${user?.id}`);
    let items = saved ? JSON.parse(saved) : [];
    
    const exists = items.some((item: any) => item.id === sectionId && item.type === "emergency");
    
    if (exists) {
      items = items.filter((item: any) => !(item.id === sectionId && item.type === "emergency"));
      setFavorites(prev => prev.filter(id => id !== sectionId));
    } else {
      items.push({
        id: sectionId,
        name: sectionTitle,
        type: "emergency"
      });
      setFavorites(prev => [...prev, sectionId]);
    }
    
    if (user?.id) localStorage.setItem(`savedItems_${user.id}`, JSON.stringify(items));
  };

  const handleCall = (phoneNumber: string) => {
    window.location.href = `tel:${phoneNumber}`;
  };

  const handleOpenMap = (address: string, name: string) => {
    const query = encodeURIComponent(`${name} ${address}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
  };

  const handleOpenKakao = (kakaoId: string) => {
    window.open(`https://open.kakao.com/o/${kakaoId}`, '_blank', 'noopener,noreferrer');
  };

  const handleOpenDasamo = () => {
    window.open(DASAMO_INFO.url, '_blank', 'noopener,noreferrer');
  };

  const getIconForSection = (iconName: string) => {
    const iconBgColors: Record<string, string> = {
      phone: "#D32F2F",
      lostperson: "#FF6B6B",
      passport: "#1565C0",
      theft: "#FF9800",
      accident: "#E53935",
      hospital: "#2E7D32",
      pharmacy: "#00897B"
    };
    
    const bgColor = iconBgColors[iconName] || primaryColor;
    
    const renderIcon = () => {
      switch (iconName) {
        case "phone": return <Phone className="w-3.5 h-3.5 text-white" />;
        case "lostperson": return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
        );
        case "passport": return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
            <path d="M6 2c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2H6zm6 4c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm6 14H6v-1c0-2 4-3.1 6-3.1s6 1.1 6 3.1v1z"/>
          </svg>
        );
        case "theft": return <AlertTriangle className="w-3.5 h-3.5 text-white" />;
        case "accident": return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/>
          </svg>
        );
        case "hospital": return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
            <path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"/>
          </svg>
        );
        case "pharmacy": return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
            <path d="M4.22 11.29l5.5-5.5c1.56-1.56 4.09-1.56 5.66 0 1.56 1.56 1.56 4.09 0 5.66l-5.5 5.5c-1.56 1.56-4.09 1.56-5.66 0-1.56-1.57-1.56-4.1 0-5.66zm10.32 1.92l1.41-1.41-4.95-4.95-1.41 1.41 4.95 4.95z"/>
          </svg>
        );
        default: return <AlertTriangle className="w-3.5 h-3.5 text-white" />;
      }
    };
    
    return (
      <div 
        className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: bgColor }}
      >
        {renderIcon()}
      </div>
    );
  };

  const renderSectionContent = (sectionId: string) => {
    switch (sectionId) {
      case "emergency":
        return (
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <button 
                className="relative flex flex-col items-center justify-center p-3 rounded-xl overflow-hidden" 
                onClick={() => handleCall(EMERGENCY_NUMBERS.police)} 
                data-testid="button-call-police"
              >
                <img src={policeBgImage} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-black/40" />
                <div className="relative z-10 flex flex-col items-center">
                  <Shield className="w-6 h-6 text-white" />
                  <span className="text-xs font-semibold text-white mt-1">경찰</span>
                  <span className="text-base font-bold text-white">113</span>
                </div>
              </button>
              <button 
                className="relative flex flex-col items-center justify-center p-3 rounded-xl overflow-hidden" 
                onClick={() => handleCall(EMERGENCY_NUMBERS.ambulance)} 
                data-testid="button-call-ambulance"
              >
                <img src={ambulanceBgImage} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-black/40" />
                <div className="relative z-10 flex flex-col items-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                    <path d="M18.92 9.01C18.72 8.42 18.16 8 17.5 8H16V6c0-.55-.45-1-1-1H6c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h.05c.5 1.14 1.64 2 3 2s2.5-.86 3-2h5.9c.5 1.14 1.64 2 3 2s2.5-.86 3-2c.55 0 1-.45 1-1v-3c0-.5-.37-.93-.86-.98l-4.17-.41zM9 18c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2.5-5H10V9h2v4zm1.5 0V9h2.5l.5 4h-3zm7.5 5c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
                  </svg>
                  <span className="text-xs font-semibold text-white mt-1">구급차</span>
                  <span className="text-base font-bold text-white">115</span>
                </div>
              </button>
              <button 
                className="relative flex flex-col items-center justify-center p-3 rounded-xl overflow-hidden" 
                onClick={() => handleCall(EMERGENCY_NUMBERS.fire)} 
                data-testid="button-call-fire"
              >
                <img src={firetruckBgImage} alt="" className="absolute inset-0 w-full h-full object-cover" loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-black/40" />
                <div className="relative z-10 flex flex-col items-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                    <path d="M22.9 10.69l-1.44-4.32C21.18 5.55 20.42 5 19.56 5H19V4c0-.55-.45-1-1-1h-1c-.55 0-1 .45-1 1v1h-2c-1.1 0-2 .9-2 2v4H6.83c-.38 0-.74.15-1.01.44L4.11 13.2c-.15.17-.23.39-.23.61V16c0 .55.45 1 1 1h.05c.24-1.7 1.71-3 3.46-3s3.22 1.3 3.46 3h5.53c.24-1.7 1.71-3 3.46-3s3.22 1.3 3.46 3H22c.55 0 1-.45 1-1v-4c0-.26-.1-.51-.28-.69l-.82-.82zM8.39 17c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1zm12.22 0c-.55 0-1 .45-1 1s.45 1 1 1 1-.45 1-1-.45-1-1-1z"/>
                  </svg>
                  <span className="text-xs font-semibold text-white mt-1">소방서</span>
                  <span className="text-base font-bold text-white">114</span>
                </div>
              </button>
            </div>

            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3 border-l-3" style={{ borderLeftColor: primaryColor, borderLeftWidth: 3 }}>
              <div className="flex items-center gap-2 mb-2">
                <Flag className="w-4 h-4" style={{ color: primaryColor }} />
                <span className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">주 다낭 대한민국 총영사관</span>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-[#666666] dark:text-[#AAAAAA]">홈페이지:</span>
                  <span className="font-medium cursor-pointer" style={{ color: primaryColor }} onClick={() => window.open('https://danang.mofa.go.kr/vn-danang-ko/index.do', '_blank')}>danang.mofa.go.kr</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#666666] dark:text-[#AAAAAA]">대표전화:</span>
                  <span className="font-medium cursor-pointer" style={{ color: primaryColor }} onClick={() => handleCall('+84-23-6356-6100')}>+84-23-6356-6100</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#666666] dark:text-[#AAAAAA]">긴급전화:</span>
                  <span className="font-medium cursor-pointer" style={{ color: primaryColor }} onClick={() => handleCall('+84-93-112-0404')}>+84-93-112-0404</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#666666] dark:text-[#AAAAAA]">영사콜센터:</span>
                  <span className="font-medium cursor-pointer" style={{ color: primaryColor }} onClick={() => handleCall('+82-2-3210-0404')}>+82-2-3210-0404</span>
                </div>
              </div>
            </div>

            <div className="bg-[#FFF9E6] dark:bg-[#3D3A2E] rounded-xl p-3 border-l-3" style={{ borderLeftColor: '#FFB800', borderLeftWidth: 3 }}>
              <div className="flex items-center gap-1 mb-1">
                <Lightbulb className="w-4 h-4 text-[#FFB800]" />
                <span className="text-sm font-semibold text-[#CC9400]">Tip</span>
              </div>
              <p className="text-xs text-[#666666] dark:text-[#AAAAAA]">{TIPS.community}</p>
              <div className="flex items-center gap-2 mt-2 p-2 bg-white/50 dark:bg-black/20 rounded-lg cursor-pointer" onClick={handleOpenDasamo}>
                <div className="w-6 h-6 rounded bg-[#FEE500] flex items-center justify-center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#3C1E1E">
                    <path d="M12 3C6.48 3 2 6.58 2 11c0 2.86 1.91 5.35 4.72 6.74-.16.62-.63 2.32-.72 2.68-.12.46.17.45.36.33.15-.1 2.37-1.61 3.33-2.25.75.11 1.53.17 2.31.17 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/>
                  </svg>
                </div>
                <span className="flex-1 text-xs font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{DASAMO_INFO.name}</span>
                <ExternalLink className="w-3 h-3" style={{ color: primaryColor }} />
              </div>
            </div>
          </div>
        );

      case "lostperson":
        return (
          <div className="p-4 space-y-4">
            <div className="bg-red-50 dark:bg-red-950/30 rounded-xl p-3 border-l-3" style={{ borderLeftColor: '#FF6B6B', borderLeftWidth: 3 }}>
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="font-semibold text-sm text-red-600 dark:text-red-400">즉시 대응 순서</span>
              </div>
              <div className="space-y-2">
                {LOST_PERSON_STEPS.map((step, index) => (
                  <p key={index} className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{step}</p>
                ))}
              </div>
            </div>

            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <MessageCircle className="w-4 h-4" style={{ color: primaryColor }} />
                <span className="font-semibold text-base text-[#1A1A1A] dark:text-[#ECEDEE]">베트남어 도움 요청 문구</span>
              </div>
              <div className="space-y-3">
                <div className="bg-white dark:bg-[#2A2C2E] rounded-lg p-2">
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA] mb-1">{LOST_PERSON_PHRASES.helpRequest.korean}</p>
                  <p className="text-base font-medium" style={{ color: primaryColor }}>{LOST_PERSON_PHRASES.helpRequest.vietnamese}</p>
                </div>
                <div className="bg-white dark:bg-[#2A2C2E] rounded-lg p-2">
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA] mb-1">{LOST_PERSON_PHRASES.callPolice.korean}</p>
                  <p className="text-base font-medium" style={{ color: primaryColor }}>{LOST_PERSON_PHRASES.callPolice.vietnamese}</p>
                </div>
              </div>
            </div>

            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4" style={{ color: primaryColor }} />
                <span className="font-semibold text-base text-[#1A1A1A] dark:text-[#ECEDEE]">장소별 대응 팁</span>
              </div>
              <div className="space-y-2">
                {Object.values(LOST_PERSON_LOCATION_TIPS).map((location, index) => (
                  <div key={index} className="bg-white dark:bg-[#2A2C2E] rounded-lg p-2">
                    <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{location.title}</p>
                    <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{location.tip}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4 text-green-600" />
                <span className="font-semibold text-base text-green-700 dark:text-green-400">미리 해두면 좋은 예방법</span>
              </div>
              <div className="space-y-1">
                {LOST_PERSON_PREVENTION.map((tip, index) => (
                  <p key={index} className="text-sm text-[#666666] dark:text-[#AAAAAA]">• {tip}</p>
                ))}
              </div>
            </div>

            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <div className="flex items-center gap-1 mb-1">
                <Lightbulb className="w-4 h-4 text-[#FFB800]" />
                <span className="text-base font-semibold text-[#CC9400]">Tip</span>
              </div>
              <div className="space-y-1">
                {LOST_PERSON_TIPS.map((tip, index) => (
                  <p key={index} className="text-sm text-[#666666] dark:text-[#AAAAAA]">• {tip}</p>
                ))}
              </div>
            </div>
          </div>
        );

      case "passport":
        return (
          <div className="p-4 space-y-3">
            {/* 핵심 요약 */}
            <div className="bg-[#E8F4FD] dark:bg-[#2A3A4A] rounded-xl p-3">
              <p className="text-base font-bold text-[#1976D2] dark:text-[#90CAF9] mb-2">핵심 요약</p>
              {PASSPORT_LOSS_STEPS.map((step, index) => (
                <p key={index} className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">• {step}</p>
              ))}
            </div>

            {/* 1단계: 침착하게 확인 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{PASSPORT_LOSS_DETAILS.step1.title}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA] mb-2">{PASSPORT_LOSS_DETAILS.step1.content}</p>
              <p className="text-sm text-[#CC9400]">→ {PASSPORT_LOSS_DETAILS.step1.tip}</p>
            </div>

            {/* 2단계: 가장 중요한 순서 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">{PASSPORT_LOSS_DETAILS.step2.title}</p>
              {PASSPORT_LOSS_DETAILS.step2.items.map((item: { subtitle: string; content: string; phone?: string }, index: number) => (
                <div key={index} className="mb-2 last:mb-0">
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{item.subtitle}</p>
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{item.content}</p>
                  {item.phone && <p className="text-sm text-[#1976D2] dark:text-[#90CAF9]">{item.phone}</p>}
                </div>
              ))}
            </div>

            {/* 3단계: 총영사관 신고 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{PASSPORT_LOSS_DETAILS.step3.title}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{PASSPORT_LOSS_DETAILS.step3.content}</p>
            </div>

            {/* 영사관 연락처 */}
            <div className="bg-[#E3F2FD] dark:bg-[#1E3A5F] rounded-xl p-3">
              <p className="text-sm font-semibold text-[#1976D2] dark:text-[#90CAF9] mb-2">{PASSPORT_LOSS_DETAILS.consulate.name}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{PASSPORT_LOSS_DETAILS.consulate.address}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{PASSPORT_LOSS_DETAILS.consulate.phone}</p>
              <p className="text-sm text-[#D32F2F]">긴급: {PASSPORT_LOSS_DETAILS.consulate.emergency}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{PASSPORT_LOSS_DETAILS.consulate.email}</p>
            </div>

            {/* 4단계: 귀국용 문서 발급 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{PASSPORT_LOSS_DETAILS.step4.title}</p>
              <p className="text-sm font-medium text-[#1976D2] dark:text-[#90CAF9] mb-1">{PASSPORT_LOSS_DETAILS.step4.subtitle}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA] mb-2">{PASSPORT_LOSS_DETAILS.step4.content}</p>
              <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">필요 서류:</p>
              {PASSPORT_LOSS_DETAILS.step4.documents.map((doc: string, index: number) => (
                <p key={index} className="text-sm text-[#666666] dark:text-[#AAAAAA]">• {doc}</p>
              ))}
              <p className="text-sm text-[#CC9400] mt-2">{PASSPORT_LOSS_DETAILS.step4.note}</p>
            </div>

            {/* 5단계: 출국 시 필수 체크 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">{PASSPORT_LOSS_DETAILS.step5.title}</p>
              {PASSPORT_LOSS_DETAILS.step5.items.map((item: string, index: number) => (
                <p key={index} className="text-sm text-[#666666] dark:text-[#AAAAAA]">✔ {item}</p>
              ))}
              <p className="text-sm text-[#D32F2F] mt-2">{PASSPORT_LOSS_DETAILS.step5.warning}</p>
            </div>

            {/* 돈·교통 상황 팁 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">6. 돈·교통 상황 관련 팁</p>
              {PASSPORT_MONEY_TIPS.map((item, index) => (
                <div key={index} className="mb-2 last:mb-0">
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{item.title}</p>
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{item.tip}</p>
                </div>
              ))}
            </div>

            {/* 베트남어 표현 */}
            <div className="bg-[#E8F5E9] dark:bg-[#1E3D2F] rounded-xl p-3">
              <p className="text-sm font-semibold text-[#2E7D32] dark:text-[#81C784] mb-2">바로 쓰는 베트남어 한마디</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA] italic">{PASSPORT_PHRASE.vietnamese}</p>
              <p className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] mt-1">({PASSPORT_PHRASE.korean})</p>
            </div>
          </div>
        );

      case "theft":
        return (
          <div className="p-4 space-y-3">
            {/* 핵심 요약 */}
            <div className="bg-[#E8F4FD] dark:bg-[#2A3A4A] rounded-xl p-3">
              <p className="text-base font-bold text-[#1976D2] dark:text-[#90CAF9] mb-2">핵심 요약</p>
              {THEFT_STEPS.map((step, index) => (
                <p key={index} className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">• {step}</p>
              ))}
            </div>

            {/* 1단계: 디지털/금융 보안 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{THEFT_DETAILS.step1.title}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA] mb-2">{THEFT_DETAILS.step1.content}</p>
              {THEFT_DETAILS.step1.items.map((item, index) => (
                <p key={index} className="text-sm text-[#666666] dark:text-[#AAAAAA]">• {item}</p>
              ))}
            </div>

            {/* 2단계: 공안 신고 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{THEFT_DETAILS.step2.title}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA] mb-2">{THEFT_DETAILS.step2.content}</p>
              {THEFT_DETAILS.step2.tips.map((tip, index) => (
                <p key={index} className="text-sm text-[#666666] dark:text-[#AAAAAA]">• {tip}</p>
              ))}
            </div>

            {/* 3단계: 보험 청구 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{THEFT_DETAILS.step3.title}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA] mb-2">{THEFT_DETAILS.step3.content}</p>
              {THEFT_DETAILS.step3.documents.map((doc, index) => (
                <p key={index} className="text-sm text-[#666666] dark:text-[#AAAAAA]">• {doc}</p>
              ))}
            </div>

            {/* 주의: 여권 도난 시 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">4. 여권도 도난당했다면</p>
              <p className="text-sm text-[#D32F2F]">{THEFT_DETAILS.warning}</p>
            </div>

            {/* 다낭 도난 유형 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">5. 다낭에서 주의할 도난 유형</p>
              {THEFT_TYPES.map((type, index) => (
                <div key={index} className="mb-2 last:mb-0">
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{type.title}</p>
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">→ {type.tip}</p>
                </div>
              ))}
            </div>

            {/* 예방 팁 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">6. 예방 팁</p>
              <div className="space-y-1">
                {THEFT_TIPS.map((tip, index) => (
                  <p key={index} className="text-sm text-[#666666] dark:text-[#AAAAAA]">• {tip}</p>
                ))}
              </div>
            </div>
          </div>
        );

      case "accident":
        return (
          <div className="p-4 space-y-3">
            {/* 핵심 요약 */}
            <div className="bg-[#E8F4FD] dark:bg-[#2A3A4A] rounded-xl p-3">
              <p className="text-base font-bold text-[#1976D2] dark:text-[#90CAF9] mb-2">핵심 요약</p>
              {ACCIDENT_STEPS.map((step, index) => (
                <p key={index} className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">• {step}</p>
              ))}
            </div>

            {/* 1단계: 가장 먼저 할 일 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">{ACCIDENT_DETAILS.step1.title}</p>
              {ACCIDENT_DETAILS.step1.items.map((item: any, index: number) => (
                <div key={index} className="mb-2 last:mb-0">
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{item.subtitle}</p>
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{item.content}</p>
                  {item.tip && <p className="text-sm text-[#CC9400] mt-1">→ {item.tip}</p>}
                </div>
              ))}
            </div>

            {/* 2단계: 혼자 해결하려고 하지 말고 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">{ACCIDENT_DETAILS.step2.title}</p>
              {ACCIDENT_DETAILS.step2.items.map((item: any, index: number) => (
                <div key={index} className="mb-2 last:mb-0">
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{item.subtitle}</p>
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{item.content}</p>
                </div>
              ))}
            </div>

            {/* 3단계: 국제병원 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">{ACCIDENT_DETAILS.step3.title}</p>
              {DANANG_HOSPITALS.map((hospital, index) => (
                <div key={index} className="mb-2 last:mb-0">
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{hospital.name}</p>
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{hospital.feature}</p>
                  <p className="text-sm text-[#1976D2] dark:text-[#90CAF9]">{hospital.phone}</p>
                </div>
              ))}
            </div>

            {/* 4단계: 비용 & 보험 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">{ACCIDENT_DETAILS.step4.title}</p>
              {ACCIDENT_DETAILS.step4.items.map((item: any, index: number) => (
                <div key={index} className="mb-2 last:mb-0">
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{item.subtitle}</p>
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{item.content}</p>
                </div>
              ))}
            </div>

            {/* 5단계: 상황별 대처 요령 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">{ACCIDENT_DETAILS.step5.title}</p>
              {ACCIDENT_SITUATION_TIPS.map((item, index) => (
                <div key={index} className="mb-2 last:mb-0">
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{item.title}</p>
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">→ {item.tip}</p>
                </div>
              ))}
            </div>

            {/* 6단계: 한국인 여행자 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">{ACCIDENT_DETAILS.step6.title}</p>
              <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">{ACCIDENT_DETAILS.step6.content}</p>
              <p className="text-sm text-[#CC9400] mt-1">→ {ACCIDENT_DETAILS.step6.tip}</p>
            </div>

            {/* 베트남어 표현 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">7. 바로 써먹는 베트남어 문장</p>
              {ACCIDENT_PHRASES.map((phrase, index) => (
                <div key={index} className="mb-2 last:mb-0">
                  <p className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{phrase.korean}</p>
                  <p className="text-sm text-[#666666] dark:text-[#AAAAAA]">→ {phrase.vietnamese}</p>
                </div>
              ))}
            </div>

            {/* 소지품 체크리스트 */}
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">8. 소지품 체크리스트</p>
              {ACCIDENT_CHECKLIST.map((item, index) => (
                <p key={index} className="text-sm text-[#666666] dark:text-[#AAAAAA]">• {item}</p>
              ))}
            </div>
          </div>
        );

      case "hospital":
        return (
          <div className="p-4 space-y-3">
            {HOSPITALS.map((hospital, index) => (
              <div key={index} className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{hospital.name}</span>
                  {hospital.hasKorean && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold text-white" style={{ backgroundColor: primaryColor }}>한국어</span>
                  )}
                </div>
                <p className="text-xs text-[#999999] mb-2">{hospital.nameVi}</p>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3 h-3" style={{ color: primaryColor }} />
                    <span className="cursor-pointer font-medium" style={{ color: primaryColor }} onClick={() => hospital.phone && handleCall(hospital.phone)}>{hospital.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3 text-[#666666]" />
                    <span className="text-[#666666] dark:text-[#AAAAAA]">{hospital.hours}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-[#666666]" />
                    <span className="text-[#666666] dark:text-[#AAAAAA]">{hospital.address}</span>
                  </div>
                  {hospital.note && (
                    <div className="flex items-center gap-2">
                      <Info className="w-3 h-3 text-[#999999]" />
                      <span className="text-[#999999]">{hospital.note}</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-3">
                  <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-white text-xs font-semibold" style={{ backgroundColor: primaryColor }} onClick={() => hospital.phone && handleCall(hospital.phone)} data-testid={`button-hospital-call-${index}`}>
                    <Phone className="w-3 h-3" />
                    전화하기
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl border text-xs font-semibold" style={{ borderColor: primaryColor, color: primaryColor }} onClick={() => hospital.address && handleOpenMap(hospital.address, hospital.name)} data-testid={`button-hospital-map-${index}`}>
                    <Map className="w-3 h-3" />
                    지도보기
                  </button>
                </div>
              </div>
            ))}
          </div>
        );

      case "pharmacy":
        return (
          <div className="p-4">
            <div className="bg-[#F8F9FA] dark:bg-[#353739] rounded-xl p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{KOREAN_PHARMACY.name}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold text-white" style={{ backgroundColor: '#5DADE2' }}>한국인</span>
              </div>
              <p className="text-xs text-[#999999] mb-2">{KOREAN_PHARMACY.nameVi}</p>
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <Phone className="w-3 h-3" style={{ color: primaryColor }} />
                  <span className="cursor-pointer font-medium" style={{ color: primaryColor }} onClick={() => handleCall(KOREAN_PHARMACY.phone!)}>{KOREAN_PHARMACY.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3 h-3 text-[#666666]" />
                  <span className="text-[#666666] dark:text-[#AAAAAA]">{KOREAN_PHARMACY.hours}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3 h-3 text-[#666666]" />
                  <span className="text-[#666666] dark:text-[#AAAAAA]">{KOREAN_PHARMACY.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Info className="w-3 h-3 text-[#999999]" />
                  <span className="text-[#999999]">{KOREAN_PHARMACY.note}</span>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-white text-xs font-semibold" style={{ backgroundColor: primaryColor }} onClick={() => handleCall(KOREAN_PHARMACY.phone!)} data-testid="button-pharmacy-call">
                  <Phone className="w-3 h-3" />
                  전화하기
                </button>
                <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold" style={{ backgroundColor: '#FEE500' }} onClick={() => handleOpenKakao(KOREAN_PHARMACY.kakaoId!)} data-testid="button-pharmacy-kakao">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#3C1E1E">
                    <path d="M12 3C6.48 3 2 6.58 2 11c0 2.86 1.91 5.35 4.72 6.74-.16.62-.63 2.32-.72 2.68-.12.46.17.45.36.33.15-.1 2.37-1.61 3.33-2.25.75.11 1.53.17 2.31.17 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/>
                  </svg>
                  <span style={{ color: '#3C1E1E' }}>카카오톡</span>
                </button>
                <button className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl border text-xs font-semibold" style={{ borderColor: primaryColor, color: primaryColor }} onClick={() => handleOpenMap(KOREAN_PHARMACY.address!, KOREAN_PHARMACY.name)} data-testid="button-pharmacy-map">
                  <Map className="w-3 h-3" />
                  지도보기
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const currentSection = EMERGENCY_SECTIONS.find(s => s.id === expandedSection);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="긴급상황 발생시"
        subtitle="긴급 연락처 및 대처 방법"
        icon={AlertTriangle}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {EMERGENCY_SECTIONS.map((section) => {
            const isFavorite = favorites.includes(section.id);

            return (
              <div
                key={section.id}
                onClick={() => setExpandedSection(section.id)}
                className={`bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow text-left cursor-pointer ${expandedSection === section.id ? 'ring-2' : ''}`}
                style={{ boxShadow: expandedSection === section.id ? `0 0 0 2px ${primaryColor}` : undefined }}
                data-testid={`section-card-${section.id}`}
              >
                <div className="relative aspect-[21/9]">
                  <OptimizedImage 
                    src={section.image}
                    alt={section.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={(e) => toggleFavorite(e, section.id, section.title)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center"
                    data-testid={`button-favorite-${section.id}`}
                  >
                    <Heart 
                      className="w-5 h-5" 
                      fill={isFavorite ? "#FF6B6B" : "none"}
                      stroke={isFavorite ? "#FF6B6B" : "white"}
                    />
                  </button>
                </div>
                <div className="p-3">
                  <div className="flex items-center gap-2">
                    {getIconForSection(section.icon)}
                    <h3 className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">
                      {section.title}
                    </h3>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {expandedSection && currentSection && (
        <div 
          className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
          onClick={() => setExpandedSection(null)}
        >
          <div 
            className="bg-white dark:bg-[#2A2C2E] w-full max-w-lg rounded-t-3xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 py-3 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                {getIconForSection(currentSection.icon)}
                <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                  {currentSection.title}
                </h2>
              </div>
              <button 
                onClick={() => setExpandedSection(null)}
                className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#404244] flex items-center justify-center"
                data-testid="button-close-modal"
              >
                <X className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
              </button>
            </div>
            
            <div className="overflow-y-auto max-h-[calc(90vh-60px)] pb-20">
              {renderSectionContent(expandedSection)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
