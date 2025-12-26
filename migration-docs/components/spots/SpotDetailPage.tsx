// SmartGuide DaNang v2.0 - 관광지 상세 페이지 컴포넌트
// React + Vite 웹앱용

import React from 'react';
import { SPOTS_DETAIL, SpotDetail } from './spots-data';
import './SpotDetailPage.css';

// SVG 아이콘 컴포넌트
const Icons = {
  ArrowLeft: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
  ),
  Heart: ({ filled = false }: { filled?: boolean }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill={filled ? "#FF6B6B" : "none"} stroke={filled ? "#FF6B6B" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  CheckCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  MapPin: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Clock: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Tag: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  ),
  Map: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
      <line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" />
    </svg>
  ),
  Navigation: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="3 11 22 2 13 21 11 13 3 11" />
    </svg>
  ),
};

interface SpotDetailPageProps {
  spotId: string;
  primaryColor?: string;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onBack?: () => void;
}

const SpotDetailPage: React.FC<SpotDetailPageProps> = ({
  spotId,
  primaryColor = '#5DBDBD',
  isFavorite = false,
  onToggleFavorite,
  onBack,
}) => {
  const spot = SPOTS_DETAIL[spotId] || SPOTS_DETAIL["1"];

  const openMaps = () => {
    if (spot.mapUrl) {
      window.open(spot.mapUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="spot-detail-page">
      {/* 히어로 이미지 */}
      <div className="spot-hero-image">
        <img
          src={spot.image}
          alt={spot.name}
          className="spot-hero-img"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x250?text=Spot';
          }}
        />
        
        {/* 뒤로가기 버튼 */}
        {onBack && (
          <button className="spot-back-button" onClick={onBack}>
            <span style={{ color: '#FFFFFF' }}><Icons.ArrowLeft /></span>
          </button>
        )}
        
        {/* 즐겨찾기 버튼 */}
        {onToggleFavorite && (
          <button
            className="spot-detail-favorite-button"
            onClick={() => onToggleFavorite(spotId)}
          >
            <Icons.Heart filled={isFavorite} />
          </button>
        )}
      </div>

      {/* 콘텐츠 카드 */}
      <div className="spot-content-card">
        <h1 className="spot-detail-name">{spot.name}</h1>
        <p className="spot-detail-description">{spot.description}</p>

        {/* 주요 포인트 */}
        <div className="spot-info-section">
          <h2 className="spot-section-title">주요 포인트</h2>
          <div className="spot-highlights-grid">
            {spot.highlights.map((highlight, index) => (
              <div
                key={index}
                className="spot-highlight-item"
                style={{ backgroundColor: `${primaryColor}10` }}
              >
                <span style={{ color: primaryColor }}><Icons.CheckCircle /></span>
                <span className="spot-highlight-text" style={{ color: primaryColor }}>
                  {highlight}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 상세 정보 */}
        <div className="spot-details-section">
          <div className="spot-detail-row">
            <span style={{ color: primaryColor }}><Icons.MapPin /></span>
            <span className="spot-detail-text">{spot.address}</span>
          </div>
          <div className="spot-detail-row">
            <span style={{ color: primaryColor }}><Icons.Clock /></span>
            <span className="spot-detail-text">{spot.hours}</span>
          </div>
          <div className="spot-detail-row">
            <span style={{ color: primaryColor }}><Icons.Tag /></span>
            <span className="spot-detail-text">{spot.price}</span>
          </div>
        </div>
      </div>

      {/* 액션 버튼 */}
      <div className="spot-action-buttons">
        <button className="spot-map-view-button" onClick={openMaps}>
          <span style={{ color: primaryColor }}><Icons.Map /></span>
          <span className="spot-map-view-button-text" style={{ color: primaryColor }}>
            지도에서 보기
          </span>
        </button>

        <button
          className="spot-directions-button"
          style={{ backgroundColor: primaryColor }}
          onClick={openMaps}
        >
          <span style={{ color: '#FFFFFF' }}><Icons.Navigation /></span>
          <span className="spot-directions-button-text">길찾기</span>
        </button>
      </div>
    </div>
  );
};

export default SpotDetailPage;
export { SpotDetailPage };
