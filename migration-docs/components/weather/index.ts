// SmartGuide DaNang v2.0 - 날씨 모듈 진입점
// React + Vite 웹앱용

export { default as WeatherPage, WeatherPage as WeatherPageComponent } from './WeatherPage';
export { useWeather } from './useWeather';
export {
  LOCATIONS,
  WEATHER_ICON_COLORS,
  OPEN_METEO_API,
  getWeatherCondition,
  getDayName,
  getLocalTime,
  type WeatherData,
  type ForecastDay,
  type LocationConfig,
  type WeatherIconName,
} from './weather-data';
