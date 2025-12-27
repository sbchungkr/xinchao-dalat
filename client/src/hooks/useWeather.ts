// SmartGuide DaNang v2.0 - 날씨 데이터 훅
// Open-Meteo API 사용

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
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);

  // 1초마다 현재 시간 업데이트
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 사용자 위치 가져오기
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        (err) => {
          console.warn("위치 정보를 가져올 수 없습니다:", err.message);
          // 위치 권한 거부 시 서울 기본값 사용
          setUserLocation({ lat: 37.5665, lon: 126.978 });
        },
        { timeout: 10000, enableHighAccuracy: false }
      );
    } else {
      // Geolocation 미지원 시 서울 기본값
      setUserLocation({ lat: 37.5665, lon: 126.978 });
    }
  }, []);

  const fetchWeatherData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const weatherData: WeatherData[] = [];

      // 위치 목록 준비 (현재 위치 업데이트)
      const locations: LocationConfig[] = LOCATIONS.map(loc => {
        if (loc.name === "현재 위치" && userLocation) {
          return { ...loc, lat: userLocation.lat, lon: userLocation.lon };
        }
        return loc;
      });

      // 각 도시의 현재 날씨 조회
      for (const loc of locations) {
        // 현재 위치가 아직 없으면 건너뛰기
        if (loc.name === "현재 위치" && !userLocation) {
          continue;
        }

        const response = await fetch(
          `${OPEN_METEO_API}?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
        );
        
        if (!response.ok) {
          throw new Error(`날씨 데이터 조회 실패: ${loc.name}`);
        }
        
        const data = await response.json();
        const current = data.current;
        const { condition, icon } = getWeatherCondition(current.weather_code);

        // 다낭 날씨 코드 저장 (복장 추천용)
        if (loc.name === "다낭") {
          setDanangWeatherCode(current.weather_code);
        }

        // 현재 위치의 경우 역지오코딩으로 도시명 가져오기 시도
        let locationName = loc.name;
        let countryName = loc.country;

        if (loc.name === "현재 위치") {
          try {
            const geoResponse = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${loc.lat}&lon=${loc.lon}&accept-language=ko`
            );
            if (geoResponse.ok) {
              const geoData = await geoResponse.json();
              const city = geoData.address?.city || geoData.address?.town || geoData.address?.county || "현재 위치";
              locationName = city;
              countryName = geoData.address?.country || "";
            }
          } catch {
            // 역지오코딩 실패 시 기본값 유지
          }
        }

        weatherData.push({
          location: locationName,
          country: countryName,
          temp: Math.round(current.temperature_2m),
          condition,
          humidity: current.relative_humidity_2m,
          icon,
          windSpeed: Math.round(current.wind_speed_10m),
          lastUpdated: "방금 전",
          timezone: data.timezone || loc.timezone,
        });
      }

      // 다낭 7일 예보 및 시간별 데이터 조회
      const danangLoc = LOCATIONS.find(l => l.name === "다낭")!;
      const forecastResponse = await fetch(
        `${OPEN_METEO_API}?latitude=${danangLoc.lat}&longitude=${danangLoc.lon}&daily=temperature_2m_max,temperature_2m_min,weather_code&hourly=temperature_2m,weather_code&timezone=auto&forecast_days=7`
      );
      
      if (!forecastResponse.ok) {
        throw new Error("다낭 예보 데이터 조회 실패");
      }
      
      const forecastData = await forecastResponse.json();
      const daily = forecastData.daily;
      const hourly = forecastData.hourly;

      // 7일 예보 생성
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

      // 오늘 시간대별 복장 추천 생성 (오전 9시, 오후 2시, 저녁 7시 기준)
      if (hourly && hourly.time && hourly.temperature_2m && hourly.time.length > 0) {
        // Open-Meteo가 반환하는 첫 번째 hourly 시간에서 날짜 추출 (현지 시간 기준)
        const firstHourlyTime = hourly.time[0]; // 예: "2024-12-27T00:00"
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
        } else {
          // Fallback: 오늘 daily 데이터로 대체
          const todayForecast = forecastDays[0];
          if (todayForecast) {
            const fallbackOutfit = getTimeBasedOutfit(
              todayForecast.tempMin + 2, // 오전은 최저 + 2도
              daily.weather_code[0],
              todayForecast.tempMax, // 오후는 최고 기온
              daily.weather_code[0],
              (todayForecast.tempMax + todayForecast.tempMin) / 2, // 저녁은 평균
              daily.weather_code[0]
            );
            setTimeBasedOutfit(fallbackOutfit);
          }
        }
      }

      setDanangForecast(forecastDays);
      setWeather(weatherData);
    } catch (err) {
      console.error("날씨 데이터 조회 실패:", err);
      setError(err instanceof Error ? err.message : "날씨 데이터 조회에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  }, [userLocation]);

  // 위치가 확보되면 날씨 데이터 로드
  useEffect(() => {
    if (userLocation) {
      fetchWeatherData();
    }
  }, [userLocation, fetchWeatherData]);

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
