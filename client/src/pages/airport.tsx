import { Plane, Car } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";

export default function Airport() {
  const { primaryColor } = useTheme();

  const transportOptions = [
    { method: "그랩 (Grab)", time: "20-30분", price: "10-15만동", tip: "가장 추천! 바가지 없음" },
    { method: "택시", time: "20-30분", price: "15-20만동", tip: "비나선/마이린 택시만 이용" },
    { method: "호텔 픽업", time: "예약시간", price: "무료~유료", tip: "호텔에 사전 요청" }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="공항 입국 가이드"
        subtitle="다낭공항 입국 및 시내이동 안내"
        icon={Plane}
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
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
