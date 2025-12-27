// SmartGuide DaNang v2.0 - 추천업소 모듈 진입점
// React + Vite 웹앱용

export { default as PlacesPage, PlacesPage as PlacesPageComponent } from './PlacesPage';
export { default as PlaceDetailPage, PlaceDetailPage as PlaceDetailPageComponent } from './PlaceDetailPage';
export {
  PLACES,
  PLACES_DETAIL,
  CATEGORIES,
  getPlaceDetail,
  getPlaceById,
  getPlacesByCategory,
  type Place,
  type PlaceDetail,
  type PlaceCategory,
  type PriceItem,
} from './places-data';
