// SmartGuide Dalat v2.0 - 날씨 데이터 타입 및 유틸리티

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
  windDirection?: number;
  timezone: string;
  apparentTemp?: number;
  pressure?: number;
  visibility?: number;
  dewPoint?: number;
}

export interface ForecastDay {
  date: string;
  dayName: string;
  tempMax: number;
  tempMin: number;
  icon: WeatherIconName;
  condition: string;
  precipProbability?: number;
  sunrise?: string;
  sunset?: string;
}

export interface HourlyForecastItem {
  time: string;
  hour: string;
  temp: number;
  weatherCode: number;
  icon: WeatherIconName;
  condition: string;
  precipProbability: number;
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
  { name: "부산", country: "대한민국", lat: 35.1796, lon: 129.0756, timezone: "Asia/Seoul" },
  { name: "달랏", country: "베트남", lat: 11.9404, lon: 108.4583, timezone: "Asia/Ho_Chi_Minh" },
];

// 날씨별 복장 및 준비물 추천
export interface WeatherTip {
  outfit: string[];
  items: string[];
  advice: string;
}

// 시간대별 복장 추천
export interface TimeBasedOutfit {
  morning: { temp: number; outfit: string; icon: WeatherIconName };
  afternoon: { temp: number; outfit: string; icon: WeatherIconName };
  evening: { temp: number; outfit: string; icon: WeatherIconName };
}

// 7일 여행 짐 체크리스트
export interface PackingChecklist {
  rainyDays: number;
  hotDays: number;
  coolDays: number;
  avgTemp: number;
  maxTemp: number;
  minTemp: number;
  essentials: string[];
  summary: string;
}

// 7일 예보 분석하여 짐 체크리스트 생성
export const analyzeWeeklyForecast = (forecast: ForecastDay[]): PackingChecklist => {
  let rainyDays = 0;
  let hotDays = 0;
  let coolDays = 0;
  let totalTemp = 0;
  let maxTemp = -100;
  let minTemp = 100;
  
  forecast.forEach(day => {
    const avgDayTemp = (day.tempMax + day.tempMin) / 2;
    totalTemp += avgDayTemp;
    
    if (day.tempMax > maxTemp) maxTemp = day.tempMax;
    if (day.tempMin < minTemp) minTemp = day.tempMin;
    
    if (day.icon === "rainy-outline" || day.icon === "thunderstorm-outline") {
      rainyDays++;
    }
    if (day.tempMax >= 30) hotDays++;
    if (day.tempMin <= 22) coolDays++;
  });
  
  const avgTemp = Math.round(totalTemp / forecast.length);
  const essentials: string[] = [];
  
  if (rainyDays > 0) essentials.push(`우산 (비 ${rainyDays}일)`);
  if (hotDays >= 3) {
    essentials.push("선크림 SPF50+ (2개)");
    essentials.push("선글라스");
    essentials.push("모자");
  } else if (hotDays > 0) {
    essentials.push("선크림");
  }
  if (coolDays > 0) essentials.push("얇은 겉옷");
  if (maxTemp >= 28) essentials.push("휴대용 선풍기");
  if (minTemp <= 20) essentials.push("가디건/재킷");
  essentials.push("물병");
  essentials.push("손수건/물티슈");
  
  let summary = "";
  if (rainyDays === 0 && hotDays >= 5) {
    summary = "맑고 더운 날씨가 계속돼요. 자외선 차단 필수!";
  } else if (rainyDays >= 3) {
    summary = "비 오는 날이 많아요. 방수용품 챙기세요!";
  } else if (rainyDays > 0 && hotDays > 0) {
    summary = "덥지만 비도 와요. 가벼운 옷 + 우산 준비!";
  } else if (coolDays >= 3) {
    summary = "선선한 날이 많아요. 겉옷 꼭 챙기세요!";
  } else {
    summary = "다양한 날씨예요. 여벌 옷 준비하세요!";
  }
  
  return { rainyDays, hotDays, coolDays, avgTemp, maxTemp, minTemp, essentials, summary };
};

// 시간대별 온도로 복장 추천 생성
export const getTimeBasedOutfit = (
  morningTemp: number,
  morningCode: number,
  afternoonTemp: number,
  afternoonCode: number,
  eveningTemp: number,
  eveningCode: number
): TimeBasedOutfit => {
  const getOutfitText = (temp: number): string => {
    if (temp >= 28) return "반팔 + 얇은 바지";
    if (temp >= 24) return "반팔 + 얇은 겉옷";
    if (temp >= 20) return "얇은 긴팔 + 긴바지";
    if (temp >= 16) return "긴팔 + 가디건/재킷";
    return "긴팔 + 따뜻한 겉옷";
  };
  
  return {
    morning: { temp: Math.round(morningTemp), outfit: getOutfitText(morningTemp), icon: getWeatherCondition(morningCode).icon },
    afternoon: { temp: Math.round(afternoonTemp), outfit: getOutfitText(afternoonTemp), icon: getWeatherCondition(afternoonCode).icon },
    evening: { temp: Math.round(eveningTemp), outfit: getOutfitText(eveningTemp), icon: getWeatherCondition(eveningCode).icon }
  };
};

export const getWeatherTips = (temp: number, weatherCode: number): WeatherTip => {
  if (temp >= 28) {
    if (weatherCode >= 61 && weatherCode <= 82) {
      return { outfit: ["반팔", "얇은 바지", "편한 신발"], items: ["우산/우비", "방수가방", "얇은 겉옷"], advice: "달랏은 소나기가 잦고 밤에는 식을 수 있어요. 우산과 얇은 겉옷을 같이 챙기세요." };
    }
    return { outfit: ["반팔", "얇은 바지", "운동화", "모자"], items: ["선크림", "선글라스", "물", "얇은 겉옷"], advice: "낮에는 햇살이 강하지만 고원 도시라 저녁에는 선선합니다. 겉옷 하나를 챙기세요." };
  }
  if (temp >= 23) {
    if (weatherCode >= 61 && weatherCode <= 82) {
      return { outfit: ["반팔/얇은 긴팔", "긴바지", "운동화"], items: ["우산", "방수 가방커버", "얇은 재킷"], advice: "달랏 비는 기온을 빠르게 낮춥니다. 우산과 얇은 재킷을 준비하세요." };
    }
    return { outfit: ["반팔/얇은 긴팔", "긴바지", "운동화"], items: ["선크림", "얇은 겉옷", "물"], advice: "달랏 여행하기 좋은 기온입니다. 아침저녁 산책에는 얇은 겉옷이 편해요." };
  }
  if (temp >= 18) {
    if (weatherCode >= 61 && weatherCode <= 82) {
      return { outfit: ["긴팔", "긴바지", "방수 재킷"], items: ["우산", "방수 신발", "여분의 양말"], advice: "비가 오면 체감온도가 낮습니다. 방수 재킷과 긴바지를 추천합니다." };
    }
    return { outfit: ["긴팔", "가디건/얇은 재킷", "긴바지"], items: ["얇은 겉옷", "스카프"], advice: "달랏다운 선선한 날씨예요. 호수 주변이나 고지대 카페는 더 쌀쌀할 수 있습니다." };
  }
  if (weatherCode >= 71 && weatherCode <= 86) {
    return { outfit: ["두꺼운 긴팔", "패딩/코트", "긴바지"], items: ["목도리", "장갑", "핫팩"], advice: "눈이 올 수 있어요. 따뜻하게 입으세요!" };
  }
  if (weatherCode >= 61 && weatherCode <= 82) {
    return { outfit: ["긴팔", "방수 재킷/코트", "긴바지"], items: ["우산", "방수 신발", "핫팩"], advice: "달랏의 비 오는 날은 꽤 쌀쌀합니다. 따뜻한 방수 겉옷을 챙기세요." };
  }
  return { outfit: ["긴팔", "재킷/가디건", "긴바지"], items: ["따뜻한 겉옷", "핫팩"], advice: "달랏 아침저녁은 쌀쌀합니다. 겹쳐 입기 좋은 옷차림이 좋아요." };
};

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

// 풍향 변환 (도 → 한국어)
export const getWindDirection = (degrees: number): string => {
  const dirs = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
  return dirs[Math.round(degrees / 45) % 8];
};

// 시간 포맷 (24h index → "오전 9시" 형태)
export const formatHour = (timeStr: string): string => {
  const hour = parseInt(timeStr.split('T')[1]?.split(':')[0] ?? '0', 10);
  if (hour === 0) return '자정';
  if (hour === 12) return '정오';
  if (hour < 12) return `오전 ${hour}시`;
  return `오후 ${hour - 12}시`;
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
