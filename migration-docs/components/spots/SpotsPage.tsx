// SmartGuide DaNang v2.0 - 추천관광지 리스트 페이지 컴포넌트
// React + Vite 웹앱용

import React from 'react';
import { SPOTS, Spot } from './spots-data';
import './SpotsPage.css';

// SVG 아이콘 컴포넌트
const Icons = {
  Map: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
      <line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" />
    </svg>
  ),
  Heart: ({ filled = false }: { filled?: boolean }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? "#FF6B6B" : "none"} stroke={filled ? "#FF6B6B" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
};

interface SpotsPageProps {
  primaryColor?: string;
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
  onSpotClick?: (id: string) => void;
}

const SpotsPage: React.FC<SpotsPageProps> = ({
  primaryColor = '#5DBDBD',
  favorites = [],
  onToggleFavorite,
  onSpotClick,
}) => {
  const isFavorite = (id: string) => favorites.includes(id);

  const openMap = (url?: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleSpotClick = (id: string) => {
    if (onSpotClick) {
      onSpotClick(id);
    }
  };

  const renderSpotCard = (spot: Spot) => (
    <div
      key={spot.id}
      className="spot-card"
      onClick={() => handleSpotClick(spot.id)}
    >
      <div className="spot-image-container">
        <img
          src={spot.image}
          alt={spot.name}
          className="spot-image"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x120?text=Spot';
          }}
        />
        {onToggleFavorite && (
          <button
            className="spot-favorite-button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(spot.id);
            }}
          >
            <span style={{ color: isFavorite(spot.id) ? '#FF6B6B' : '#FFFFFF' }}>
              <Icons.Heart filled={isFavorite(spot.id)} />
            </span>
          </button>
        )}
        <div className="spot-category-badge">
          <span className="spot-category-text">{spot.category}</span>
        </div>
      </div>
      <div className="spot-card-content">
        <div className="spot-name">{spot.name}</div>
        <div className="spot-description">{spot.description}</div>
        <button
          className="spot-map-button"
          onClick={(e) => openMap(spot.mapUrl, e)}
        >
          <span style={{ color: primaryColor }}><Icons.Map /></span>
          <span className="spot-map-button-text" style={{ color: primaryColor }}>지도 보기</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="spots-page">
      <div className="spots-header">
        <h1 className="spots-header-title">다낭 필수 관광지</h1>
        <p className="spots-header-subtitle">다낭과 호이안의 인기 명소를 만나보세요</p>
      </div>

      <div className="spots-grid">
        {SPOTS.map(renderSpotCard)}
      </div>
    </div>
  );
};

export default SpotsPage;
export { SpotsPage };
