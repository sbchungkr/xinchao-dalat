// SmartGuide DaNang v2.0 - 날씨 페이지 컴포넌트
// React + Vite 웹앱용

import React from 'react';
import { useWeather } from './useWeather';
import { WeatherData, ForecastDay, WEATHER_ICON_COLORS, getLocalTime } from './weather-data';
import './WeatherPage.css';

// SVG 아이콘 컴포넌트 (lucide-react 또는 react-icons로 교체 가능)
const Icons = {
  RefreshCw: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 4v6h-6" /><path d="M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  ),
  Clock: ({ size = 12 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Droplet: ({ size = 11 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </svg>
  ),
  Wind: ({ size = 12 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2" />
    </svg>
  ),
};

// 날씨 아이콘 컴포넌트
interface WeatherIconProps {
  icon: string;
  size?: number;
  color?: string;
}

const WeatherIcon: React.FC<WeatherIconProps> = ({ icon, size = 32, color }) => {
  const iconColor = color || WEATHER_ICON_COLORS[icon as keyof typeof WEATHER_ICON_COLORS] || '#5DBDBD';
  
  const iconPaths: Record<string, JSX.Element> = {
    "sunny-outline": (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2">
        <circle cx="12" cy="12" r="5" />
        <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
        <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
      </svg>
    ),
    "partly-sunny-outline": (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2">
        <path d="M12 2v2M4.93 4.93l1.41 1.41M2 12h2M4.93 19.07l1.41-1.41" />
        <circle cx="12" cy="10" r="4" />
        <path d="M18 14a4 4 0 0 0-7.46-2" />
        <path d="M9 17a4 4 0 0 0 8 0H9z" />
      </svg>
    ),
    "cloudy-outline": (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
    "cloud-outline": (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
    "rainy-outline": (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2">
        <path d="M16 13v8M8 13v8M12 15v8" />
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
    "snow-outline": (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
        <line x1="8" y1="16" x2="8.01" y2="16" /><line x1="12" y1="18" x2="12.01" y2="18" />
        <line x1="16" y1="16" x2="16.01" y2="16" /><line x1="10" y1="20" x2="10.01" y2="20" />
        <line x1="14" y1="20" x2="14.01" y2="20" />
      </svg>
    ),
    "thunderstorm-outline": (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={iconColor} strokeWidth="2">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
        <polyline points="13 11 11 15 14 15 12 19" />
      </svg>
    ),
  };

  return iconPaths[icon] || iconPaths["cloudy-outline"];
};

interface WeatherPageProps {
  primaryColor?: string;
}

const WeatherPage: React.FC<WeatherPageProps> = ({ primaryColor = '#5DBDBD' }) => {
  const { weather, danangForecast, loading, error, currentTime, refetch } = useWeather();

  // 컴팩트 카드 (서울, 부산)
  const renderCompactCard = (data: WeatherData, index: number) => (
    <div key={index} className="compact-card">
      <div className="compact-header">
        <div className="compact-header-top">
          <span className="compact-location">{data.location}</span>
          <div className="compact-time-container">
            <span style={{ color: primaryColor }}><Icons.Clock size={10} /></span>
            <span className="compact-time" style={{ color: primaryColor }}>
              {getLocalTime(data.timezone, currentTime)}
            </span>
          </div>
        </div>
        <span className="compact-country">{data.country}</span>
      </div>
      <div className="compact-body">
        <WeatherIcon icon={data.icon} size={32} />
        <span className="compact-temp">{data.temp}°C</span>
      </div>
      <span className="compact-condition">{data.condition}</span>
      <div className="compact-details">
        <div className="compact-detail-item">
          <Icons.Droplet size={11} />
          <span className="compact-detail-text">{data.humidity}%</span>
        </div>
        <div className="compact-detail-item">
          <Icons.Wind size={11} />
          <span className="compact-detail-text">{data.windSpeed}km/h</span>
        </div>
      </div>
    </div>
  );

  // 다낭 카드 (메인)
  const renderDanangCard = (data: WeatherData) => (
    <div className="danang-card" style={{ backgroundColor: primaryColor }}>
      <div className="danang-card-header">
        <div>
          <div className="danang-header-top">
            <span className="danang-text">{data.location}</span>
            <div className="danang-time-container">
              <span style={{ color: 'rgba(255,255,255,0.9)' }}><Icons.Clock size={12} /></span>
              <span className="danang-time">{getLocalTime(data.timezone, currentTime)}</span>
            </div>
          </div>
          <span className="danang-subtext">{data.country}</span>
        </div>
        <div className="humidity-container">
          <span className="danang-subtext">습도</span>
          <span className="danang-text">{data.humidity}%</span>
        </div>
      </div>
      <div className="danang-card-body">
        <div className="temp-container">
          <WeatherIcon icon={data.icon} size={40} color={WEATHER_ICON_COLORS[data.icon]} />
          <span className="danang-temp">{data.temp}°C</span>
        </div>
        <span className="danang-subtext">{data.condition}</span>
      </div>
      <div className="wind-update-row">
        <div className="wind-container">
          <span style={{ color: 'rgba(255,255,255,0.7)' }}><Icons.Wind size={12} /></span>
          <span className="danang-subtext">바람: {data.windSpeed} km/h</span>
        </div>
        <span className="danang-subtext">업데이트: {data.lastUpdated}</span>
      </div>
    </div>
  );

  // 7일 예보
  const renderForecastSection = () => (
    <div className="forecast-section">
      <span className="forecast-title">다낭 7일 예보</span>
      <div className="forecast-list">
        {danangForecast.map((day, index) => (
          <div
            key={day.date}
            className={`forecast-item ${index < danangForecast.length - 1 ? 'forecast-item-border' : ''}`}
          >
            <span className={`forecast-day ${index === 0 ? 'today' : ''}`}>
              {day.dayName}
            </span>
            <div className="forecast-icon-condition">
              <WeatherIcon icon={day.icon} size={24} />
              <span className="forecast-condition">{day.condition}</span>
            </div>
            <div className="forecast-temps">
              <span className="forecast-temp-min">{day.tempMin}°</span>
              <span className="forecast-temp-max">{day.tempMax}°</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="weather-page">
      <div className="weather-header">
        <span className="weather-header-title">날씨 비교</span>
        <button
          className="refresh-button"
          onClick={refetch}
          disabled={loading}
          style={{ backgroundColor: `${primaryColor}15` }}
        >
          {loading ? (
            <div className="loading-spinner" style={{ width: 20, height: 20, borderTopColor: primaryColor }} />
          ) : (
            <span style={{ color: primaryColor }}><Icons.RefreshCw /></span>
          )}
        </button>
      </div>

      {loading && weather.length === 0 ? (
        <div className="loading-container">
          <div className="loading-spinner" style={{ borderTopColor: primaryColor }} />
          <span className="loading-text">날씨 정보 로드 중...</span>
        </div>
      ) : error ? (
        <div className="error-container">
          <p>{error}</p>
          <button onClick={refetch}>다시 시도</button>
        </div>
      ) : (
        <>
          <div className="compact-cards-row">
            {weather.slice(0, 2).map((data, index) => renderCompactCard(data, index))}
          </div>
          {weather[2] && renderDanangCard(weather[2])}
          {danangForecast.length > 0 && renderForecastSection()}
        </>
      )}
    </div>
  );
};

export default WeatherPage;
export { WeatherPage };
