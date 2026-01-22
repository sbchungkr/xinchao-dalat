import { useState, useEffect } from "react";
import { Plane, Car, ClipboardCheck, Smartphone, Banknote, Lightbulb, AlertTriangle, Wallet, X, Heart, Zap, FileCheck, Luggage, AlertCircle, Shield, CreditCard, MapPin, ShoppingBag, Info, Settings } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { useSearch } from "wouter";
import grabImage from "@assets/Grab_1768319780437.webp";
import usimImage from "@assets/stock_images/sim_card_usim_mobile_3cdf4356.jpg";
import immigrationImage from "@assets/stock_images/passport_boarding_pa_4dc3b1ef.jpg";

export default function Airport() {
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
      const airportIds = items
        .filter((item: any) => item.type === "airport")
        .map((item: any) => item.id);
      setFavorites(airportIds);
    }
  }, [user?.id]);

  const toggleFavorite = (e: React.MouseEvent, sectionId: string, sectionName: string) => {
    e.stopPropagation();
    const saved = localStorage.getItem(`savedItems_${user?.id}`);
    let items = saved ? JSON.parse(saved) : [];
    
    const exists = items.some((item: any) => item.id === sectionId && item.type === "airport");
    
    if (exists) {
      items = items.filter((item: any) => !(item.id === sectionId && item.type === "airport"));
      setFavorites(prev => prev.filter(id => id !== sectionId));
    } else {
      items.push({
        id: sectionId,
        name: sectionName,
        type: "airport"
      });
      setFavorites(prev => [...prev, sectionId]);
    }
    
    if (user?.id) localStorage.setItem(`savedItems_${user.id}`, JSON.stringify(items));
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSection(prev => prev === sectionId ? null : sectionId);
  };

  const transportOptions = [
    { method: "그랩 (Grab)", time: "20-30분", price: "10-15만동", tip: "가장 추천! 바가지 없음" },
    { method: "택시", time: "20-30분", price: "15-20만동", tip: "비나선/마이린 택시만 이용" },
    { method: "호텔 픽업", time: "20-30분", price: "무료~유료", tip: "호텔에 사전 요청" },
    { method: "픽업 서비스", time: "20-30분", price: "20-30만동", tip: "픽업 서비스업체에 미리 예약" }
  ];

  const usimTips = [
    "한국에서 인터넷으로 사전구입 → 다낭도착 후 자가 교체",
    "한국에서 인터넷으로 유심 구입 후 인천공항 수령 → 다낭도착 후 자가 교체",
    "한국에서 인터넷(klook, kkday, 트립닷컴 등)으로 유심 구입 → 다낭공항 그랩존 근처 사무실에서 수령(직원이 교체해 줌)",
    "다낭공항 로비에서 구입 및 교체(직원이 교체해 줌)",
    "시내 이동후 대리점에서 구입 및 교체(유심 구입시 여권필요, 직원이 교체해 줌)",
    "유심교체 후 기존유심은 유심트레이 핀과 함께 잘 보관할것"
  ];

  const usimSelectionTips = [
    { title: "eSIM 지원 확인", content: "iPhone XS 이상, Galaxy S20 이상 등 최신 폰만 지원" },
    { title: "데이터 용량", content: "SNS, 지도 위주면 3-5GB 충분, 영상 많이 보면 무제한 추천" },
    { title: "듀얼심 활용", content: "eSIM + 기존 유심으로 한국 번호도 유지 가능" }
  ];

  const sections = [
    { id: 'immigration', icon: ClipboardCheck, name: '입국수속', image: immigrationImage },
    { id: 'usim', icon: Smartphone, name: '유심', image: usimImage },
    { id: 'exchange', icon: Banknote, name: '공항환전/ATM', image: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?w=400&h=300&fit=crop' },
    { id: 'transport', icon: Car, name: '시내 이동방법', image: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=400&h=300&fit=crop' },
    { id: 'grab', icon: Car, name: '다낭공항 그랩 가이드', image: grabImage },
  ];

  const renderSectionContent = (sectionId: string) => {
    switch (sectionId) {
      case 'immigration':
        return (
          <div className="space-y-4">
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">패스트트랙 (Fast Track)</p>
              </div>
              <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                <p>유료 서비스로 입국심사 대기줄을 건너뛰고 VIP 전용 통로로 빠르게 통과 가능</p>
                <p>성수기·가족 여행 시 대기 시간 대폭 단축(사전 예약 필수)</p>
                <p>패스트 트랙으로 입국심사는 빠르게 통과해도 위탁수하물 수령시까지 시간이 꽤 걸릴 수 있음</p>
                <div className="h-4"></div>
                <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">패스트트랙 비용</p>
                <p>입국 패스트트랙: 1인당 11,000~13,000원선</p>
                <p>출국 패스트트랙: 1인당 22,000~23,000원선</p>
              </div>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <FileCheck className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">여권 심사</p>
              </div>
              <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                <p>관광객은 대부분 빠르게 통과</p>
                <p>성수기때 항공편 동시 도착시 입국심사가 지연되는 경우가 종종 있음 (보통 20~30분 소요)</p>
              </div>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Luggage className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">위탁수하물 찾기</p>
              </div>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed">
                입국심사가 빨리 진행되도 위탁수하물 수령시까지 상당한 시간소요될 수 있음
              </p>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">짐이 안 나올 때 대처법</p>
              </div>
              <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                <p>Lost & Found 카운터에 신고</p>
                <p>항공사 택(tag) 보관(중요)</p>
                <p>숙소로 배송 가능 여부 확인</p>
                <p>여행자보험에 가입한 경우 보험사 신고 및 보장범위 확인, 관련서류 보관</p>
              </div>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">통관 검사</p>
              </div>
              <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                <p>관광객은 보통 간단히 통과</p>
                <p>전자담배 소지시 압수되고 과태료가 부과될 수 있으므로 소지금지 (베트남내에서 전자담배 흡연 적발시 과태료부과)</p>
                <p>5000달러 이상의 현금(원화, 달러, 금목걸이, 금팔찌 포함) 소지시 세관신고 필수</p>
              </div>
            </div>
          </div>
        );
      case 'usim':
        return (
          <div className="space-y-4">
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">유심 구입 안내</p>
              </div>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed">
                공항 로비에서 유심 구입 가능하지만 약간 비싸므로 사전준비 하거나 시내에서 구입 추천
              </p>
            </div>
            
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <ShoppingBag className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">유심 구입 및 교체 Tip</p>
              </div>
              <ul className="space-y-2">
                {usimTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                    <span className="text-[#999999] mt-0.5">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Settings className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">유심 선택 팁</p>
              </div>
              <div className="space-y-3">
                {usimSelectionTips.map((tip, idx) => (
                  <div key={idx} className="text-sm" data-testid={`usim-tip-${idx}`}>
                    <p className="font-medium" style={{ color: primaryColor }}>{tip.title}</p>
                    <p className="text-[#666666] dark:text-[#BBBBBB]">{tip.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'exchange':
        return (
          <div className="space-y-3">
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Banknote className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">환전소</p>
              </div>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                입국장 바깥쪽에 환전소 있음(새벽까지 운영)
              </p>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">
                5만원권 환전가능 (시내까지 이동시 필요한 소액만 환전추천)
              </p>
            </div>
            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">ATM 위치</p>
              </div>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                입국장을 나와 오른쪽에 BIDV ATM, 출국장 2층에 Vietin ATM 있음
              </p>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">
                두 ATM 모두 하나 트래블로그 유니온페이 카드만 출금 수수료 무료
              </p>
            </div>
          </div>
        );
      case 'transport':
        return (
          <div className="space-y-3">
            {transportOptions.map((option, idx) => (
              <div 
                key={idx}
                className="p-3 border border-[#E0E0E0] dark:border-[#404244] rounded-xl"
                data-testid={`transport-${idx}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{option.method}</span>
                  <span className="text-sm font-semibold" style={{ color: primaryColor }}>{option.price}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#666666] dark:text-[#BBBBBB]">
                  <span>소요시간: {option.time}</span>
                  <span>{option.tip}</span>
                </div>
              </div>
            ))}
          </div>
        );
      case 'grab':
        return (
          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4" style={{ color: primaryColor }} />
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">그랩 이용방법</p>
              </div>
              <ol className="space-y-2">
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="font-medium" style={{ color: primaryColor }}>1.</span>
                  <span>입국장 출구로 나옴 → 횡단보도 건넌 후 좌측으로 '그랩 픽업존' 표지판 따라 이동</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="font-medium" style={{ color: primaryColor }}>2.</span>
                  <span>Grab 앱에서 목적지 입력, 4인승, 7인승 혹은 고급 차량 호출</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="font-medium" style={{ color: primaryColor }}>3.</span>
                  <span>배정된 차량번호 정확히 확인 후 탑승</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="font-medium" style={{ color: primaryColor }}>4.</span>
                  <span>도움이 필요하면 그랩존에 상주하는 그랩직원의 도움을 받을것</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="font-medium" style={{ color: primaryColor }}>5.</span>
                  <span>차량 도착까지 5-10분 소요(간혹 기사가 Call을 취소하는 경우 시간이 더 소요됨)</span>
                </li>
              </ol>
            </div>

            <div 
              className="rounded-xl p-3"
              style={{ backgroundColor: '#FEF2F2' }}
            >
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <span className="text-sm font-semibold text-red-600">주의사항</span>
              </div>
              <ul className="space-y-2">
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="mt-0.5">•</span>
                  <span>공항 내 호객행위 택시 이용금지 (바가지 위험)</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="mt-0.5">•</span>
                  <span>Grab을 대신 잡아주겠다고 호객하거나 스마트폰을 보자고 하면 사기꾼이니 피할것</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="mt-0.5">•</span>
                  <span>그랩 앱 미리 설치 및 결제수단 등록 필수</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="mt-0.5">•</span>
                  <span>Grab에 미리 결제카드를 등록해 놓은 경우 공항에서 출차시 기사가 톨게이트에 지불하는 주차비도 포함되서 결제되므로 목적지 도착시 현금지급 필요없음</span>
                </li>
              </ul>
            </div>

            <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="w-4 h-4" style={{ color: primaryColor }} />
                <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">요금/소요시간 안내</span>
              </div>
              <div className="space-y-1 text-sm text-[#666666] dark:text-[#BBBBBB]">
                <div className="flex items-center justify-between">
                  <span>미케비치</span>
                  <div className="flex items-center">
                    <span className="font-medium w-24 text-right" style={{ color: primaryColor }}>약 10-15만동</span>
                    <span className="ml-2 mr-1 text-[#999999]">|</span>
                    <span className="font-medium w-20 text-right" style={{ color: primaryColor }}>25분-30분</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span>한시장</span>
                  <div className="flex items-center">
                    <span className="font-medium w-24 text-right" style={{ color: primaryColor }}>약 8-10만동</span>
                    <span className="ml-2 mr-1 text-[#999999]">|</span>
                    <span className="font-medium w-20 text-right" style={{ color: primaryColor }}>15분-20분</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span>호이안</span>
                  <div className="flex items-center">
                    <span className="font-medium w-24 text-right" style={{ color: primaryColor }}>약 35-45만동</span>
                    <span className="ml-2 mr-1 text-[#999999]">|</span>
                    <span className="font-medium w-20 text-right" style={{ color: primaryColor }}>50분-1시간</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#999999] mt-2">
                그랩요금은 탑승시간, 날씨, 공휴일에 따라 달라질 수 있음
              </p>
            </div>

            <div 
              className="rounded-xl p-3"
              style={{ backgroundColor: `${primaryColor}10` }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-4 h-4" style={{ color: primaryColor }} />
                <span className="text-sm font-semibold" style={{ color: primaryColor }}>Tip!</span>
              </div>
              <ul className="space-y-1.5">
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="text-[#999999] mt-0.5">•</span>
                  <span>유심이 없는경우 공항 와이파이 연결하여 그랩 호출가능</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="text-[#999999] mt-0.5">•</span>
                  <span>현금/카드 결제 모두 가능</span>
                </li>
                <li className="flex items-start gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <span className="text-[#999999] mt-0.5">•</span>
                  <span>Grab앱과 비슷한 inDrive앱이나 XanhSM앱을 이용해서 호출 가능</span>
                </li>
              </ul>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const currentSection = sections.find(s => s.id === expandedSection);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="공항 입국 가이드"
        subtitle="다낭공항 입국 및 시내이동 안내"
        icon={Plane}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {sections.map((section) => {
            const IconComponent = section.icon;
            const isFavorite = favorites.includes(section.id);
            return (
              <div
                key={section.id}
                onClick={() => toggleSection(section.id)}
                className={`bg-white dark:bg-[#2A2C2E] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow text-left cursor-pointer ${expandedSection === section.id ? 'ring-2' : ''}`}
                style={{ boxShadow: expandedSection === section.id ? `0 0 0 2px ${primaryColor}` : undefined }}
                data-testid={`section-card-${section.id}`}
              >
                <div className="aspect-[21/9] relative overflow-hidden">
                  <img 
                    src={section.image}
                    alt={section.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <button
                    onClick={(e) => toggleFavorite(e, section.id, section.name)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center z-10"
                    data-testid={`button-favorite-${section.id}`}
                  >
                    <Heart 
                      className="w-5 h-5" 
                      fill={isFavorite ? "#FF6B6B" : "none"}
                      stroke={isFavorite ? "#FF6B6B" : "white"}
                    />
                  </button>
                  <div className="absolute bottom-2 left-2 right-2">
                    <h3 className="font-bold text-white text-base flex items-center gap-1.5">
                      <IconComponent className="w-4 h-4" />
                      {section.name}
                    </h3>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {expandedSection && currentSection && (
          <div 
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center"
            onClick={() => setExpandedSection(null)}
          >
            <div 
              className="bg-white dark:bg-[#2A2C2E] w-full max-w-lg rounded-t-3xl max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom duration-300"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white dark:bg-[#2A2C2E] p-4 flex items-center justify-between border-b border-[#E0E0E0] dark:border-[#404244] z-10">
                <div className="flex items-center gap-2">
                  <currentSection.icon className="w-5 h-5" style={{ color: primaryColor }} />
                  <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{currentSection.name}</span>
                </div>
                <button
                  onClick={() => setExpandedSection(null)}
                  className="w-8 h-8 rounded-full bg-[#F0F0F0] dark:bg-[#444444] flex items-center justify-center"
                  data-testid="button-close-section"
                >
                  <X className="w-4 h-4 text-[#666666] dark:text-[#BBBBBB]" />
                </button>
              </div>
              <div className="p-4 pb-20">
                {renderSectionContent(expandedSection)}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
