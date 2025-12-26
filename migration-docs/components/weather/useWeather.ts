// SmartGuide DaNang v2.0 - 날씨 데이터 훅
// React + Vite 웹앱용 (Open-Meteo API 사용)

import { useState, useEffect, useCallback } from 'react';
import {
  WeatherData,
  ForecastDay,
  LOCATIONS,
  OPEN_METEO_API,
  getWeatherCondition,
  getDayName,
} from './weather-data';

interface UseWeatherReturn {
  weather: WeatherData[];
  danangForecast: ForecastDay[];
  loading: boolean;
  error: string | null;
  currentTime: Date;
  refetch: () => Promise<void>;
}

export function useWeather(): UseWeatherReturn {
  const [weather, setWeather] = useState<WeatherData[]>([]);
  const [danangForecast, setDanangForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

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

      const weatherData: WeatherData[] = [];

      // 각 도시의 현재 날씨 조회
      for (const loc of LOCATIONS) {
        const response = await fetch(
          `${OPEN_METEO_API}?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
        );
        
        if (!response.ok) {
          throw new Error(`날씨 데이터 조회 실패: ${loc.name}`);
        }
        
        const data = await response.json();
        const current = data.current;
        const { condition, icon } = getWeatherCondition(current.weather_code);

        weatherData.push({
          location: loc.name,
          country: loc.country,
          temp: Math.round(current.temperature_2m),
          condition,
          humidity: current.relative_humidity_2m,
          icon,
          windSpeed: Math.round(current.wind_speed_10m),
          lastUpdated: "방금 전",
          timezone: loc.timezone,
        });
      }

      // 다낭 7일 예보 조회
      const danangLoc = LOCATIONS.find(l => l.name === "다낭")!;
      const forecastResponse = await fetch(
        `${OPEN_METEO_API}?latitude=${danangLoc.lat}&longitude=${danangLoc.lon}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=7`
      );
      
      if (!forecastResponse.ok) {
        throw new Error("다낭 예보 데이터 조회 실패");
      }
      
      const forecastData = await forecastResponse.json();
      const daily = forecastData.daily;

      const forecastDays: ForecastDay[] = daily.time.map((date: string, index: number) => {
        const { condition, icon } = getWeatherCondition(daily.weather_code[index]);
        return {
          date,
          dayName: getDayName(date, index),
          tempMax: Math.round(daily.temperature_2m_max[index]),
          tempMin: Math.round(daily.temperature_2m_min[index]),
          icon,
          condition,
        };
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

  // 초기 로드
  useEffect(() => {
    fetchWeatherData();
  }, [fetchWeatherData]);

  return {
    weather,
    danangForecast,
    loading,
    error,
    currentTime,
    refetch: fetchWeatherData,
  };
}
