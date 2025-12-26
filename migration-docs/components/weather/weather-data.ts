// SmartGuide DaNang v2.0 - 날씨 데이터 타입 및 유틸리티
// React + Vite 웹앱용

export type WeatherIconName = 
  | "sunny-outline" 
  | "partly-sunny-outline" 
  | "cloudy-outline" 
  | "cloud-outline" 
  | "rainy-outline" 
  | "thunderstorm-outline" 
  | "snow-outline";

export interface WeatherData {
  location: string;
  country: string;
  temp: number;
  condition: string;
  humidity: number;
  icon: WeatherIconName;
  lastUpdated: string;
  windSpeed?: number;
  timezone: string;
}

export interface ForecastDay {
  date: string;
  dayName: string;
  tempMax: number;
  tempMin: number;
  icon: WeatherIconName;
  condition: string;
}

export interface LocationConfig {
  name: string;
  country: string;
  lat: number;
  lon: number;
  timezone: string;
}

// 도시 위치 설정
export const LOCATIONS: LocationConfig[] = [
  { name: "서울", country: "대한민국", lat: 37.5665, lon: 126.978, timezone: "Asia/Seoul" },
  { name: "부산", country: "대한민국", lat: 35.1795, lon: 129.0756, timezone: "Asia/Seoul" },
  { name: "다낭", country: "베트남", lat: 16.0544, lon: 108.2022, timezone: "Asia/Ho_Chi_Minh" },
];

// 날씨 코드 → 상태/아이콘 변환
export const getWeatherCondition = (code: number): { condition: string; icon: WeatherIconName } => {
  if (code === 0 || code === 1) return { condition: "맑음", icon: "sunny-outline" };
  if (code === 2 || code === 3) return { condition: "구름 많음", icon: "partly-sunny-outline" };
  if (code === 45 || code === 48) return { condition: "안개", icon: "cloud-outline" };
  if (code === 51 || code === 53 || code === 55) return { condition: "이슬비", icon: "rainy-outline" };
  if (code === 61 || code === 63 || code === 65) return { condition: "비", icon: "rainy-outline" };
  if (code === 71 || code === 73 || code === 75) return { condition: "눈", icon: "snow-outline" };
  if (code === 80 || code === 81 || code === 82) return { condition: "소나기", icon: "rainy-outline" };
  if (code === 85 || code === 86) return { condition: "눈소나기", icon: "snow-outline" };
  if (code === 95 || code === 96 || code === 99) return { condition: "뇌우", icon: "thunderstorm-outline" };
  return { condition: "알 수 없음", icon: "cloudy-outline" };
};

// 날짜 → 요일 이름 변환
export const getDayName = (dateStr: string, index: number): string => {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const dayName = days[date.getDay()];
  
  if (index === 0) return `${month}/${day} 오늘`;
  if (index === 1) return `${month}/${day} 내일`;
  return `${month}/${day} ${dayName}`;
};

// 아이콘별 색상
export const WEATHER_ICON_COLORS: Record<WeatherIconName, string> = {
  "sunny-outline": "#FFB800",
  "partly-sunny-outline": "#FFA500",
  "cloudy-outline": "#9CA3AF",
  "cloud-outline": "#B8C5D1",
  "rainy-outline": "#3B82F6",
  "snow-outline": "#74C0FC",
  "thunderstorm-outline": "#F59E0B",
};

// 로컬 시간 가져오기
export const getLocalTime = (timezone: string, currentTime: Date = new Date()): string => {
  try {
    return currentTime.toLocaleTimeString("ko-KR", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return "--:--";
  }
};

// Open-Meteo API 엔드포인트
export const OPEN_METEO_API = "https://api.open-meteo.com/v1/forecast";
