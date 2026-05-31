import { useState } from "react";
import { Cloud, Lightbulb, Sunrise, Sun, Sunset, Play, ExternalLink, Shirt, CalendarDays, Map, Video, Wind, Droplets, Eye, Gauge, Thermometer } from "lucide-react";
import { FiClock, FiDroplet, FiWind, FiRefreshCw } from "react-icons/fi";
import { IoSunnyOutline, IoPartlySunnyOutline, IoCloudyOutline, IoCloudOutline, IoRainyOutline, IoSnowOutline, IoThunderstormOutline } from "react-icons/io5";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useWeather } from "@/hooks/useWeather";
import { WeatherData, ForecastDay, HourlyForecastItem, WEATHER_ICON_COLORS, getLocalTime, WeatherIconName, getWeatherTips, getWindDirection } from "@/lib/weather-data";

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

interface WeatherIconProps { icon: WeatherIconName; size?: number; color?: string; }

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
  const { weather, danangForecast, danangHourly, loading, error, currentTime, danangWeatherCode, timeBasedOutfit, refetch } = useWeather();
  const [cctvPlaying, setCctvPlaying] = useState(false);

  const danangData = weather.find(w => w.location === "다낭");
  const weatherTips = danangData ? getWeatherTips(danangData.temp, danangWeatherCode) : null;

  const renderCompactCard = (data: WeatherData, index: number) => (
    <div key={index} className="flex-1 bg-[#F8F8F8] dark:bg-[#252525] rounded-2xl p-2.5" data-testid={`card-weather-${data.location}`}>
      <div className="mb-1">
        <div className="flex justify-between items-center">
          <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{data.location}</span>
          <div className="flex items-center gap-1">
            <FiClock size={11} style={{ color: primaryColor }} />
            <span className="text-xs font-semibold" style={{ color: primaryColor }}>{getLocalTime(data.timezone, currentTime)}</span>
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
      <div className="rounded-2xl p-3 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] text-white relative overflow-hidden" data-testid="card-danang-main">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgImage})` }} />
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

  // ── 1. 현재 날씨 세부 정보 ────────────────────────────────────────────
  const renderCurrentDetailSection = (data: WeatherData) => {
    const details = [
      { icon: <Thermometer size={16} style={{ color: primaryColor }} />, label: "체감온도", value: `${data.apparentTemp ?? '--'}°C` },
      { icon: <Wind size={16} style={{ color: primaryColor }} />, label: "바람", value: `${data.windDirection != null ? getWindDirection(data.windDirection) + ' ' : ''}${data.windSpeed ?? '--'}km/h` },
      { icon: <FiDroplet size={16} style={{ color: primaryColor }} />, label: "습도", value: `${data.humidity}%` },
      { icon: <Eye size={16} style={{ color: primaryColor }} />, label: "시야", value: `${data.visibility ?? '--'}km` },
      { icon: <Gauge size={16} style={{ color: primaryColor }} />, label: "기압", value: `${data.pressure ?? '--'}mb` },
      { icon: <Droplets size={16} style={{ color: primaryColor }} />, label: "이슬점", value: `${data.dewPoint ?? '--'}°` },
    ];
    return (
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-current-detail">
        <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
          <Cloud className="w-4 h-4" style={{ color: primaryColor }} />
          현재 날씨 세부 정보
        </span>
        <div className="grid grid-cols-3 gap-2 mt-3">
          {details.map((d, i) => (
            <div key={i} className="bg-[#F8F8F8] dark:bg-[#252525] rounded-xl p-2.5 flex flex-col gap-1">
              <div className="flex items-center gap-1">
                {d.icon}
                <span className="text-xs text-[#888] dark:text-[#999]">{d.label}</span>
              </div>
              <span className="text-sm font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── 2. 시간별 ────────────────────────────────────────────────────────
  const renderHourlySection = () => {
    if (!danangHourly || danangHourly.length === 0) return null;
    return (
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-hourly">
        <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
          <FiClock size={16} style={{ color: primaryColor }} />
          시간별 예보
        </span>
        <div className="flex gap-2 overflow-x-auto pb-1 mt-3 scrollbar-hide">
          {danangHourly.map((h: HourlyForecastItem, i: number) => (
            <div
              key={i}
              className={`flex flex-col items-center min-w-[56px] py-2 px-1 rounded-xl flex-shrink-0 ${i === 0 ? 'bg-[#F8F8F8] dark:bg-[#252525]' : ''}`}
              style={i === 0 ? { backgroundColor: `${primaryColor}15` } : {}}
              data-testid={`card-hourly-${i}`}
            >
              <span className="text-[10px] text-[#888] dark:text-[#999] text-center leading-tight mb-1">
                {i === 0 ? '지금' : h.hour}
              </span>
              <WeatherIcon icon={h.icon} size={22} />
              <span className="text-sm font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mt-1">{h.temp}°</span>
              {h.precipProbability > 0 ? (
                <span className="text-[10px] text-[#3B82F6] font-medium">{h.precipProbability}%</span>
              ) : (
                <span className="text-[10px] text-transparent">0%</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── 3. 개요 (온도 추이 차트) ─────────────────────────────────────────
  const renderOverviewSection = () => {
    if (!danangHourly || danangHourly.length < 2) return null;
    const temps = danangHourly.map(h => h.temp);
    const precips = danangHourly.map(h => h.precipProbability);
    const minT = Math.min(...temps) - 1;
    const maxT = Math.max(...temps) + 1;
    const range = maxT - minT || 1;

    const W = 340, H = 80;
    const padL = 28, padR = 8, padT = 12, padB = 8;
    const cW = W - padL - padR;
    const cH = H - padT - padB;
    const n = temps.length;

    const getX = (i: number) => padL + (i / (n - 1)) * cW;
    const getY = (t: number) => padT + (1 - (t - minT) / range) * cH;

    const linePts = temps.map((t, i) => `${getX(i).toFixed(1)},${getY(t).toFixed(1)}`).join(' ');
    const areaPts = `${getX(0).toFixed(1)},${(padT + cH).toFixed(1)} ${linePts} ${getX(n - 1).toFixed(1)},${(padT + cH).toFixed(1)}`;

    // Show hour labels every 6 hours
    const labelIndices = danangHourly.map((h, i) => ({ h, i })).filter(({ h }) => {
      const hrStr = h.time.split('T')[1]?.slice(0, 5);
      return ['00:00', '06:00', '12:00', '18:00'].includes(hrStr ?? '');
    });

    const today = danangForecast[0];

    return (
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-overview">
        <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
          <Sun className="w-4 h-4" style={{ color: primaryColor }} />
          개요 (24시간 기온 추이)
        </span>

        {/* SVG 온도 차트 */}
        <div className="mt-3 w-full overflow-hidden">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 80 }}>
            {/* Y축 라벨 */}
            <text x={padL - 2} y={padT + 4} textAnchor="end" fontSize="9" fill="#AAA">{maxT}°</text>
            <text x={padL - 2} y={padT + cH} textAnchor="end" fontSize="9" fill="#AAA">{minT}°</text>

            {/* 그리드 라인 */}
            <line x1={padL} y1={padT} x2={padL + cW} y2={padT} stroke="#E5E7EB" strokeWidth="0.5" strokeDasharray="3,3" />
            <line x1={padL} y1={padT + cH / 2} x2={padL + cW} y2={padT + cH / 2} stroke="#E5E7EB" strokeWidth="0.5" strokeDasharray="3,3" />

            {/* Area fill */}
            <polygon points={areaPts} fill={`${primaryColor}20`} />

            {/* Line */}
            <polyline points={linePts} fill="none" stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

            {/* 현재(첫 번째) 점 */}
            <circle cx={getX(0)} cy={getY(temps[0])} r="3.5" fill={primaryColor} />

            {/* X축 시간 라벨 */}
            {labelIndices.map(({ h, i }) => {
              const hrStr = h.time.split('T')[1]?.slice(0, 5) ?? '';
              const label = hrStr === '00:00' ? '자정' : hrStr === '06:00' ? '오전6' : hrStr === '12:00' ? '정오' : '오후6';
              return (
                <text key={i} x={getX(i)} y={H - 1} textAnchor="middle" fontSize="8" fill="#AAA">{label}</text>
              );
            })}
          </svg>
        </div>

        {/* 강수 확률 바 */}
        {precips.some(p => p > 0) && (
          <div className="mt-2">
            <span className="text-[10px] text-[#888] mb-1 block">강수확률</span>
            <div className="flex gap-0.5 h-4 items-end">
              {precips.map((p, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-sm"
                  style={{
                    height: `${Math.max(2, (p / 100) * 16)}px`,
                    backgroundColor: p > 0 ? '#3B82F6' : '#E5E7EB',
                    opacity: p > 0 ? 0.7 : 0.3,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* 일출/일몰 */}
        {today?.sunrise && today?.sunset && (
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-[#F0F0F0] dark:border-[#2A2A2A]">
            <div className="flex items-center gap-1.5">
              <Sunrise size={16} className="text-[#F59E0B]" />
              <div>
                <span className="text-[10px] text-[#888] block">일출</span>
                <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{today.sunrise}</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Sunset size={16} className="text-[#F97316]" />
              <div>
                <span className="text-[10px] text-[#888] block">일몰</span>
                <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{today.sunset}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ── 복장 가이드 ──────────────────────────────────────────────────────
  const renderTimeBasedOutfit = () => {
    if (!timeBasedOutfit) return null;
    return (
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-time-outfit">
        <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
          <Shirt className="w-4 h-4" style={{ color: primaryColor }} />
          오늘 시간대별 복장 가이드
        </span>
        {weatherTips && (
          <div className="flex items-start gap-2 mb-3 p-3 rounded-xl" style={{ backgroundColor: `${primaryColor}15` }}>
            <Lightbulb size={18} style={{ color: primaryColor }} className="mt-0.5 flex-shrink-0" />
            <span className="text-sm font-medium" style={{ color: primaryColor }}>{weatherTips.advice}</span>
          </div>
        )}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "오전", Icon: Sunrise, color: "#F59E0B", data: timeBasedOutfit.morning },
            { label: "오후", Icon: Sun, color: "#FF6B00", data: timeBasedOutfit.afternoon },
            { label: "저녁", Icon: Sunset, color: "#6366F1", data: timeBasedOutfit.evening },
          ].map(({ label, Icon, color, data }) => (
            <div key={label} className="bg-[#F8F8F8] dark:bg-[#252525] rounded-xl p-3 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Icon size={14} style={{ color }} />
                <span className="text-xs font-medium text-[#666666] dark:text-[#999999]">{label}</span>
              </div>
              <div className="flex items-center justify-center mb-1">
                <WeatherIcon icon={data.icon} size={20} />
                <span className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] ml-1">{data.temp}°</span>
              </div>
              <span className="text-xs text-[#666666] dark:text-[#999999] leading-tight block">{data.outfit}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── 4. 날씨추세 (10일) ───────────────────────────────────────────────
  const renderForecastSection = () => (
    <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-4 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-forecast">
      <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] mb-3 flex items-center gap-2">
        <CalendarDays className="w-4 h-4" style={{ color: primaryColor }} />
        날씨추세 (10일 예보)
      </span>
      <div className="flex flex-col mt-1">
        {danangForecast.map((day: ForecastDay, index: number) => (
          <div
            key={day.date}
            className={`flex items-center py-2.5 ${index < danangForecast.length - 1 ? 'border-b border-[#F0F0F0] dark:border-[#2A2A2A]' : ''}`}
          >
            <span className={`w-24 text-sm font-medium flex-shrink-0 ${index === 0 ? 'font-bold' : 'text-[#1A1A1A] dark:text-[#ECEDEE]'}`}
              style={index === 0 ? { color: primaryColor } : {}}>
              {day.dayName}
            </span>
            <div className="flex-1 flex items-center gap-1.5">
              <WeatherIcon icon={day.icon} size={22} />
              <span className="text-xs text-[#888]">{day.condition}</span>
            </div>
            {(day.precipProbability ?? 0) > 0 && (
              <span className="text-xs text-[#3B82F6] font-medium w-8 text-right mr-2">{day.precipProbability}%</span>
            )}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className="text-sm text-[#AAA] w-8 text-right">{day.tempMin}°</span>
              <div className="w-14 h-1.5 rounded-full bg-[#E5E7EB] dark:bg-[#333] overflow-hidden">
                <div className="h-full rounded-full" style={{
                  backgroundColor: primaryColor,
                  marginLeft: `${((day.tempMin - 20) / 20) * 100}%`,
                  width: `${((day.tempMax - day.tempMin) / 20) * 100}%`,
                  minWidth: '20%',
                }} />
              </div>
              <span className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] w-8">{day.tempMax}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F0F0F0] dark:bg-[#353739] pb-20">
      <PageHeader title="실시간 날씨" subtitle="실시간 한국, 다낭 날씨" icon={Cloud} />
      <div className="px-4 py-4 max-w-lg lg:max-w-4xl mx-auto">
        {loading && weather.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-3 rounded-full animate-spin mb-3"
              style={{ borderColor: '#E6E6E6', borderTopColor: primaryColor }} />
            <span className="text-sm text-[#666666]">날씨 정보 로드 중...</span>
          </div>
        ) : error ? (
          <div className="text-center py-10 text-[#E53935]">
            <p>{error}</p>
            <button onClick={refetch} className="mt-3 px-4 py-2 rounded-lg text-white border-0" style={{ backgroundColor: primaryColor }}>
              다시 시도
            </button>
          </div>
        ) : (
          <>
            {/* 서울/부산/다낭 카드 */}
            <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl p-3 mb-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="card-realtime-weather">
              <div className="flex justify-between items-center mb-3">
                <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
                  <Cloud className="w-4 h-4" style={{ color: primaryColor }} />
                  실시간 날씨 정보
                </span>
                <button
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-opacity border-0"
                  onClick={refetch} disabled={loading}
                  style={{ backgroundColor: `${primaryColor}15` }}
                  data-testid="button-refresh"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 rounded-full animate-spin" style={{ borderColor: '#E6E6E6', borderTopColor: primaryColor }} />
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

            {/* 1. 현재 날씨 세부 정보 */}
            {danangData && renderCurrentDetailSection(danangData)}

            {/* 2. 시간별 */}
            {renderHourlySection()}

            {/* 3. 개요 */}
            {renderOverviewSection()}

            {/* 복장 가이드 */}
            {renderTimeBasedOutfit()}

            {/* 4. 날씨추세 */}
            {danangForecast.length > 0 && renderForecastSection()}

            {/* 기상지도 */}
            <div className="mt-1 bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="section-windy">
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #E6E6E6' }}>
                <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
                  <Map className="w-4 h-4" style={{ color: primaryColor }} />
                  다낭 실시간 기상지도
                </span>
              </div>
              <a href="https://www.windy.com/ko/-%EB%B9%84-%EB%B2%88%EA%B0%9C-rain?rain,15.942,108.282,10"
                target="_blank" rel="noopener noreferrer"
                className="block relative w-full cursor-pointer" style={{ aspectRatio: '16/9' }}
                data-testid="link-windy-weather">
                <iframe
                  src="https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=°C&metricWind=m/s&zoom=10&overlay=rain&product=ecmwf&level=surface&lat=15.942&lon=108.282&message=true"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  title="다낭 실시간 기상지도" loading="lazy"
                />
                <div className="absolute inset-0 z-10" />
              </a>
              <div className="px-4 py-2.5 flex items-center justify-between">
                <p className="text-xs text-[#888888] dark:text-[#999999]">클릭하면 Windy.com에서 상세 기상정보를 확인할 수 있습니다</p>
                <ExternalLink className="w-4 h-4 flex-shrink-0 text-[#AAAAAA]" />
              </div>
            </div>

            {/* CCTV */}
            <div className="mt-4 bg-white dark:bg-[#1A1A1A] rounded-2xl overflow-hidden shadow-[0px_2px_4px_rgba(0,0,0,0.08)]" data-testid="section-cctv">
              <div className="px-4 py-3" style={{ borderBottom: '1px solid #E6E6E6' }}>
                <span className="text-base font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex items-center gap-2">
                  <Video className="w-4 h-4" style={{ color: primaryColor }} />
                  다낭시내 실시간 CCTV
                </span>
              </div>
              <div className="relative w-full" style={{ aspectRatio: '16/9' }}>
                {cctvPlaying ? (
                  <iframe
                    src="https://www.youtube.com/embed/sJvEFrG0wq0?autoplay=1&mute=1&playsinline=1"
                    className="absolute inset-0 w-full h-full"
                    allow="autoplay; encrypted-media" allowFullScreen
                    title="다낭 실시간 CCTV" data-testid="video-cctv-player"
                  />
                ) : (
                  <button onClick={() => setCctvPlaying(true)}
                    className="absolute inset-0 w-full h-full group border-0" data-testid="button-play-cctv">
                    <img src="https://img.youtube.com/vi/sJvEFrG0wq0/hqdefault.jpg" alt="다낭 실시간 CCTV 썸네일" className="w-full h-full object-cover" />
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
                <p className="text-xs text-[#888888] dark:text-[#999999]">실시간 영상으로 현재 다낭의 날씨와 거리 상황을 확인하세요</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
