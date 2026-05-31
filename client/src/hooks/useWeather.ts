// SmartGuide DaNang v2.0 - 날씨 데이터 훅
// Open-Meteo API 사용 (최적화 버전)

import { useState, useEffect, useCallback } from 'react';
import {
  WeatherData,
  ForecastDay,
  HourlyForecastItem,
  LOCATIONS,
  OPEN_METEO_API,
  getWeatherCondition,
  getDayName,
  LocationConfig,
  TimeBasedOutfit,
  getTimeBasedOutfit,
  formatHour,
} from '@/lib/weather-data';

interface UseWeatherReturn {
  weather: WeatherData[];
  danangForecast: ForecastDay[];
  danangHourly: HourlyForecastItem[];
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
  const [danangHourly, setDanangHourly] = useState<HourlyForecastItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [danangWeatherCode, setDanangWeatherCode] = useState<number>(0);
  const [timeBasedOutfit, setTimeBasedOutfit] = useState<TimeBasedOutfit | null>(null);

  // 1초마다 현재 시간 업데이트
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchWeatherData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const locations: LocationConfig[] = LOCATIONS;

      const weatherPromises = locations.map(loc => {
        if (loc.name === "다낭") {
          return fetch(
            `${OPEN_METEO_API}?latitude=${loc.lat}&longitude=${loc.lon}` +
            `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,visibility,dew_point_2m` +
            `&hourly=temperature_2m,weather_code,precipitation_probability` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max` +
            `&timezone=Asia/Ho_Chi_Minh&forecast_days=10`
          ).then(res => res.ok ? res.json() : Promise.reject(new Error(`날씨 데이터 조회 실패: ${loc.name}`)));
        }
        return fetch(
          `${OPEN_METEO_API}?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
        ).then(res => res.ok ? res.json() : Promise.reject(new Error(`날씨 데이터 조회 실패: ${loc.name}`)));
      });

      const results = await Promise.all(weatherPromises);

      const weatherData: WeatherData[] = [];
      let forecastDays: ForecastDay[] = [];

      results.forEach((data, index) => {
        const loc = locations[index];
        const current = data.current;
        const { condition, icon } = getWeatherCondition(current.weather_code);

        if (loc.name === "다낭") {
          setDanangWeatherCode(current.weather_code);

          // 10일 예보 생성
          const daily = data.daily;
          forecastDays = daily.time.map((date: string, idx: number) => {
            const { condition: dayCondition, icon: dayIcon } = getWeatherCondition(daily.weather_code[idx]);
            // sunrise/sunset: "2026-05-31T05:14" → "05:14"
            const sunriseStr = daily.sunrise?.[idx] ? daily.sunrise[idx].split('T')[1]?.slice(0, 5) : undefined;
            const sunsetStr = daily.sunset?.[idx] ? daily.sunset[idx].split('T')[1]?.slice(0, 5) : undefined;
            return {
              date,
              dayName: getDayName(date, idx),
              tempMax: Math.round(daily.temperature_2m_max[idx]),
              tempMin: Math.round(daily.temperature_2m_min[idx]),
              icon: dayIcon,
              condition: dayCondition,
              precipProbability: daily.precipitation_probability_max?.[idx] ?? 0,
              sunrise: sunriseStr,
              sunset: sunsetStr,
            };
          });

          // 시간별 예보 (현재 시간부터 24시간)
          const hourly = data.hourly;
          if (hourly?.time?.length > 0) {
            // 다낭 현재 시간을 HH 형태로 구하기 (UTC+7)
            const danangNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
            const danangDateStr = danangNow.toISOString().split('T')[0].replace('T', '');
            // YYYY-MM-DD 형태로 포맷
            const pad = (n: number) => n.toString().padStart(2, '0');
            const dnYear = danangNow.getFullYear();
            const dnMonth = pad(danangNow.getMonth() + 1);
            const dnDay = pad(danangNow.getDate());
            const dnHour = pad(danangNow.getHours());
            const currentHourStr = `${dnYear}-${dnMonth}-${dnDay}T${dnHour}:00`;

            let startIdx = hourly.time.findIndex((t: string) => t >= currentHourStr);
            if (startIdx < 0) startIdx = 0;

            const hourlyItems: HourlyForecastItem[] = [];
            for (let i = startIdx; i < Math.min(startIdx + 24, hourly.time.length); i++) {
              const { condition: hCond, icon: hIcon } = getWeatherCondition(hourly.weather_code[i]);
              hourlyItems.push({
                time: hourly.time[i],
                hour: formatHour(hourly.time[i]),
                temp: Math.round(hourly.temperature_2m[i]),
                weatherCode: hourly.weather_code[i],
                icon: hIcon,
                condition: hCond,
                precipProbability: hourly.precipitation_probability?.[i] ?? 0,
              });
            }
            setDanangHourly(hourlyItems);

            // 시간대별 복장 추천
            const findHourIndex = (targetHour: number): number => {
              const todayStr = `${dnYear}-${dnMonth}-${dnDay}T${pad(targetHour)}:00`;
              return hourly.time.findIndex((t: string) => t === todayStr);
            };
            const morningIdx = findHourIndex(9);
            const afternoonIdx = findHourIndex(14);
            const eveningIdx = findHourIndex(19);
            if (morningIdx >= 0 && afternoonIdx >= 0 && eveningIdx >= 0) {
              setTimeBasedOutfit(getTimeBasedOutfit(
                hourly.temperature_2m[morningIdx], hourly.weather_code[morningIdx],
                hourly.temperature_2m[afternoonIdx], hourly.weather_code[afternoonIdx],
                hourly.temperature_2m[eveningIdx], hourly.weather_code[eveningIdx]
              ));
            } else if (forecastDays[0]) {
              const today = forecastDays[0];
              setTimeBasedOutfit(getTimeBasedOutfit(
                today.tempMin + 2, daily.weather_code[0],
                today.tempMax, daily.weather_code[0],
                (today.tempMax + today.tempMin) / 2, daily.weather_code[0]
              ));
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
            windDirection: current.wind_direction_10m,
            apparentTemp: Math.round(current.apparent_temperature),
            pressure: Math.round(current.pressure_msl),
            visibility: Math.round((current.visibility ?? 10000) / 1000),
            dewPoint: Math.round(current.dew_point_2m),
            lastUpdated: "방금 전",
            timezone: data.timezone || loc.timezone,
          });
        } else {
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
        }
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

  useEffect(() => {
    fetchWeatherData();
  }, [fetchWeatherData]);

  return {
    weather,
    danangForecast,
    danangHourly,
    loading,
    error,
    currentTime,
    danangWeatherCode,
    timeBasedOutfit,
    refetch: fetchWeatherData,
  };
}
