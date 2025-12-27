// SmartGuide DaNang v2.0 - 상황별 표현 페이지 컴포넌트
// React + Vite 웹앱용

import React from 'react';
import { PHRASES_BY_CATEGORY, getCategoryInfo, PhraseCategory, Phrase } from './translator-data';
import './PhrasesPage.css';

// SVG 아이콘 컴포넌트
const Icons = {
  ArrowLeft: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  Volume2: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
    </svg>
  ),
  Copy: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  Plane: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>
    </svg>
  ),
  Home: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  Utensils: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" /><path d="M7 2v20" /><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  ),
  Coffee: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 8h1a4 4 0 1 1 0 8h-1" /><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
    </svg>
  ),
  Heart: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  ShoppingBag: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  ),
  Car: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" /><path d="M9 17h6" /><circle cx="17" cy="17" r="2" />
    </svg>
  ),
  Camera: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" />
    </svg>
  ),
  AlertCircle: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

interface PhrasesPageProps {
  category: PhraseCategory;
  primaryColor?: string;
  onBack?: () => void;
}

const PhrasesPage: React.FC<PhrasesPageProps> = ({
  category,
  primaryColor = '#5DBDBD',
  onBack,
}) => {
  const phrases = PHRASES_BY_CATEGORY[category] || [];
  const categoryInfo = getCategoryInfo(category);
  const IconComponent = categoryInfo ? categoryIcons[categoryInfo.icon] || Icons.AlertCircle : Icons.AlertCircle;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // 복사 완료 알림 (optional)
    }).catch(err => {
      console.error('복사 실패:', err);
    });
  };

  return (
    <div className="phrases-page">
      {/* 헤더 카드 */}
      <div className="phrases-header-card" style={{ backgroundColor: primaryColor, position: 'relative' }}>
        {onBack && (
          <button className="phrases-back-button" onClick={onBack}>
            <span style={{ color: '#FFFFFF' }}><Icons.ArrowLeft /></span>
          </button>
        )}
        <div className="header-icon-container">
          <span style={{ color: '#FFFFFF' }}><IconComponent /></span>
        </div>
        <h1 className="phrases-header-title">
          {categoryInfo?.title || '표현'}에서 자주 쓰는 표현
        </h1>
        <p className="phrases-header-subtitle">{phrases.length}개의 표현</p>
      </div>

      {/* 표현 리스트 */}
      <div className="phrases-list">
        {phrases.map((phrase, index) => (
          <div key={index} className="phrase-card">
            <div className="phrase-header">
              <div
                className="number-badge"
                style={{ backgroundColor: `${primaryColor}15` }}
              >
                <span className="number-text" style={{ color: primaryColor }}>
                  {index + 1}
                </span>
              </div>
              <span className="korean-text">{phrase.korean}</span>
            </div>
            <div className="translation-section">
              <div className="vietnamese-text" style={{ color: primaryColor }}>
                {phrase.vietnamese}
              </div>
              <div className="pronunciation-text">{phrase.pronunciation}</div>
            </div>
            <div className="phrase-actions">
              <button
                className="phrase-action-button"
                style={{ backgroundColor: `${primaryColor}15` }}
                onClick={() => copyToClipboard(phrase.vietnamese)}
                title="베트남어 복사"
              >
                <span style={{ color: primaryColor }}><Icons.Copy /></span>
              </button>
              <button
                className="phrase-action-button"
                style={{ backgroundColor: `${primaryColor}15` }}
                title="발음 듣기"
              >
                <span style={{ color: primaryColor }}><Icons.Volume2 /></span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PhrasesPage;
export { PhrasesPage };
