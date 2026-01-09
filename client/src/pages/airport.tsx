import { useState, useEffect } from "react";
import { Plane, Car, ClipboardCheck, Smartphone, Banknote, Lightbulb, MapPin, AlertTriangle, Wallet, ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useSearch } from "wouter";

export default function Airport() {
  const { primaryColor } = useTheme();
  const searchString = useSearch();
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const sectionId = params.get("section");
    if (sectionId) {
      setExpandedSections([sectionId]);
      setTimeout(() => {
        const element = document.getElementById(`section-${sectionId}`);
        if (element) {
          const headerOffset = 80;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
      }, 100);
    }
  }, [searchString]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const isExpanded = (sectionId: string) => expandedSections.includes(sectionId);

  const transportOptions = [
    { method: "그랩 (Grab)", time: "20-30분", price: "10-15만동", tip: "가장 추천! 바가지 없음" },
    { method: "택시", time: "20-30분", price: "15-20만동", tip: "비나선/마이린 택시만 이용" },
    { method: "호텔 픽업", time: "20-30분", price: "무료~유료", tip: "호텔에 사전 요청" }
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

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="공항 입국 가이드"
        subtitle="다낭공항 입국 및 시내이동 안내"
        icon={Plane}
      />

      <main className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto space-y-3">
        <div 
          className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
          id="section-immigration"
          data-testid="section-immigration"
        >
          <button
            onClick={() => toggleSection('immigration')}
            className="w-full p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5" style={{ color: primaryColor }} />
              <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">입국수속</span>
            </div>
            <ChevronDown 
              className={`w-5 h-5 text-[#666666] dark:text-[#BBBBBB] transition-transform duration-200 ${isExpanded('immigration') ? 'rotate-180' : ''}`} 
            />
          </button>
          {isExpanded('immigration') && (
            <div className="px-4 pb-4 space-y-4">
              <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">패스트트랙 (Fast Track)</p>
                <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                  <p>유료 서비스로 입국심사 대기줄을 건너뛰고 VIP 전용 통로로 빠르게 통과 가능</p>
                  <p>패스트 트랙으로 입국심사는 빠르게 통과해도 위탁수하물 수령시까지 시간이 꽤 걸릴 수 있음</p>
                </div>
              </div>
              <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">여권 심사</p>
                <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                  <p>관광객은 대부분 빠르게 통과</p>
                  <p>성수기때 항공편 동시 도착시 입국심사가 지연되는 경우가 종종 있음 (보통 20~30분 소요)</p>
                </div>
              </div>
              <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">위탁수하물 수령</p>
                <p className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed">
                  입국심사가 빨리 진행되도 위탁수하물 수령시까지 상당한 시간소요될 수 있음
                </p>
              </div>
              <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">통관 검사</p>
                <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                  <p>관광객은 보통 간단히 통과</p>
                  <p>전자담배 소지시 압수되므로 소지금지</p>
                  <p>현금은 5000달러상당의 현금(원화, 달러, 금목걸이, 금팔찌 포함) 소지시 세관신고 필수</p>
                </div>
              </div>
              <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">패스트트랙 비용</p>
                <div className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed space-y-1">
                  <p>입국 패스트트랙 비용 : 1인당 11,000~13,000원선</p>
                  <p>출국 패스트트랙 비용 : 1인당 22,000~23,000원선</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div 
          className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
          id="section-usim"
          data-testid="section-usim"
        >
          <button
            onClick={() => toggleSection('usim')}
            className="w-full p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5" style={{ color: primaryColor }} />
              <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">유심</span>
            </div>
            <ChevronDown 
              className={`w-5 h-5 text-[#666666] dark:text-[#BBBBBB] transition-transform duration-200 ${isExpanded('usim') ? 'rotate-180' : ''}`} 
            />
          </button>
          {isExpanded('usim') && (
            <div className="px-4 pb-4">
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed mb-3">
                공항 로비에서 유심 구입 가능하지만 약간 비싸므로 사전준비 하거나 시내에서 구입 추천
              </p>
              
              <div 
                className="rounded-xl p-3"
                style={{ backgroundColor: `${primaryColor}10` }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4" style={{ color: primaryColor }} />
                  <span className="text-sm font-semibold" style={{ color: primaryColor }}>유심 구입 및 교체 Tip!</span>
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

              <div className="mt-4 p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">유심 선택 팁</h3>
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
          )}
        </div>

        <div 
          className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
          id="section-exchange"
          data-testid="section-exchange"
        >
          <button
            onClick={() => toggleSection('exchange')}
            className="w-full p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Banknote className="w-5 h-5" style={{ color: primaryColor }} />
              <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">환전/ATM</span>
            </div>
            <ChevronDown 
              className={`w-5 h-5 text-[#666666] dark:text-[#BBBBBB] transition-transform duration-200 ${isExpanded('exchange') ? 'rotate-180' : ''}`} 
            />
          </button>
          {isExpanded('exchange') && (
            <div className="px-4 pb-4 space-y-3">
              <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">환전소</p>
                <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                  입국장 바깥쪽에 환전소 있음 (5만원권 환전가능, 시내까지 이동 할 소액만 환전추천)
                </p>
              </div>
              <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-1">ATM 위치</p>
                <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                  입국장을 나와 오른쪽에 BIDV ATM, 출국장 2층에 Vietin ATM 있음
                </p>
                <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">
                  (두 ATM 모두 하나 트래블로그 유니온페이만 수수료 무료)
                </p>
              </div>
            </div>
          )}
        </div>

        <div 
          className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
          id="section-transport"
          data-testid="section-transport"
        >
          <button
            onClick={() => toggleSection('transport')}
            className="w-full p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Car className="w-5 h-5" style={{ color: primaryColor }} />
              <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">시내 이동방법</span>
            </div>
            <ChevronDown 
              className={`w-5 h-5 text-[#666666] dark:text-[#BBBBBB] transition-transform duration-200 ${isExpanded('transport') ? 'rotate-180' : ''}`} 
            />
          </button>
          {isExpanded('transport') && (
            <div className="px-4 pb-4 space-y-3">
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
          )}
        </div>

        <div 
          className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden"
          id="section-grab"
          data-testid="section-grab"
        >
          <button
            onClick={() => toggleSection('grab')}
            className="w-full p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Car className="w-5 h-5" style={{ color: primaryColor }} />
              <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">다낭공항 그랩(Grab) 가이드</span>
            </div>
            <ChevronDown 
              className={`w-5 h-5 text-[#666666] dark:text-[#BBBBBB] transition-transform duration-200 ${isExpanded('grab') ? 'rotate-180' : ''}`} 
            />
          </button>
          {isExpanded('grab') && (
            <div className="px-4 pb-4 space-y-4">
              <div className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4" style={{ color: primaryColor }} />
                  <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">그랩존 위치</span>
                </div>
                <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                  국제선 입국장 나와서 → 횡단보도 건넌후 → 좌측으로 그랩존 안내판을 따라 이동
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">그랩 이용방법</p>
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
                  <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">요금 안내</span>
                </div>
                <div className="space-y-1 text-sm text-[#666666] dark:text-[#BBBBBB]">
                  <div className="flex justify-between">
                    <span>미케비치</span>
                    <span className="font-medium" style={{ color: primaryColor }}>약 10-15만동</span>
                  </div>
                  <div className="flex justify-between">
                    <span>한시장</span>
                    <span className="font-medium" style={{ color: primaryColor }}>약 8-10만동</span>
                  </div>
                  <div className="flex justify-between">
                    <span>호이안</span>
                    <span className="font-medium" style={{ color: primaryColor }}>약 35-45만동</span>
                  </div>
                </div>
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
          )}
        </div>
      </main>
    </div>
  );
}
