// SmartGuide DaNang v2.0 - 번역 & 통역 모듈 진입점
// React + Vite 웹앱용

export { default as TranslatorPage, TranslatorPage as TranslatorPageComponent } from './TranslatorPage';
export { default as PhrasesPage, PhrasesPage as PhrasesPageComponent } from './PhrasesPage';
export { useTranslator } from './useTranslator';
export {
  CATEGORIES,
  SAMPLE_TRANSLATIONS,
  PHRASES_BY_CATEGORY,
  getCategoryInfo,
  getPhrasesByCategory,
  TRANSLATE_API,
  type Phrase,
  type PhraseCategory,
  type CategoryInfo,
} from './translator-data';
