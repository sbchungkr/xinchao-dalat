import { Plane, MapPin, CreditCard, Wifi, ShoppingBag, Coffee, Car } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";

export default function Airport() {
  const { primaryColor } = useTheme();
  
  const airportInfo = {
    name: "다낭 국제공항",
    code: "DAD",
    address: "Da Nang International Airport",
    terminals: [
      { name: "국제선 터미널", gates: "A1-A12" },
      { name: "국내선 터미널", gates: "B1-B8" }
    ]
  };

  const facilities = [
    { icon: CreditCard, title: "환전소", description: "입국장 출구 근처, 24시간 운영" },
    { icon: Wifi, title: "무료 와이파이", description: "DAD_FREE_WIFI, 시간제한 없음" },
    { icon: ShoppingBag, title: "면세점", description: "출국장 3층, 브랜드 다양" },
    { icon: Coffee, title: "카페/식당", description: "하이랜드 커피, 롯데리아, 포 식당" }
  ];

  const transportOptions = [
    { method: "그랩 (Grab)", time: "20-30분", price: "10-15만동", tip: "가장 추천! 바가지 없음" },
    { method: "택시", time: "20-30분", price: "15-20만동", tip: "비나선/마이린 택시만 이용" },
    { method: "호텔 픽업", time: "예약시간", price: "무료~유료", tip: "호텔에 사전 요청" }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="공항 가이드"
        subtitle="다낭 국제공항 이용 안내"
        icon={Plane}
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <div className="flex items-start gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${primaryColor}15` }}
            >
              <Plane className="w-6 h-6" style={{ color: primaryColor }} />
            </div>
            <div>
              <h2 className="font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{airportInfo.name}</h2>
              <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">공항 코드: {airportInfo.code}</p>
              <p className="text-xs text-[#999999] mt-1">{airportInfo.address}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">터미널 정보</h2>
          <div className="space-y-3">
            {airportInfo.terminals.map((terminal, idx) => (
              <div 
                key={idx} 
                className="flex items-center gap-3 p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl" 
                data-testid={`terminal-${idx}`}
              >
                <MapPin className="w-5 h-5" style={{ color: primaryColor }} />
                <div>
                  <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{terminal.name}</p>
                  <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">게이트: {terminal.gates}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">공항 시설</h2>
          <div className="grid grid-cols-2 gap-3">
            {facilities.map((facility, idx) => {
              const Icon = facility.icon;
              return (
                <div 
                  key={idx} 
                  className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl"
                  data-testid={`facility-${idx}`}
                >
                  <Icon className="w-5 h-5 mb-2" style={{ color: primaryColor }} />
                  <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{facility.title}</p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">{facility.description}</p>
                </div>
              );
            })}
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
