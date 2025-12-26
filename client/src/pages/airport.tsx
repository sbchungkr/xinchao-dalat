import { Plane, ChevronLeft, MapPin, Clock, CreditCard, Wifi, ShoppingBag, Coffee } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Airport() {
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
      <header className="bg-gradient-to-r from-[#00BCD4] to-[#26C6DA] px-4 pt-12 pb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2" data-testid="text-page-title">
                <Plane className="w-5 h-5" />
                공항 가이드
              </h1>
              <p className="text-white/90 text-sm">
                다낭 국제공항 이용 안내
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto -mt-2">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 bg-[#00BCD4]/10 rounded-xl flex items-center justify-center">
              <Plane className="w-6 h-6 text-[#00BCD4]" />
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
              <div key={idx} className="flex items-center gap-3 p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl" data-testid={`terminal-${idx}`}>
                <MapPin className="w-5 h-5 text-[#00BCD4]" />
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
                <div key={idx} className="p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl" data-testid={`facility-${idx}`}>
                  <Icon className="w-5 h-5 text-[#00BCD4] mb-2" />
                  <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{facility.title}</p>
                  <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">{facility.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">시내 이동 방법</h2>
          <div className="space-y-3">
            {transportOptions.map((option, idx) => (
              <div key={idx} className="p-3 border border-[#E0E0E0] dark:border-[#404244] rounded-xl" data-testid={`transport-${idx}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{option.method}</span>
                  <span className="text-sm text-[#00BCD4] font-medium">{option.price}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-[#666666] dark:text-[#BBBBBB]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {option.time}
                  </span>
                  <span>{option.tip}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#00BCD4]/10 rounded-2xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">공항 이용 팁</h3>
          <ul className="text-sm text-[#666666] dark:text-[#BBBBBB] space-y-2">
            <li>• 유심은 공항에서 바로 구매 가능 (15-20만동)</li>
            <li>• 환전은 시내가 더 유리, 소액만 공항에서</li>
            <li>• 그랩 픽업은 1층 출구 4-5번 근처</li>
            <li>• 출국 시 2시간 전 도착 권장</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
