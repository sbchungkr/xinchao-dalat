// SmartGuide DaNang v2.0 - 추천관광지 모듈 진입점
// React + Vite 웹앱용

export { default as SpotsPage, SpotsPage as SpotsPageComponent } from './SpotsPage';
export { default as SpotDetailPage, SpotDetailPage as SpotDetailPageComponent } from './SpotDetailPage';
export {
  SPOTS,
  SPOTS_DETAIL,
  getSpotDetail,
  getSpotById,
  getSpotsByCategory,
  getAllCategories,
  type Spot,
  type SpotDetail,
  type SpotCategory,
} from './spots-data';
