import { useState, useRef, useEffect } from "react";
import { Cloud, Lightbulb, Sunrise, Sun, Sunset, ExternalLink, Shirt, CalendarDays, Map, Video } from "lucide-react";
import { FiClock, FiDroplet, FiWind, FiRefreshCw } from "react-icons/fi";
import { IoSunnyOutline, IoPartlySunnyOutline, IoCloudyOutline, IoCloudOutline, IoRainyOutline, IoSnowOutline, IoThunderstormOutline } from "react-icons/io5";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import { useWeather } from "@/hooks/useWeather";
import { WeatherData, ForecastDay, WEATHER_ICON_COLORS, getLocalTime, WeatherIconName, getWeatherTips } from "@/lib/weather-data";
import dalatWeatherBackground from "@/assets/images/dalat-weather-background.png";

const WEATHER_BACKGROUNDS: Record<WeatherIconName, string> = {
  "sunny-outline": dalatWeatherBackground,
  "partly-sunny-outline": dalatWeatherBackground,
  "cloudy-outline": dalatWeatherBackground,
  "cloud-outline": dalatWeatherBackground,
  "rainy-outline": dalatWeatherBackground,
  "snow-outline": dalatWeatherBackground,
  "thunderstorm-outline": dalatWeatherBackground,
};

const DALAT_COORDS = { lat: 11.9404, lon: 108.4583 };
const DALAT_MSN_WEATHER_URL = "https://www.msn.com/ko-kr/weather/forecast/in-%EB%B2%A0%ED%8A%B8%EB%82%A8,%EB%8B%AC%EB%9E%8F";
const DALAT_WINDY_URL = `https://www.windy.com/ko/-%EB%B9%84-%EB%B2%88%EA%B0%9C-rain?rain,${DALAT_COORDS.lat},${DALAT_COORDS.lon},11`;
const DALAT_WINDY_EMBED_URL = `https://embed.windy.com/embed.html?type=map&location=coordinates&metricRain=mm&metricTemp=°C&metricWind=m/s&zoom=11&overlay=rain&product=ecmwf&level=surface&lat=${DALAT_COORDS.lat}&lon=${DALAT_COORDS.lon}&message=true`;
const DALAT_WEBCAMS_URL = `https://www.windy.com/webcams/${DALAT_COORDS.lat}/${DALAT_COORDS.lon}?${DALAT_COORDS.lat},${DALAT_COORDS.lon},11`;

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
  const { weather, dalatForecast, dalatHourly, loading, error, currentTime, dalatWeatherCode, timeBasedOutfit, refetch } = useWeather();
  const sectionCardClass = "bg-white/95 dark:bg-[#1C1C1E] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] border border-white/70 dark:border-white/5";
  const sectionTitleClass = "text-[17px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-2";

  // 24시간 기온 추이 차트 컨테이너 너비 측정
  const overviewRef = useRef<HTMLDivElement>(null);
  const [overviewWidth, setOverviewWidth] = useState(340);
  useEffect(() => {
    const el = overviewRef.current;
    if (!el) return;
    const obs = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setOverviewWidth(Math.round(w));
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const dalatData = weather.find(w => w.location === "달랏");
  const weatherTips = dalatData ? getWeatherTips(dalatData.temp, dalatWeatherCode) : null;

  const renderCompactCard = (data: WeatherData, index: number) => (
    <div key={index} className="flex-1 bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-[20px] px-3 py-3" data-testid={`card-weather-${data.location}`}>
      <div className="mb-2">
        <div className="flex justify-between items-center">
          <span className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{data.location}</span>
          <div className="flex items-center gap-1">
            <FiClock size={11} className="text-[#8E8E93]" />
            <span className="text-[11px] font-semibold text-[#8E8E93]">{getLocalTime(data.timezone, currentTime)}</span>
          </div>
        </div>
        <span className="text-xs text-[#8E8E93] dark:text-[#98989D]">{data.country}</span>
      </div>
      <div className="flex items-center gap-1">
        <WeatherIcon icon={data.icon} size={28} />
        <span className="text-[24px] leading-none font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{data.temp}°</span>
      </div>
      <span className="text-xs text-[#6E6E73] dark:text-[#AEAEB2] block mt-1 mb-2">{data.condition}</span>
      <div className="flex gap-2.5">
        <div className="flex items-center gap-0.5">
          <FiDroplet size={11} className="text-[#8E8E93]" />
          <span className="text-xs text-[#6E6E73] dark:text-[#AEAEB2]">{data.humidity}%</span>
        </div>
        <div className="flex items-center gap-0.5">
          <FiWind size={11} className="text-[#8E8E93]" />
          <span className="text-xs text-[#6E6E73] dark:text-[#AEAEB2]">{data.windSpeed}km/h</span>
        </div>
      </div>
    </div>
  );

  const renderDalatCard = (data: WeatherData) => {
    const bgImage = WEATHER_BACKGROUNDS[data.icon] || dalatWeatherBackground;
    return (
      <a
        href={DALAT_MSN_WEATHER_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="block rounded-[26px] p-5 text-white relative overflow-hidden cursor-pointer transition-transform active:scale-[0.99] min-h-[184px]"
        data-testid="card-dalat-main"
        aria-label="MSN에서 달랏 상세 날씨 열기"
      >
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgImage})` }} />
        <div className="absolute inset-0 bg-gradient-to-br from-black/55 via-black/24 to-black/55" />
        <div className="relative z-10 flex h-full min-h-[144px] flex-col justify-between">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[22px] leading-tight font-semibold">{data.location}</span>
                <div className="flex items-center gap-1 rounded-full bg-white/16 px-2 py-1 backdrop-blur">
                  <FiClock size={11} className="text-white/90" />
                  <span className="text-xs font-semibold text-white/90">{getLocalTime(data.timezone, currentTime)}</span>
                </div>
              </div>
              <span className="text-sm text-white/80">{data.country}</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-white/80">습도</span>
              <p className="text-[22px] leading-tight font-semibold">{data.humidity}%</p>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <WeatherIcon icon={data.icon} size={38} color="#FFFFFF" />
              <span className="text-[48px] leading-none font-semibold">{data.temp}°</span>
              {data.apparentTemp != null && (
                <span className="text-sm text-white/80 mt-4">체감 <span className="text-white font-medium">{data.apparentTemp}°</span></span>
              )}
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-white/90">{data.condition}</span>
              <div className="flex items-center gap-1 rounded-full bg-white/16 px-2.5 py-1 backdrop-blur">
                <FiWind size={12} className="text-white/80" />
                <span className="text-xs text-white/90">{data.windSpeed} km/h</span>
              </div>
            </div>
            <span className="mt-2 block text-xs text-white/70">업데이트: {data.lastUpdated}</span>
          </div>
        </div>
      </a>
    );
  };

  // ── 24시간 기온 추이 ──────────────────────────────────────────────────
  const renderOverviewSection = () => {
    if (!dalatHourly || dalatHourly.length < 2) return null;
    const temps = dalatHourly.map(h => h.temp);
    const minT = Math.min(...temps) - 1;
    const maxT = Math.max(...temps) + 1;
    const range = maxT - minT || 1;

    const W = overviewWidth, H = 120;
    const padL = 28, padR = 8, padT = 10, padB = 16;
    const cW = W - padL - padR;
    const cH = H - padT - padB;
    const n = temps.length;

    const getX = (i: number) => padL + (i / (n - 1)) * cW;
    const getY = (t: number) => padT + (1 - (t - minT) / range) * cH;

    const linePts = temps.map((t, i) => `${getX(i).toFixed(1)},${getY(t).toFixed(1)}`).join(' ');
    const areaPts = `${getX(0).toFixed(1)},${(padT + cH).toFixed(1)} ${linePts} ${getX(n - 1).toFixed(1)},${(padT + cH).toFixed(1)}`;

    const labelIndices = dalatHourly.map((h, i) => ({ h, i })).filter(({ h }) => {
      const hrStr = h.time.split('T')[1]?.slice(0, 5);
      return ['00:00', '06:00', '12:00', '18:00'].includes(hrStr ?? '');
    });

    // Y축 5도 간격 눈금
    const yStep = 5;
    const yTickStart = Math.ceil(minT / yStep) * yStep;
    const yTicks: number[] = [];
    for (let t = yTickStart; t <= maxT; t += yStep) yTicks.push(t);

    return (
      <div className={`${sectionCardClass} p-4 mb-4`} data-testid="card-overview">
        <span className={`${sectionTitleClass} mb-3`}>
          <Sun className="w-4 h-4" style={{ color: primaryColor }} />
          24시간 기온 추이
        </span>

        <div ref={overviewRef} className="mt-3 w-full overflow-hidden">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 120 }}>
            {/* Y축 5도 간격 눈금선 + 레이블 */}
            {yTicks.map(t => {
              const y = getY(t);
              return (
                <g key={t}>
                  <line x1={padL} y1={y} x2={padL + cW} y2={y} stroke="#E5E5EA" strokeWidth="0.5" strokeDasharray="3,3" />
                  <text x={padL - 3} y={y + 4} textAnchor="end" fontSize="10" fill="#8E8E93">{t}°</text>
                </g>
              );
            })}
            <polygon points={areaPts} fill={`${primaryColor}20`} />
            <polyline points={linePts} fill="none" stroke={primaryColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={getX(0)} cy={getY(temps[0])} r="3.5" fill={primaryColor} />
            {/* X축 시간 레이블 */}
            {labelIndices.map(({ h, i }) => {
              const hrStr = h.time.split('T')[1]?.slice(0, 5) ?? '';
              return <text key={i} x={getX(i)} y={H - 2} textAnchor="middle" fontSize="10" fill="#8E8E93">{hrStr}</text>;
            })}
          </svg>
        </div>

      </div>
    );
  };

  // ── 복장 가이드 ──────────────────────────────────────────────────────
  const renderTimeBasedOutfit = () => {
    if (!timeBasedOutfit) return null;
    return (
      <div className={`${sectionCardClass} p-4 mb-4`} data-testid="card-time-outfit">
        <span className={`${sectionTitleClass} mb-3`}>
          <Shirt className="w-4 h-4" style={{ color: primaryColor }} />
          오늘 시간대별 복장 가이드
        </span>
        {weatherTips && (
          <div className="flex items-start gap-2 mb-3 p-3 rounded-[18px]" style={{ backgroundColor: `${primaryColor}12` }}>
            <Lightbulb size={18} style={{ color: primaryColor }} className="mt-0.5 flex-shrink-0" />
            <span className="text-[14px] leading-relaxed font-medium" style={{ color: primaryColor }}>{weatherTips.advice}</span>
          </div>
        )}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "오전", Icon: Sunrise, color: "#F59E0B", data: timeBasedOutfit.morning },
            { label: "오후", Icon: Sun, color: "#FF6B00", data: timeBasedOutfit.afternoon },
            { label: "저녁", Icon: Sunset, color: "#6366F1", data: timeBasedOutfit.evening },
          ].map(({ label, Icon, color, data }) => (
            <div key={label} className="bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-[18px] p-3 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Icon size={14} style={{ color }} />
                <span className="text-xs font-medium text-[#6E6E73] dark:text-[#AEAEB2]">{label}</span>
              </div>
              <div className="flex items-center justify-center mb-1">
                <WeatherIcon icon={data.icon} size={20} />
                <span className="text-[21px] leading-none font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] ml-1">{data.temp}°</span>
              </div>
              <span className="text-xs text-[#6E6E73] dark:text-[#AEAEB2] leading-tight block">{data.outfit}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── 날씨추세 (10일) ──────────────────────────────────────────────────
  const renderForecastSection = () => (
    <div className={`${sectionCardClass} p-4 mb-4`} data-testid="card-forecast">
      <span className={`${sectionTitleClass} mb-3`}>
        <CalendarDays className="w-4 h-4" style={{ color: primaryColor }} />
        달랏 주간예보 (7일)
      </span>
      <div className="flex flex-col mt-1">
        {dalatForecast.slice(0, 7).map((day: ForecastDay, index: number) => (
          <div
            key={day.date}
            className={`flex items-center py-2.5 ${index < Math.min(dalatForecast.length, 7) - 1 ? 'border-b border-[#E5E5EA] dark:border-[#2C2C2E]' : ''}`}
          >
            {/* 날짜: 좁게 */}
            <span
              className={`w-[60px] flex-shrink-0 text-xs font-semibold leading-tight ${index === 0 ? 'font-bold' : 'text-[#1D1D1F] dark:text-[#F5F5F7]'}`}
              style={index === 0 ? { color: primaryColor } : {}}
            >
              {day.dayName}
            </span>
            {/* 아이콘 + 날씨 상태 (1줄 유지) */}
            <div className="flex items-center gap-1 flex-1 min-w-0">
              <span className="flex-shrink-0"><WeatherIcon icon={day.icon} size={20} /></span>
              <span className="text-xs text-[#6E6E73] dark:text-[#AEAEB2] whitespace-nowrap overflow-hidden text-ellipsis">{day.condition}</span>
            </div>
            {/* 강수확률 */}
            {(day.precipProbability ?? 0) > 0 && (
              <span className="text-xs text-[#3B82F6] font-medium flex-shrink-0 w-7 text-right mr-1.5">{day.precipProbability}%</span>
            )}
            {/* 온도 바 */}
            <div className="flex items-center gap-1 flex-shrink-0 ml-auto">
              <span className="text-xs text-[#8E8E93] w-7 text-right">{day.tempMin}°</span>
              <div className="w-12 h-1.5 rounded-full bg-[#E5E5EA] dark:bg-[#2C2C2E] overflow-hidden">
                <div className="h-full rounded-full" style={{
                  backgroundColor: primaryColor,
                  marginLeft: `${Math.max(0, ((day.tempMin - 20) / 20) * 100)}%`,
                  width: `${Math.max(20, ((day.tempMax - day.tempMin) / 20) * 100)}%`,
                }} />
              </div>
              <span className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] w-7 text-right">{day.tempMax}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111214] pb-20">
      <PageHeader title="실시간 날씨" subtitle="실시간 한국, 달랏 날씨" icon={Cloud} />
      <div className="px-4 py-5 max-w-lg lg:max-w-3xl mx-auto">
        {loading && weather.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-3 rounded-full animate-spin mb-3"
              style={{ borderColor: '#E6E6E6', borderTopColor: primaryColor }} />
            <span className="text-sm text-[#6E6E73] dark:text-[#AEAEB2]">날씨 정보 로드 중...</span>
          </div>
        ) : error ? (
          <div className={`${sectionCardClass} text-center py-10 px-5 text-[#E53935]`}>
            <p className="text-sm">{error}</p>
            <button onClick={refetch} className="mt-4 px-4 py-2 rounded-full text-white border-0 text-sm font-semibold" style={{ backgroundColor: primaryColor }}>
              다시 시도
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <p className="text-[13px] font-semibold text-[#8E8E93] dark:text-[#98989D]">DALAT WEATHER</p>
              <h2 className="mt-1 text-[28px] leading-tight font-semibold tracking-normal text-[#1D1D1F] dark:text-[#F5F5F7]">오늘의 달랏 날씨</h2>
            </div>

            {/* 서울/부산/달랏 카드 */}
            <div className={`${sectionCardClass} p-4 mb-4`} data-testid="card-realtime-weather">
              <div className="flex justify-between items-center mb-4">
                <span className={sectionTitleClass}>
                  <Cloud className="w-4 h-4" style={{ color: primaryColor }} />
                  실시간 날씨 정보
                </span>
                <button
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-opacity border-0 active:scale-95"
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
              <div className="flex gap-2 mb-3">
                {weather.slice(0, 2).map((data, index) => renderCompactCard(data, index))}
              </div>
              {dalatData && renderDalatCard(dalatData)}
            </div>

            {/* 24시간 기온 추이 */}
            {renderOverviewSection()}

            {/* 복장 가이드 */}
            {renderTimeBasedOutfit()}

            {/* 날씨추세 */}
            {dalatForecast.length > 0 && renderForecastSection()}

            {/* 기상지도 */}
            <div className={`mt-4 ${sectionCardClass} overflow-hidden`} data-testid="section-windy">
              <div className="px-4 py-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E]">
                <span className={sectionTitleClass}>
                  <Map className="w-4 h-4" style={{ color: primaryColor }} />
                  달랏 실시간 기상지도
                </span>
              </div>
              <a href={DALAT_WINDY_URL}
                target="_blank" rel="noopener noreferrer"
                className="block relative w-full cursor-pointer" style={{ aspectRatio: '16/9' }}
                data-testid="link-windy-weather">
                <iframe
                  src={DALAT_WINDY_EMBED_URL}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  title="달랏 실시간 기상지도" loading="lazy"
                />
                <div className="absolute inset-0 z-10" />
              </a>
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <p className="text-xs text-[#6E6E73] dark:text-[#AEAEB2]">클릭하면 Windy.com에서 상세 기상정보를 확인할 수 있습니다</p>
                <ExternalLink className="w-4 h-4 flex-shrink-0 text-[#8E8E93]" />
              </div>
            </div>

            {/* CCTV */}
            <div className={`mt-4 ${sectionCardClass} overflow-hidden`} data-testid="section-cctv">
              <div className="px-4 py-3 border-b border-[#E5E5EA] dark:border-[#2C2C2E]">
                <span className={sectionTitleClass}>
                  <Video className="w-4 h-4" style={{ color: primaryColor }} />
                  달랏시내 공공 CCTV
                </span>
              </div>
              <div className="relative w-full bg-[#1A1F2E]" style={{ aspectRatio: '16/9' }}>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(93,189,189,0.35),transparent_32%),linear-gradient(135deg,#1A1F2E,#26384A)]" />
                <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
                  <Video className="w-9 h-9 mb-3 text-white/90" />
                  <p className="text-sm font-semibold text-white">달랏 공개 CCTV 확인</p>
                  <p className="text-xs text-white/65 mt-1 leading-relaxed">
                    임베드 가능한 달랏 공공 CCTV 스트림은 확인되지 않아, 달랏 좌표 기준 공개 웹캠 지도로 연결합니다.
                  </p>
                  <a
                    href={DALAT_WEBCAMS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-white active:scale-[0.99] transition-transform"
                    style={{ backgroundColor: primaryColor }}
                    data-testid="link-dalat-webcams"
                  >
                    달랏 웹캠 지도 열기
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
              <div className="px-4 py-3">
                <p className="text-xs text-[#6E6E73] dark:text-[#AEAEB2]">확인된 공공 CCTV가 생기면 이 영역에 바로 임베드할 수 있습니다</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
