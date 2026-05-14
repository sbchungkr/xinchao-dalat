import { useState } from "react";
import { Cloud, Lightbulb, Sunrise, Sun, Sunset, Play, ExternalLink, Shirt, CalendarDays, Map, Video } from "lucide-react";
import { FiClock, FiDroplet, FiWind, FiRefreshCw } from "react-icons/fi";
import { SiYoutube } from "react-icons/si";
import { IoSunnyOutline, IoPartlySunnyOutline, IoCloudyOutline, IoCloudOutline, IoRainyOutline, IoSnowOutline, IoThunderstormOutline } from "react-icons/io5";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useWeather } from "@/hooks/useWeather";
import { WeatherData, ForecastDay, WEATHER_ICON_COLORS, getLocalTime, WeatherIconName, getWeatherTips } from "@/lib/weather-data";

import sunnyBg from "@assets/stock_images/sunny_day_blue_sky_t_29bc6367.jpg";
import cloudyBg from "@assets/stock_images/cloudy_sky_overcast__39364df8.jpg";
import rainyBg from "@assets/stock_images/rain_rainy_weather_d_bdceef6f.jpg";
import stormBg from "@assets/stock_images/thunderstorm_lightni_96c3f0f0.jpg";

const WEATHER_BACKGROUNDS: Record<WeatherIconName, string> = {
  "sunny-outline": sunnyBg,
  "partly-sunny-outline": sunnyBg,
  "cloudy-outline": cloudyBg,
  "cloud-outline": cloudyBg,
  "rainy-outline": rainyBg,
  "snow-outline": rainyBg,
  "thunderstorm-outline": stormBg,
};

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

  const [cctvPlaying, setCctvPlaying] = useState(false);

  // 다낭 날씨 기반 복장/준비물 추천
  const danangData = weather.find(w => w.location === "다낭");
  const weatherTips = danangData ? getWeatherTips(danangData.temp, danangWeatherCode) : null;
  

  const renderCompactCard = (data: WeatherData, index: number) => (
    <div 
      key={index} 
      className="flex-1 bg-[#F8F8F8] dark:bg-[#252525] rounded-2xl p-2.5"
      data-testid={`card-weather-${data.location}`}
    >
      <div className="mb-1">
        <div className="flex justify-between items-center">
          <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{data.location}</span>
          <div className="flex items-center gap-1">
            <FiClock size={11} style={{ color: primaryColor }} />
            <span className="text-xs font-semibold" style={{ color: primaryColor }}>
              {getLocalTime(data.timezone, currentTime)}
            </span>
          </div>
        </div>
        <span className="text-xs text-[#666666] dark:text-[#999999]">{data.country}</span>
      </div>
      <div className="flex items-center gap-1">
        <WeatherIcon icon={data.icon} size={28} />
        <span className="text-xl font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{data.temp}°C</span>
      </div>
      <span className="text-xs text-[#666666] dark:text-[#999999] block mb-1">{data.condition}</span>
      <div className="flex gap-2">
        <div className="flex items-center gap-0.5">
          <FiDroplet size={11} className="text-[#666666]" />
          <span className="text-xs text-[#666666] dark:text-[#999999]">{data.humidity}%</span>
        </div>
        <div className="flex items-center gap-0.5">
          <FiWind size={11} className="text-[#666666]" />
          <span className="text-xs text-[#666666] dark:text-[#999999]">{data.windSpeed}km/h</span>
        </div>
      </div>
    </div>
  );

  const renderDanangCard = (data: WeatherData) => {
    const bgImage = WEATHER_BACKGROUNDS[data.icon] || sunnyBg;
    
    return (
      <div 
        className="rounded-2xl p-3 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] text-white relative overflow-hidden"
        data-testid="card-danang-main"
      >
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${bgImage})` }}
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-1">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">{data.location}</span>
                <div className="flex items-center gap-1">
                  <FiClock size={11} className="text-white/90" />
                  <span className="text-xs font-semibold text-white/90">{getLocalTime(data.timezone, currentTime)}</span>
                </div>
              </div>
              <span className="text-xs text-white/80">{data.country}</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-white/80">습도</span>
              <p className="text-lg font-bold">{data.humidity}%</p>
            </div>
          </div>
          <div className="mb-0.5">
            <div className="flex items-center">
              <WeatherIcon icon={data.icon} size={32} color="#FFFFFF" />
              <span className="text-3xl font-bold ml-1.5">{data.temp}°C</span>
            </div>
            <span className="text-xs text-white/80">{data.condition}</span>
          </div>
          <div className="flex justify-between items-center mt-1">
            <div className="flex items-center gap-1">
              <FiWind size={11} className="text-white/70" />
              <span className="text-xs text-white/80">바람: {data.windSpeed} km/h</span>
            </div>
            <span className="text-xs text-white/80">업데이트: {data.lastUpdated}</span>
          </div>
        </div>
      </div>
    );
  };

  const renderTimeBasedOutfit = () => {
    if (!timeBasedOutfit) return null;
    
    return (
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-time-outfit">
        <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
          <Shirt className="w-5 h-5" style={{ color: primaryColor }} />
          오늘 시간대별 복장 가이드
        </span>
        
        {weatherTips && (
          <div className="flex items-start gap-2 mb-3 p-3 rounded-xl" style={{ backgroundColor: `${primaryColor}15` }}>
            <Lightbulb size={18} style={{ color: primaryColor }} className="mt-0.5 flex-shrink-0" />
            <span className="text-sm font-medium" style={{ color: primaryColor }}>{weatherTips.advice}</span>
          </div>
        )}
        
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-[#F8F8F8] dark:bg-[#252525] rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Sunrise size={14} className="text-[#F59E0B]" />
              <span className="text-xs font-medium text-[#666666] dark:text-[#999999]">오전</span>
            </div>
            <div className="flex items-center justify-center mb-1">
              <WeatherIcon icon={timeBasedOutfit.morning.icon} size={20} />
              <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] ml-1">{timeBasedOutfit.morning.temp}°</span>
            </div>
            <span className="text-xs text-[#666666] dark:text-[#999999] leading-tight block">{timeBasedOutfit.morning.outfit}</span>
          </div>
          
          <div className="bg-[#F8F8F8] dark:bg-[#252525] rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Sun size={14} className="text-[#FF6B00]" />
              <span className="text-xs font-medium text-[#666666] dark:text-[#999999]">오후</span>
            </div>
            <div className="flex items-center justify-center mb-1">
              <WeatherIcon icon={timeBasedOutfit.afternoon.icon} size={20} />
              <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] ml-1">{timeBasedOutfit.afternoon.temp}°</span>
            </div>
            <span className="text-xs text-[#666666] dark:text-[#999999] leading-tight block">{timeBasedOutfit.afternoon.outfit}</span>
          </div>
          
          <div className="bg-[#F8F8F8] dark:bg-[#252525] rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Sunset size={14} className="text-[#6366F1]" />
              <span className="text-xs font-medium text-[#666666] dark:text-[#999999]">저녁</span>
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

  const renderForecastSection = () => (
    <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-forecast">
      <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
        <CalendarDays className="w-5 h-5" style={{ color: primaryColor }} />
        다낭 7일 예보
      </span>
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
        subtitle="실시간 한국, 다낭 날씨"
        icon={Cloud}
      />
      <div className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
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
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-3 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-realtime-weather">
              <div className="flex justify-between items-center mb-3">
                <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
                  <Cloud className="w-5 h-5" style={{ color: primaryColor }} />
                  실시간 날씨 정보
                </span>
                <button
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-opacity"
                  onClick={refetch}
                  disabled={loading}
                  style={{ backgroundColor: `${primaryColor}15` }}
                  data-testid="button-refresh"
                >
                  {loading ? (
                    <div
                      className="w-4 h-4 border-2 rounded-full animate-spin"
                      style={{ borderColor: '#E6E6E6', borderTopColor: primaryColor }}
                    />
                  ) : (
                    <FiRefreshCw size={16} style={{ color: primaryColor }} />
                  )}
                </button>
              </div>
              <div className="flex gap-2 mb-2">
                {weather.slice(0, 2).map((data, index) => renderCompactCard(data, index))}
              </div>
              {danangData && renderDanangCard(danangData)}
            </div>
            {renderTimeBasedOutfit()}
            {danangForecast.length > 0 && renderForecastSection()}

            <div className="mt-4 bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="section-windy">
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #E6E6E6' }}>
                <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
                  <Map className="w-5 h-5" style={{ color: primaryColor }} />
                  다낭 실시간 기상지도
                </span>
              </div>
              <a
                href="https://www.windy.com/ko/-%EB%B9%84-%EB%B2%88%EA%B0%9C-rain?rain,15.942,108.282,10"
                target="_blank"
                rel="noopener noreferrer"
                className="block relative w-full cursor-pointer"
                style={{ aspectRatio: '16/9' }}
                data-testid="link-windy-weather"
              >
                <iframe
                  src="https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=°C&metricWind=m/s&zoom=10&overlay=rain&product=ecmwf&level=surface&lat=15.942&lon=108.282&message=true"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  title="다낭 실시간 기상지도"
                  loading="lazy"
                />
                <div className="absolute inset-0 z-10" />
              </a>
              <div className="px-4 py-2.5 flex items-center justify-between">
                <p className="text-xs text-[#888888] dark:text-[#999999]">
                  클릭하면 Windy.com에서 상세 기상정보를 확인할 수 있습니다
                </p>
                <ExternalLink className="w-4 h-4 flex-shrink-0 text-[#AAAAAA]" />
              </div>
            </div>

            <div className="mt-4 bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="section-cctv">
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #E6E6E6' }}>
                <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
                  <Video className="w-5 h-5" style={{ color: primaryColor }} />
                  다낭시내 실시간 CCTV
                </span>
              </div>

              <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
                {cctvPlaying ? (
                  <iframe
                    src="https://www.youtube.com/embed/sJvEFrG0wq0?autoplay=1&mute=1&playsinline=1"
                    className="absolute inset-0 w-full h-full"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    title="다낭 실시간 CCTV"
                    data-testid="video-cctv-player"
                  />
                ) : (
                  <button
                    onClick={() => setCctvPlaying(true)}
                    className="absolute inset-0 w-full h-full group border-0"
                    data-testid="button-play-cctv"
                  >
                    <img
                      src="https://img.youtube.com/vi/sJvEFrG0wq0/hqdefault.jpg"
                      alt="다낭 실시간 CCTV 썸네일"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
                      <div className="relative flex items-center justify-center w-14 h-10 rounded-lg bg-[#FF0000] shadow-lg">
                        <Play className="w-5 h-5 text-white ml-0.5" fill="white" />
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-2 flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/60">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-xs text-white font-medium">LIVE</span>
                    </div>
                  </button>
                )}
              </div>

              <div className="px-4 py-2.5">
                <p className="text-xs text-[#888888] dark:text-[#999999]">
                  실시간 영상으로 현재 다낭의 날씨와 거리 상황을 확인하세요
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
