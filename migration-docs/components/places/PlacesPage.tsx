// SmartGuide DaNang v2.0 - 추천업소 리스트 페이지 컴포넌트
// React + Vite 웹앱용

import React, { useState } from 'react';
import { PLACES, CATEGORIES, PlaceCategory, Place } from './places-data';
import './PlacesPage.css';

// SVG 아이콘 컴포넌트
const Icons = {
  Star: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="#FFB800" stroke="#FFB800" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Heart: ({ filled = false }: { filled?: boolean }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "#FF6B6B" : "none"} stroke={filled ? "#FF6B6B" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  Info: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
};

interface PlacesPageProps {
  primaryColor?: string;
  favorites?: string[];
  onToggleFavorite?: (id: string) => void;
  onPlaceClick?: (id: string) => void;
}

const PlacesPage: React.FC<PlacesPageProps> = ({
  primaryColor = '#5DBDBD',
  favorites = [],
  onToggleFavorite,
  onPlaceClick,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PlaceCategory>("전체");

  const filteredPlaces = selectedCategory === "전체"
    ? PLACES
    : PLACES.filter(place => place.category === selectedCategory);

  const isFavorite = (id: string) => favorites.includes(id);

  const handlePlaceClick = (id: string) => {
    if (onPlaceClick) {
      onPlaceClick(id);
    }
  };

  const renderCategoryTab = (category: PlaceCategory) => (
    <button
      key={category}
      className="category-tab"
      style={{
        backgroundColor: selectedCategory === category ? primaryColor : undefined,
      }}
      onClick={() => setSelectedCategory(category)}
    >
      <span
        className={`category-tab-text ${selectedCategory === category ? 'category-tab-active' : ''}`}
      >
        {category}
      </span>
    </button>
  );

  const renderPlaceCard = (place: Place) => (
    <div
      key={place.id}
      className="place-card"
      onClick={() => handlePlaceClick(place.id)}
    >
      <div className="place-image-container">
        <img
          src={place.image}
          alt={place.name}
          className="place-image"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x100?text=Place';
          }}
        />
        {onToggleFavorite && (
          <button
            className="place-favorite-button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(place.id);
            }}
          >
            <span style={{ color: isFavorite(place.id) ? '#FF6B6B' : '#FFFFFF' }}>
              <Icons.Heart filled={isFavorite(place.id)} />
            </span>
          </button>
        )}
      </div>

      <div className="place-content">
        <div className="place-name">{place.name}</div>
        <div className="rating-row">
          <span className="place-category">{place.category}</span>
          <div className="rating-container">
            <Icons.Star />
            <span className="rating-text">{place.rating}</span>
          </div>
        </div>

        <button
          className="detail-button"
          style={{ backgroundColor: primaryColor }}
          onClick={(e) => {
            e.stopPropagation();
            handlePlaceClick(place.id);
          }}
        >
          <span style={{ color: '#FFFFFF' }}><Icons.Info /></span>
          <span className="detail-button-text">상세보기</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="places-page">
      <div className="recommend-section">
        <h1 className="recommend-title">추천 업소</h1>
        <p className="recommend-subtitle">
          광고 제휴 없는 순수 SmartGuide 추천업소 입니다.
        </p>
      </div>

      <div className="categories-container">
        <div className="categories-wrap">
          {CATEGORIES.map(renderCategoryTab)}
        </div>
      </div>

      <div className="list-content">
        <div className="places-grid">
          {filteredPlaces.map(renderPlaceCard)}
        </div>
      </div>
    </div>
  );
};

export default PlacesPage;
export { PlacesPage };
