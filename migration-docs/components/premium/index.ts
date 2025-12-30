// SmartGuide DaNang v2.0 - 프리미엄/장기거주자용 정보 모듈 진입점
// React + Vite 웹앱용

export { default as PremiumPage, PremiumPage as PremiumPageComponent } from './PremiumPage';
export {
  CATEGORIES,
  SECTION_FILTERS,
  getCategoriesBySection,
  getCategoryById,
  getPremiumCategories,
  getCategoriesCountBySection,
  type Category,
  type CategoryItem,
  type SectionType,
  type SectionFilter,
} from './premium-data';
