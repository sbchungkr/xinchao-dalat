import { Cloud, Sun, CloudRain, Thermometer, Droplets, Wind } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";

export default function Weather() {
  const { primaryColor } = useTheme();
  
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
      <PageHeader 
        title="실시간 날씨"
        subtitle="다낭 vs 한국 날씨 비교"
        icon={Cloud}
      />

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-danang-weather">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB]">다낭</span>
              <span 
                className="text-xs px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: primaryColor }}
              >
                현지
              </span>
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
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">다낭 상세 날씨</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <Thermometer className="w-5 h-5 mx-auto mb-1" style={{ color: primaryColor }} />
              <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">체감</p>
              <p className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">30°C</p>
            </div>
            <div className="text-center p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <Droplets className="w-5 h-5 mx-auto mb-1" style={{ color: primaryColor }} />
              <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">습도</p>
              <p className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{danangWeather.humidity}%</p>
            </div>
            <div className="text-center p-3 bg-[#F8F9FA] dark:bg-[#353739] rounded-xl">
              <Wind className="w-5 h-5 mx-auto mb-1" style={{ color: primaryColor }} />
              <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">바람</p>
              <p className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{danangWeather.wind}km/h</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
          <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3">5일 예보</h3>
          <div className="space-y-2">
            {danangWeather.forecast.map((day, idx) => {
              const Icon = day.icon;
              return (
                <div 
                  key={idx}
                  className="flex items-center justify-between py-2 border-b border-[#E0E0E0] dark:border-[#404244] last:border-0"
                >
                  <span className="text-[#666666] dark:text-[#BBBBBB] w-16">{day.day}</span>
                  <Icon className="w-6 h-6" style={{ color: primaryColor }} />
                  <div className="text-right">
                    <span className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{day.high}°</span>
                    <span className="text-[#999999] ml-2">{day.low}°</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
