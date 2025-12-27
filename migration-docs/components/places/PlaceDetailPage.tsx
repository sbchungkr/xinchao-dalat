// SmartGuide DaNang v2.0 - 업소 상세 페이지 컴포넌트
// React + Vite 웹앱용

import React from 'react';
import { PLACES_DETAIL, PlaceDetail } from './places-data';
import './PlaceDetailPage.css';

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
  Star: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFB800" stroke="#FFB800" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Check: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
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
  Phone: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  Globe: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
  MessageCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
};

interface PlaceDetailPageProps {
  placeId: string;
  primaryColor?: string;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onBack?: () => void;
}

const PlaceDetailPage: React.FC<PlaceDetailPageProps> = ({
  placeId,
  primaryColor = '#5DBDBD',
  isFavorite = false,
  onToggleFavorite,
  onBack,
}) => {
  const place = PLACES_DETAIL[placeId] || PLACES_DETAIL["1"];

  const openMaps = () => {
    if (place.mapUrl) {
      window.open(place.mapUrl, '_blank', 'noopener,noreferrer');
    } else {
      const query = encodeURIComponent(place.name + " Da Nang Vietnam");
      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
    }
  };

  const openKakaoTalk = () => {
    window.open("https://open.kakao.com", '_blank', 'noopener,noreferrer');
  };

  const openGrab = () => {
    const query = encodeURIComponent(place.name + " Da Nang Vietnam");
    window.open(`https://grab.onelink.me/2695613898?af_dp=grab://open?screenType=BOOKING&dropOffAddress=${query}`, '_blank', 'noopener,noreferrer');
  };

  const openWebsite = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="place-detail-page">
      {/* 히어로 이미지 */}
      <div className="place-hero-image">
        <img
          src={place.image}
          alt={place.name}
          className="place-hero-img"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x220?text=Place';
          }}
        />
        
        {/* 뒤로가기 버튼 */}
        {onBack && (
          <button className="place-back-button" onClick={onBack}>
            <span style={{ color: '#FFFFFF' }}><Icons.ArrowLeft /></span>
          </button>
        )}
        
        {/* 즐겨찾기 버튼 */}
        {onToggleFavorite && (
          <button
            className="place-detail-favorite-button"
            onClick={() => onToggleFavorite(placeId)}
          >
            <Icons.Heart filled={isFavorite} />
          </button>
        )}
      </div>

      {/* 콘텐츠 카드 */}
      <div className="place-content-card">
        <div className="place-header-row">
          <div className="place-header-info">
            <h1 className="place-detail-name">{place.name}</h1>
            <span className="place-detail-category">{place.category}</span>
          </div>
          <div className="place-rating-badge">
            <Icons.Star />
            <span className="place-rating-text">{place.rating}</span>
          </div>
        </div>

        <p className="place-review-count">{place.reviews}</p>
        <p className="place-description">{place.description}</p>

        {/* 서비스 */}
        <div className="place-services-section">
          <h2 className="place-section-title">서비스</h2>
          <div className="place-services-grid">
            {place.services.map((service, index) => (
              <div
                key={index}
                className="place-service-item"
                style={{ backgroundColor: `${primaryColor}10` }}
              >
                <span style={{ color: primaryColor }}><Icons.Check /></span>
                <span className="place-service-text" style={{ color: primaryColor }}>
                  {service}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 가격표 (있는 경우) */}
        {place.priceList && place.priceList.length > 0 && (
          <div className="place-price-section">
            <h2 className="place-section-title">{place.priceListTitle || '가격표'}</h2>
            <div className="place-price-container">
              {place.priceList.map((item, index) => (
                <div
                  key={index}
                  className={`place-price-item ${index < place.priceList!.length - 1 ? 'place-price-item-border' : ''}`}
                >
                  <span className="place-price-item-name">{item.name}</span>
                  <span className="place-price-item-price" style={{ color: primaryColor }}>
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 상세 정보 */}
        <div className="place-details-section">
          <div className="place-detail-row">
            <span style={{ color: primaryColor }}><Icons.MapPin /></span>
            <span className="place-detail-text">{place.address}</span>
          </div>
          <div className="place-detail-row">
            <span style={{ color: primaryColor }}><Icons.Clock /></span>
            <span className="place-detail-text">{place.hours}</span>
          </div>
          {place.phone !== "해당없음" && (
            <div className="place-detail-row">
              <span style={{ color: primaryColor }}><Icons.Phone /></span>
              <span className="place-detail-text">{place.phone}</span>
            </div>
          )}
          {place.website && (
            <div className="place-detail-row" onClick={() => openWebsite(place.website!)}>
              <span style={{ color: primaryColor }}><Icons.Globe /></span>
              <span className="place-detail-text place-website-text">{place.website}</span>
            </div>
          )}
        </div>
      </div>

      {/* 액션 버튼 */}
      <div className="place-action-buttons">
        <button className="place-kakao-button" onClick={openKakaoTalk}>
          <span style={{ color: '#3C1E1E' }}><Icons.MessageCircle /></span>
          <span className="place-kakao-button-text">카톡문의</span>
        </button>

        <button
          className="place-directions-button"
          style={{ backgroundColor: primaryColor }}
          onClick={openMaps}
        >
          <span style={{ color: '#FFFFFF' }}><Icons.MapPin /></span>
          <span className="place-directions-button-text">위치보기</span>
        </button>

        <button className="place-grab-button" onClick={openGrab}>
          <span style={{ color: '#FFFFFF', fontSize: '14px', fontWeight: 'bold' }}>Grab</span>
        </button>
      </div>
    </div>
  );
};

export default PlaceDetailPage;
export { PlaceDetailPage };
