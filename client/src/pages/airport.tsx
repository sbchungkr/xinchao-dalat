import { Plane, Car, FileCheck, Luggage, ShieldCheck, Smartphone, Banknote, Lightbulb } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";

export default function Airport() {
  const { primaryColor } = useTheme();

  const transportOptions = [
    { method: "그랩 (Grab)", time: "20-30분", price: "10-15만동", tip: "가장 추천! 바가지 없음" },
    { method: "택시", time: "20-30분", price: "15-20만동", tip: "비나선/마이린 택시만 이용" },
    { method: "호텔 픽업", time: "예약시간", price: "무료~유료", tip: "호텔에 사전 요청" }
  ];

  const usimTips = [
    "한국에서 인터넷으로 사전구입 → 다낭도착 후 자가 교체",
    "한국에서 인터넷으로 유심 구입 후 인천공항 수령 → 다낭도착 후 자가 교체",
    "한국에서 인터넷(klook, kkday, 트립닷컴 등)으로 유심 구입 → 다낭공항 그랩존 근처 사무실에서 수령(직원이 교체해 줌)",
    "다낭공항 로비에서 구입 및 교체(직원이 교체해 줌)",
    "시내 이동후 대리점에서 구입 및 교체(유심 구입시 여권필요, 직원이 교체해 줌)"
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="공항 입국 가이드"
        subtitle="다낭공항 입국 및 시내이동 안내"
        icon={Plane}
      />

      <main className="px-4 py-4 max-w-lg mx-auto space-y-4">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <FileCheck className="w-5 h-5" style={{ color: primaryColor }} />
            여권 심사
          </h2>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed">
            관광객은 대부분 빠르게 통과하지만 성수기때 항공편 동시 도착시 입국심사가 지연되는 경우가 종종 있음 (보통 20~30분 소요됨)
          </p>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <Luggage className="w-5 h-5" style={{ color: primaryColor }} />
            수하물 수령
          </h2>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed">
            입국심사가 빨리 진행되도 수하물 수령시까지 상당한 시간이 소요될 수 있음
          </p>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" style={{ color: primaryColor }} />
            통관 검사
          </h2>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB] leading-relaxed">
            보통 간단히 통과하지만 전자담배 소지시 압수됨. 5000달러 상당 이상의 현금(금목걸이, 금팔찌 포함) 소지시 세관신고 필수
          </p>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <Smartphone className="w-5 h-5" style={{ color: primaryColor }} />
            유심
          </h2>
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
            <div className="mt-3 pt-3 border-t border-[#E0E0E0] dark:border-[#404244]">
              <p className="text-sm font-medium" style={{ color: primaryColor }}>
                유심교체 후 기존유심은 유심트레이 핀과 함께 잘 보관할것
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <Banknote className="w-5 h-5" style={{ color: primaryColor }} />
            환전 / ATM
          </h2>
          <div className="space-y-3">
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
              <p className="text-xs mt-2" style={{ color: primaryColor }}>
                두 ATM 모두 하나 트래블로그 유니온페이만 수수료 무료
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
            <Car className="w-5 h-5" style={{ color: primaryColor }} />
            시내 이동 방법
          </h2>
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
        </div>
      </main>
    </div>
  );
}
