// SmartGuide DaNang v2.0 - 번역 & 통역 페이지 컴포넌트
// React + Vite 웹앱용

import React from 'react';
import { useTranslator } from './useTranslator';
import { CATEGORIES, PhraseCategory } from './translator-data';
import './TranslatorPage.css';

// SVG 아이콘 컴포넌트
const Icons = {
  Repeat: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" /><path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  ),
  XCircle: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  Mic: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  ),
  Volume2: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  ),
  Apple: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
    </svg>
  ),
  GoogleTranslate: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
    </svg>
  ),
  Plane: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>
    </svg>
  ),
  Home: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  Utensils: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  ),
  Coffee: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 8h1a4 4 0 1 1 0 8h-1" /><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
      <line x1="6" y1="2" x2="6" y2="4" /><line x1="10" y1="2" x2="10" y2="4" /><line x1="14" y1="2" x2="14" y2="4" />
    </svg>
  ),
  Heart: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  ShoppingBag: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  ),
  Car: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" /><path d="M9 17h6" /><circle cx="17" cy="17" r="2" />
    </svg>
  ),
  Camera: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" />
    </svg>
  ),
  AlertCircle: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

// 카테고리별 아이콘 매핑
const categoryIcons: Record<string, React.FC> = {
  "plane": Icons.Plane,
  "home": Icons.Home,
  "utensils": Icons.Utensils,
  "coffee": Icons.Coffee,
  "heart": Icons.Heart,
  "shopping-bag": Icons.ShoppingBag,
  "car": Icons.Car,
  "camera": Icons.Camera,
  "alert-circle": Icons.AlertCircle,
};

interface TranslatorPageProps {
  primaryColor?: string;
  onCategoryClick?: (category: PhraseCategory) => void;
}

const TranslatorPage: React.FC<TranslatorPageProps> = ({
  primaryColor = '#5DBDBD',
  onCategoryClick,
}) => {
  const {
    inputText,
    translatedText,
    isTranslating,
    fromLang,
    setInputText,
    translate,
    swapLanguages,
    clearInput,
  } = useTranslator();

  const openApp = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCategoryClick = (category: PhraseCategory) => {
    if (onCategoryClick) {
      onCategoryClick(category);
    }
  };

  return (
    <div className="translator-page">
      {/* 이미지 번역 섹션 */}
      <h2 className="section-title">이미지 번역</h2>
      <div className="image-translator-section">
        <div className="app-buttons-row">
          <button
            className="app-button"
            style={{ backgroundColor: '#F5F5F5' }}
            onClick={() => openApp("https://support.apple.com/ko-kr/HT212630")}
          >
            <div className="app-icon-container" style={{ backgroundColor: primaryColor }}>
              <span style={{ color: '#FFFFFF' }}><Icons.Apple /></span>
            </div>
            <span className="app-button-name">라이브 텍스트</span>
          </button>

          <button
            className="app-button"
            style={{ backgroundColor: '#F5F5F5' }}
            onClick={() => openApp("https://translate.google.com/?sl=vi&tl=ko&op=camera")}
          >
            <div className="app-icon-container" style={{ backgroundColor: primaryColor }}>
              <span style={{ color: '#FFFFFF' }}><Icons.GoogleTranslate /></span>
            </div>
            <span className="app-button-name">구글 번역</span>
          </button>

          <button
            className="app-button"
            style={{ backgroundColor: '#F5F5F5' }}
            onClick={() => openApp("https://papago.naver.com/")}
          >
            <div className="app-icon-container" style={{ backgroundColor: primaryColor }}>
              <span className="papago-icon">P</span>
            </div>
            <span className="app-button-name">파파고</span>
          </button>
        </div>
      </div>

      {/* 텍스트 번역 섹션 */}
      <h2 className="section-title">텍스트 번역</h2>
      <div className="translator-card">
        <div className="language-header">
          <div className="language-label">
            <span className="language-text">
              {fromLang === "ko" ? "한국어" : "베트남어"}
            </span>
          </div>
          <button
            className="swap-button"
            style={{ backgroundColor: `${primaryColor}15` }}
            onClick={swapLanguages}
          >
            <span style={{ color: primaryColor }}><Icons.Repeat /></span>
          </button>
          <div className="language-label">
            <span className="language-text">
              {fromLang === "ko" ? "베트남어" : "한국어"}
            </span>
          </div>
        </div>

        <div className="input-section">
          <div className="input-header">
            <span className="input-label">
              {fromLang === "ko" ? "한국어 입력" : "베트남어 입력"}
            </span>
            {inputText.length > 0 && (
              <button className="clear-button" onClick={clearInput}>
                <span style={{ color: '#999' }}><Icons.XCircle /></span>
              </button>
            )}
          </div>
          <textarea
            className="text-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={fromLang === "ko" ? "안녕하세요" : "Xin chào"}
            maxLength={500}
          />
          <div className="input-actions">
            <button
              className="mic-button"
              style={{ backgroundColor: `${primaryColor}15` }}
            >
              <span style={{ color: primaryColor }}><Icons.Mic /></span>
            </button>
            <button
              className="translate-button"
              style={{ backgroundColor: primaryColor }}
              onClick={translate}
              disabled={isTranslating}
            >
              <span className="translate-button-text">
                {isTranslating ? "번역 중..." : "번역하기"}
              </span>
            </button>
          </div>
        </div>

        <div className="divider" />

        <div className="output-section">
          <div className="output-header">
            <span className="output-label">
              {fromLang === "ko" ? "베트남어" : "한국어"}
            </span>
            {translatedText && (
              <button
                className="speak-button"
                style={{ backgroundColor: `${primaryColor}15` }}
              >
                <span style={{ color: primaryColor }}><Icons.Volume2 /></span>
              </button>
            )}
          </div>
          <div className="translated-text">
            {translatedText || "번역 결과가 여기에 표시됩니다"}
          </div>
        </div>
      </div>

      {/* 팁 */}
      <div className="tip-container" style={{ backgroundColor: `${primaryColor}10` }}>
        <div className="tip-text-container">
          <span className="tip-title" style={{ color: primaryColor }}>Tip!</span>
          <span className="tip-text">
            베트남어는 정확한 성조 없이 발음하면 현지인이 이해하기 어려우니, 직접 말하기보다 번역된 문장을 보여주세요.
          </span>
        </div>
      </div>

      {/* 상황별 표현 카테고리 */}
      <h2 className="section-title">상황별 자주 쓰는 표현</h2>
      <div className="categories-grid">
        {CATEGORIES.map((cat) => {
          const IconComponent = categoryIcons[cat.icon] || Icons.AlertCircle;
          return (
            <button
              key={cat.id}
              className="category-card"
              onClick={() => handleCategoryClick(cat.id)}
            >
              <div
                className="category-icon"
                style={{ backgroundColor: `${primaryColor}15` }}
              >
                <span style={{ color: primaryColor }}><IconComponent /></span>
              </div>
              <span className="category-name">{cat.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TranslatorPage;
export { TranslatorPage };
