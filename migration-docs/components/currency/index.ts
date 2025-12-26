// SmartGuide DaNang v2.0 - 환율/환전/ATM 모듈 진입점
// React + Vite 웹앱용

export { default as CurrencyPage, CurrencyPage as CurrencyPageComponent } from './CurrencyPage';
export { useCurrency } from './useCurrency';
export {
  EXCHANGE_LOCATIONS,
  TRAVEL_CARDS,
  EXCHANGE_TIPS,
  DEFAULT_EXCHANGE_RATES,
  EXCHANGE_RATE_API,
  formatCurrency,
  type ExchangeLocation,
  type TravelCard,
  type ExchangeRates,
  type RateDisplay,
  type CurrencyAmounts,
} from './currency-data';
