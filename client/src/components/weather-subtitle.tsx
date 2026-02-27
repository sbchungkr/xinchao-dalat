import { useState, useEffect } from "react";
import { Sun, Cloud, CloudRain, Snowflake, CloudLightning, CloudDrizzle } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { LOCATIONS, OPEN_METEO_API, getWeatherCondition } from "@/lib/weather-data";

interface CityWeather {
  name: string;
  temp: number;
  weatherCode: number;
}

function getWeatherIcon(weatherCode: number, color: string) {
  const { icon } = getWeatherCondition(weatherCode);
  const cls = "w-3 h-3 inline";
  const style = { color };

  switch (icon) {
    case "sunny-outline":
    case "partly-sunny-outline":
      return <Sun className={cls} style={style} />;
    case "rainy-outline":
      return <CloudRain className={cls} style={style} />;
    case "snow-outline":
      return <Snowflake className={cls} style={style} />;
    case "thunderstorm-outline":
      return <CloudLightning className={cls} style={style} />;
    case "cloud-outline":
      return <CloudDrizzle className={cls} style={style} />;
    default:
      return <Cloud className={cls} style={style} />;
  }
}

export function WeatherSubtitle() {
  const { primaryColor } = useTheme();
  const [cities, setCities] = useState<CityWeather[]>([]);

  useEffect(() => {
    const seoul = LOCATIONS.find(l => l.name === "서울")!;
    const danang = LOCATIONS.find(l => l.name === "다낭")!;

    const fetchWeather = async () => {
      try {
        const [seoulRes, danangRes] = await Promise.all([
          fetch(`${OPEN_METEO_API}?latitude=${seoul.lat}&longitude=${seoul.lon}&current=temperature_2m,weather_code&timezone=auto`),
          fetch(`${OPEN_METEO_API}?latitude=${danang.lat}&longitude=${danang.lon}&current=temperature_2m,weather_code&timezone=auto`),
        ]);
        const [seoulData, danangData] = await Promise.all([seoulRes.json(), danangRes.json()]);
        setCities([
          { name: "서울", temp: Math.round(seoulData.current.temperature_2m), weatherCode: seoulData.current.weather_code },
          { name: "다낭", temp: Math.round(danangData.current.temperature_2m), weatherCode: danangData.current.weather_code },
        ]);
      } catch {
        setCities([
          { name: "서울", temp: 0, weatherCode: 0 },
          { name: "다낭", temp: 0, weatherCode: 0 },
        ]);
      }
    };

    fetchWeather();
  }, []);

  if (cities.length === 0) {
    return (
      <span className="flex items-center gap-1 text-xs text-[#666666] dark:text-[#AAAAAA]">
        날씨 로딩중...
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1 text-xs text-[#666666] dark:text-[#AAAAAA]">
      {cities[0].name} {getWeatherIcon(cities[0].weatherCode, primaryColor)} {cities[0].temp}°
      <span className="mx-1">|</span>
      {cities[1].name} {getWeatherIcon(cities[1].weatherCode, primaryColor)} {cities[1].temp}°
    </span>
  );
}
