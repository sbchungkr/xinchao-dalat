import { Cloud, Shirt, Backpack, Lightbulb, Luggage, Sunrise, Sun, Sunset } from "lucide-react";
import { FiClock, FiDroplet, FiWind, FiRefreshCw } from "react-icons/fi";
import { IoSunnyOutline, IoPartlySunnyOutline, IoCloudyOutline, IoCloudOutline, IoRainyOutline, IoSnowOutline, IoThunderstormOutline } from "react-icons/io5";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useWeather } from "@/hooks/useWeather";
import { WeatherData, ForecastDay, WEATHER_ICON_COLORS, getLocalTime, WeatherIconName, getWeatherTips, analyzeWeeklyForecast } from "@/lib/weather-data";

interface WeatherIconProps {
  icon: WeatherIconName;
  size?: number;
  color?: string;
}

const WeatherIcon = ({ icon, size = 32, color }: WeatherIconProps) => {
  const iconColor = color || WEATHER_ICON_COLORS[icon] || '#5DBDBD';
  
  const iconMap: Record<WeatherIconName, JSX.Element> = {
    "sunny-outline": <IoSunnyOutline size={size} color={iconColor} />,
    "partly-sunny-outline": <IoPartlySunnyOutline size={size} color={iconColor} />,
    "cloudy-outline": <IoCloudyOutline size={size} color={iconColor} />,
    "cloud-outline": <IoCloudOutline size={size} color={iconColor} />,
    "rainy-outline": <IoRainyOutline size={size} color={iconColor} />,
    "snow-outline": <IoSnowOutline size={size} color={iconColor} />,
    "thunderstorm-outline": <IoThunderstormOutline size={size} color={iconColor} />,
  };

  return iconMap[icon] || <IoCloudyOutline size={size} color={iconColor} />;
};

export default function Weather() {
  const { primaryColor } = useTheme();
  const { weather, danangForecast, loading, error, currentTime, danangWeatherCode, timeBasedOutfit, refetch } = useWeather();

  // 다낭 날씨 기반 복장/준비물 추천
  const danangData = weather.find(w => w.location === "다낭");
  const weatherTips = danangData ? getWeatherTips(danangData.temp, danangWeatherCode) : null;
  
  // 7일 예보 기반 짐 체크리스트
  const packingChecklist = danangForecast.length > 0 ? analyzeWeeklyForecast(danangForecast) : null;

  const renderCompactCard = (data: WeatherData, index: number) => (
    <div 
      key={index} 
      className="flex-1 bg-white dark:bg-[#1A1A1A] rounded-2xl p-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
      data-testid={`card-weather-${data.location}`}
    >
      <div className="mb-2">
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{data.location}</span>
          <div className="flex items-center gap-1">
            <FiClock size={12} style={{ color: primaryColor }} />
            <span className="text-xs font-semibold" style={{ color: primaryColor }}>
              {getLocalTime(data.timezone, currentTime)}
            </span>
          </div>
        </div>
        <span className="text-xs text-[#666666] dark:text-[#999999]">{data.country}</span>
      </div>
      <div className="flex items-center gap-1 mb-0.5">
        <WeatherIcon icon={data.icon} size={32} />
        <span className="text-2xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{data.temp}°C</span>
      </div>
      <span className="text-sm text-[#666666] dark:text-[#999999] block mb-2">{data.condition}</span>
      <div className="flex gap-3">
        <div className="flex items-center gap-1">
          <FiDroplet size={12} className="text-[#666666]" />
          <span className="text-xs text-[#666666] dark:text-[#999999]">{data.humidity}%</span>
        </div>
        <div className="flex items-center gap-1">
          <FiWind size={12} className="text-[#666666]" />
          <span className="text-xs text-[#666666] dark:text-[#999999]">{data.windSpeed}km/h</span>
        </div>
      </div>
    </div>
  );

  const renderDanangCard = (data: WeatherData) => (
    <div 
      className="rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] text-white"
      style={{ backgroundColor: primaryColor }}
      data-testid="card-danang-main"
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold">{data.location}</span>
            <div className="flex items-center gap-1">
              <FiClock size={12} className="text-white/90" />
              <span className="text-sm font-semibold text-white/90">{getLocalTime(data.timezone, currentTime)}</span>
            </div>
          </div>
          <span className="text-sm text-white/80">{data.country}</span>
        </div>
        <div className="text-right">
          <span className="text-sm text-white/80">습도</span>
          <p className="text-xl font-bold">{data.humidity}%</p>
        </div>
      </div>
      <div className="mb-1">
        <div className="flex items-center mb-1">
          <WeatherIcon icon={data.icon} size={40} color={WEATHER_ICON_COLORS[data.icon]} />
          <span className="text-4xl font-bold ml-2">{data.temp}°C</span>
        </div>
        <span className="text-sm text-white/80">{data.condition}</span>
      </div>
      <div className="flex justify-between items-center mt-2">
        <div className="flex items-center gap-1">
          <FiWind size={12} className="text-white/70" />
          <span className="text-sm text-white/80">바람: {data.windSpeed} km/h</span>
        </div>
        <span className="text-sm text-white/80">업데이트: {data.lastUpdated}</span>
      </div>
    </div>
  );

  const renderWeatherTips = () => {
    if (!weatherTips) return null;
    
    return (
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-weather-tips">
        <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] block mb-3">다낭 날씨 복장 가이드</span>
        
        <div className="flex items-start gap-2 mb-3 p-3 rounded-xl" style={{ backgroundColor: `${primaryColor}15` }}>
          <Lightbulb size={18} style={{ color: primaryColor }} className="mt-0.5 flex-shrink-0" />
          <span className="text-sm font-medium" style={{ color: primaryColor }}>{weatherTips.advice}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#F8F8F8] dark:bg-[#252525] rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <Shirt size={16} style={{ color: primaryColor }} />
              <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">추천 복장</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {weatherTips.outfit.map((item, index) => (
                <span
                  key={index}
                  className="text-xs px-2 py-1 rounded-full bg-white dark:bg-[#353739] text-[#666666] dark:text-[#999999] border border-[#E0E0E0] dark:border-[#404244]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-[#F8F8F8] dark:bg-[#252525] rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <Backpack size={16} style={{ color: primaryColor }} />
              <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">준비물</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {weatherTips.items.map((item, index) => (
                <span
                  key={index}
                  className="text-xs px-2 py-1 rounded-full bg-white dark:bg-[#353739] text-[#666666] dark:text-[#999999] border border-[#E0E0E0] dark:border-[#404244]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTimeBasedOutfit = () => {
    if (!timeBasedOutfit) return null;
    
    return (
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-time-outfit">
        <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] block mb-3">오늘 시간대별 복장</span>
        
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-[#FFF8E7] dark:bg-[#3D3525] rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Sunrise size={14} className="text-[#F59E0B]" />
              <span className="text-xs font-medium text-[#92700C] dark:text-[#F5D78E]">오전</span>
            </div>
            <div className="flex items-center justify-center mb-1">
              <WeatherIcon icon={timeBasedOutfit.morning.icon} size={20} />
              <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] ml-1">{timeBasedOutfit.morning.temp}°</span>
            </div>
            <span className="text-xs text-[#666666] dark:text-[#999999] leading-tight block">{timeBasedOutfit.morning.outfit}</span>
          </div>
          
          <div className="bg-[#FFF0E6] dark:bg-[#3D2D25] rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Sun size={14} className="text-[#FF6B00]" />
              <span className="text-xs font-medium text-[#9A4A00] dark:text-[#FFB380]">오후</span>
            </div>
            <div className="flex items-center justify-center mb-1">
              <WeatherIcon icon={timeBasedOutfit.afternoon.icon} size={20} />
              <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] ml-1">{timeBasedOutfit.afternoon.temp}°</span>
            </div>
            <span className="text-xs text-[#666666] dark:text-[#999999] leading-tight block">{timeBasedOutfit.afternoon.outfit}</span>
          </div>
          
          <div className="bg-[#F0F0FF] dark:bg-[#2D2D3D] rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Sunset size={14} className="text-[#6366F1]" />
              <span className="text-xs font-medium text-[#4338CA] dark:text-[#A5B4FC]">저녁</span>
            </div>
            <div className="flex items-center justify-center mb-1">
              <WeatherIcon icon={timeBasedOutfit.evening.icon} size={20} />
              <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] ml-1">{timeBasedOutfit.evening.temp}°</span>
            </div>
            <span className="text-xs text-[#666666] dark:text-[#999999] leading-tight block">{timeBasedOutfit.evening.outfit}</span>
          </div>
        </div>
      </div>
    );
  };

  const renderPackingChecklist = () => {
    if (!packingChecklist) return null;
    
    return (
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-packing">
        <div className="flex items-center gap-2 mb-3">
          <Luggage size={18} style={{ color: primaryColor }} />
          <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">7일 여행 짐 체크리스트</span>
        </div>
        
        <div className="flex items-start gap-2 mb-3 p-3 rounded-xl" style={{ backgroundColor: `${primaryColor}15` }}>
          <Lightbulb size={16} style={{ color: primaryColor }} className="mt-0.5 flex-shrink-0" />
          <span className="text-sm font-medium" style={{ color: primaryColor }}>{packingChecklist.summary}</span>
        </div>
        
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-[#F8F8F8] dark:bg-[#252525] rounded-lg p-2 text-center">
            <span className="text-xs text-[#666666] dark:text-[#999999] block">평균 기온</span>
            <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{packingChecklist.avgTemp}°</span>
          </div>
          <div className="bg-[#F8F8F8] dark:bg-[#252525] rounded-lg p-2 text-center">
            <span className="text-xs text-[#666666] dark:text-[#999999] block">최고/최저</span>
            <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{packingChecklist.maxTemp}°/{packingChecklist.minTemp}°</span>
          </div>
          <div className="bg-[#F8F8F8] dark:bg-[#252525] rounded-lg p-2 text-center">
            <span className="text-xs text-[#666666] dark:text-[#999999] block">비 오는 날</span>
            <span className="text-lg font-bold" style={{ color: packingChecklist.rainyDays > 0 ? '#3B82F6' : '#1A1A1A' }}>{packingChecklist.rainyDays}일</span>
          </div>
        </div>
        
        <div>
          <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] block mb-2">필수 준비물</span>
          <div className="flex flex-wrap gap-1.5">
            {packingChecklist.essentials.map((item, index) => (
              <span
                key={index}
                className="text-xs px-2.5 py-1.5 rounded-full border"
                style={{ 
                  backgroundColor: `${primaryColor}10`,
                  borderColor: `${primaryColor}30`,
                  color: primaryColor
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderForecastSection = () => (
    <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-forecast">
      <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] block mb-3">다낭 7일 예보</span>
      <div className="flex flex-col">
        {danangForecast.map((day: ForecastDay, index: number) => (
          <div
            key={day.date}
            className={`flex items-center py-2 ${index < danangForecast.length - 1 ? 'border-b border-[#F0F0F0] dark:border-[#404244]' : ''}`}
          >
            <span className={`w-20 text-sm font-medium ${index === 0 ? 'text-[#FF4444] font-bold' : 'text-[#1A1A1A] dark:text-[#ECEDEE]'}`}>
              {day.dayName}
            </span>
            <div className="flex-1 flex items-center gap-2">
              <WeatherIcon icon={day.icon} size={24} />
              <span className="text-sm text-[#999999]">{day.condition}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-[#666666] dark:text-[#999999]">{day.tempMin}°</span>
              <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{day.tempMax}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-20">
      <PageHeader 
        title="실시간 날씨"
        subtitle="다낭 vs 한국 날씨 비교"
        icon={Cloud}
      />
      <div className="px-4 py-4 max-w-lg mx-auto">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">날씨 비교</span>
          <button
            className="w-10 h-10 rounded-full flex items-center justify-center transition-opacity"
            onClick={refetch}
            disabled={loading}
            style={{ backgroundColor: `${primaryColor}15` }}
            data-testid="button-refresh"
          >
            {loading ? (
              <div 
                className="w-5 h-5 border-2 rounded-full animate-spin"
                style={{ borderColor: '#E6E6E6', borderTopColor: primaryColor }}
              />
            ) : (
              <FiRefreshCw size={20} style={{ color: primaryColor }} />
            )}
          </button>
        </div>

        {loading && weather.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div 
              className="w-10 h-10 border-3 rounded-full animate-spin mb-3"
              style={{ borderColor: '#E6E6E6', borderTopColor: primaryColor }}
            />
            <span className="text-sm text-[#666666]">날씨 정보 로드 중...</span>
          </div>
        ) : error ? (
          <div className="text-center py-10 text-[#E53935]">
            <p>{error}</p>
            <button 
              onClick={refetch}
              className="mt-3 px-4 py-2 rounded-lg text-white"
              style={{ backgroundColor: primaryColor }}
            >
              다시 시도
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-2 mb-3">
              {weather.slice(0, 2).map((data, index) => renderCompactCard(data, index))}
            </div>
            {danangData && renderDanangCard(danangData)}
            {renderTimeBasedOutfit()}
            {renderWeatherTips()}
            {renderPackingChecklist()}
            {danangForecast.length > 0 && renderForecastSection()}
          </>
        )}
      </div>
    </div>
  );
}
