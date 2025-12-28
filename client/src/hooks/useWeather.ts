// SmartGuide DaNang v2.0 - 날씨 데이터 훅
// Open-Meteo API 사용 (최적화 버전)

import { useState, useEffect, useCallback } from 'react';
import {
  WeatherData,
  ForecastDay,
  LOCATIONS,
  OPEN_METEO_API,
  getWeatherCondition,
  getDayName,
  LocationConfig,
  TimeBasedOutfit,
  getTimeBasedOutfit,
} from '@/lib/weather-data';

interface UseWeatherReturn {
  weather: WeatherData[];
  danangForecast: ForecastDay[];
  loading: boolean;
  error: string | null;
  currentTime: Date;
  danangWeatherCode: number;
  timeBasedOutfit: TimeBasedOutfit | null;
  refetch: () => Promise<void>;
}

export function useWeather(): UseWeatherReturn {
  const [weather, setWeather] = useState<WeatherData[]>([]);
  const [danangForecast, setDanangForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [danangWeatherCode, setDanangWeatherCode] = useState<number>(0);
  const [timeBasedOutfit, setTimeBasedOutfit] = useState<TimeBasedOutfit | null>(null);

  // 1초마다 현재 시간 업데이트
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchWeatherData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // 위치 목록 (서울, 부산, 다낭)
      const locations: LocationConfig[] = LOCATIONS;

      // 모든 API 호출을 병렬로 실행 (Promise.all)
      const weatherPromises = locations.map(loc => {
        // 다낭은 예보 데이터도 함께 요청
        if (loc.name === "다낭") {
          return fetch(
            `${OPEN_METEO_API}?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&hourly=temperature_2m,weather_code&timezone=auto&forecast_days=7`
          ).then(res => res.ok ? res.json() : Promise.reject(new Error(`날씨 데이터 조회 실패: ${loc.name}`)));
        }
        return fetch(
          `${OPEN_METEO_API}?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
        ).then(res => res.ok ? res.json() : Promise.reject(new Error(`날씨 데이터 조회 실패: ${loc.name}`)));
      });

      const results = await Promise.all(weatherPromises);

      // 결과 처리
      const weatherData: WeatherData[] = [];
      let forecastDays: ForecastDay[] = [];

      results.forEach((data, index) => {
        const loc = locations[index];
        const current = data.current;
        const { condition, icon } = getWeatherCondition(current.weather_code);

        // 다낭 날씨 코드 저장 및 예보 처리
        if (loc.name === "다낭") {
          setDanangWeatherCode(current.weather_code);

          // 7일 예보 생성
          const daily = data.daily;
          const hourly = data.hourly;

          forecastDays = daily.time.map((date: string, idx: number) => {
            const { condition: dayCondition, icon: dayIcon } = getWeatherCondition(daily.weather_code[idx]);
            return {
              date,
              dayName: getDayName(date, idx),
              tempMax: Math.round(daily.temperature_2m_max[idx]),
              tempMin: Math.round(daily.temperature_2m_min[idx]),
              icon: dayIcon,
              condition: dayCondition,
            };
          });

          // 시간대별 복장 추천 생성
          if (hourly && hourly.time && hourly.temperature_2m && hourly.time.length > 0) {
            const firstHourlyTime = hourly.time[0];
            const todayStr = firstHourlyTime.split('T')[0];
            
            const findHourIndex = (hour: number): number => {
              const targetTime = `${todayStr}T${hour.toString().padStart(2, '0')}:00`;
              return hourly.time.findIndex((t: string) => t === targetTime);
            };
            
            const morningIdx = findHourIndex(9);
            const afternoonIdx = findHourIndex(14);
            const eveningIdx = findHourIndex(19);
            
            if (morningIdx >= 0 && afternoonIdx >= 0 && eveningIdx >= 0) {
              const outfit = getTimeBasedOutfit(
                hourly.temperature_2m[morningIdx],
                hourly.weather_code[morningIdx],
                hourly.temperature_2m[afternoonIdx],
                hourly.weather_code[afternoonIdx],
                hourly.temperature_2m[eveningIdx],
                hourly.weather_code[eveningIdx]
              );
              setTimeBasedOutfit(outfit);
            } else if (forecastDays[0]) {
              const todayForecast = forecastDays[0];
              const fallbackOutfit = getTimeBasedOutfit(
                todayForecast.tempMin + 2,
                daily.weather_code[0],
                todayForecast.tempMax,
                daily.weather_code[0],
                (todayForecast.tempMax + todayForecast.tempMin) / 2,
                daily.weather_code[0]
              );
              setTimeBasedOutfit(fallbackOutfit);
            }
          }
        }

        weatherData.push({
          location: loc.name,
          country: loc.country,
          temp: Math.round(current.temperature_2m),
          condition,
          humidity: current.relative_humidity_2m,
          icon,
          windSpeed: Math.round(current.wind_speed_10m),
          lastUpdated: "방금 전",
          timezone: data.timezone || loc.timezone,
        });
      });

      setDanangForecast(forecastDays);
      setWeather(weatherData);
    } catch (err) {
      console.error("날씨 데이터 조회 실패:", err);
      setError(err instanceof Error ? err.message : "날씨 데이터 조회에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }, []);

  // 컴포넌트 마운트 시 날씨 데이터 로드
  useEffect(() => {
    fetchWeatherData();
  }, [fetchWeatherData]);

  return {
    weather,
    danangForecast,
    loading,
    error,
    currentTime,
    danangWeatherCode,
    timeBasedOutfit,
    refetch: fetchWeatherData,
  };
}
