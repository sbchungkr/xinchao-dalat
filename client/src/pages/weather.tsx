import { Cloud, Sun, CloudRain, ChevronLeft, Thermometer, Droplets, Wind } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Weather() {
  const danangWeather = {
    temp: 28,
    condition: "맑음",
    humidity: 75,
    wind: 12,
    forecast: [
      { day: "오늘", high: 30, low: 24, icon: Sun },
      { day: "내일", high: 29, low: 23, icon: Cloud },
      { day: "모레", high: 27, low: 22, icon: CloudRain },
      { day: "글피", high: 28, low: 23, icon: Sun },
      { day: "5일 후", high: 29, low: 24, icon: Cloud },
    ]
  };

  const koreaWeather = {
    temp: 2,
    condition: "흐림",
    humidity: 55,
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header className="bg-gradient-to-r from-[#4A90D9] to-[#6BB3F0] px-4 pt-12 pb-6">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white" data-testid="text-page-title">
                날씨
              </h1>
              <p className="text-white/90 text-sm">
                다낭 vs 한국 날씨 비교
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto -mt-2">
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-danang-weather">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB]">다낭</span>
              <span className="text-xs bg-[#5DBDBD]/20 text-[#5DBDBD] px-2 py-0.5 rounded-full">현지</span>
            </div>
            <div className="flex items-center gap-2">
              <Sun className="w-10 h-10 text-[#FFC107]" />
              <div>
                <span className="text-3xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{danangWeather.temp}</span>
                <span className="text-xl text-[#666666] dark:text-[#BBBBBB]">°C</span>
              </div>
            </div>
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">{danangWeather.condition}</p>
          </div>

          <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-korea-weather">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB]">서울</span>
              <span className="text-xs bg-[#4A90D9]/20 text-[#4A90D9] px-2 py-0.5 rounded-full">한국</span>
            </div>
            <div className="flex items-center gap-2">
              <Cloud className="w-10 h-10 text-[#999999]" />
              <div>
                <span className="text-3xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{koreaWeather.temp}</span>
                <span className="text-xl text-[#666666] dark:text-[#BBBBBB]">°C</span>
              </div>
            </div>
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB] mt-1">{koreaWeather.condition}</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] mb-4">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">다낭 상세 정보</h2>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <Thermometer className="w-5 h-5 text-[#FF6B6B] mx-auto mb-1" />
              <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">체감온도</p>
              <p className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">32°C</p>
            </div>
            <div className="text-center">
              <Droplets className="w-5 h-5 text-[#4A90D9] mx-auto mb-1" />
              <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">습도</p>
              <p className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{danangWeather.humidity}%</p>
            </div>
            <div className="text-center">
              <Wind className="w-5 h-5 text-[#9C27B0] mx-auto mb-1" />
              <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">풍속</p>
              <p className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{danangWeather.wind}km/h</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">5일 예보</h2>
          <div className="space-y-3">
            {danangWeather.forecast.map((day, idx) => {
              const Icon = day.icon;
              return (
                <div key={idx} className="flex items-center justify-between" data-testid={`forecast-day-${idx}`}>
                  <span className="w-16 text-sm text-[#666666] dark:text-[#BBBBBB]">{day.day}</span>
                  <Icon className="w-5 h-5 text-[#FFC107]" />
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{day.high}°</span>
                    <span className="text-sm text-[#999999]">{day.low}°</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 bg-[#5DBDBD]/10 rounded-2xl p-4">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-2">옷차림 추천</h3>
          <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
            반팔, 반바지, 샌들이 적합합니다. 실내 에어컨이 강할 수 있으니 얇은 겉옷을 챙기세요. 
            자외선이 강하니 선크림과 모자도 필수입니다!
          </p>
        </div>
      </main>
    </div>
  );
}
