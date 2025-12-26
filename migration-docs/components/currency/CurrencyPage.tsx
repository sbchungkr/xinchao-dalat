// SmartGuide DaNang v2.0 - 환율/환전/ATM 페이지 컴포넌트
// React + Vite 웹앱용

import React from 'react';
import { useCurrency } from './useCurrency';
import { EXCHANGE_LOCATIONS, TRAVEL_CARDS, EXCHANGE_TIPS, ExchangeLocation, TravelCard } from './currency-data';
import './CurrencyPage.css';

// SVG 아이콘 컴포넌트
const Icons = {
  RefreshCw: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 4v6h-6" /><path d="M1 20v-6h6" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  ),
  AlertCircle: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  CheckCircle: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Map: () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
      <line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" />
    </svg>
  ),
  MapPin: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  ),
  CreditCard: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" />
    </svg>
  ),
  Heart: ({ filled = false }: { filled?: boolean }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? "#FF6B6B" : "none"} stroke={filled ? "#FF6B6B" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
};

interface CurrencyPageProps {
  primaryColor?: string;
  favorites?: {
    exchangeLocations: string[];
    atmCards: string[];
  };
  onToggleFavorite?: (type: 'exchangeLocations' | 'atmCards', id: string) => void;
}

const CurrencyPage: React.FC<CurrencyPageProps> = ({
  primaryColor = '#5DBDBD',
  favorites = { exchangeLocations: [], atmCards: [] },
  onToggleFavorite,
}) => {
  const {
    rateDisplay,
    loading,
    lastUpdated,
    getDisplayValue,
    handleChangeText,
    handleFocus,
    handleBlur,
    refetch,
  } = useCurrency();

  const isFavorite = (type: 'exchangeLocations' | 'atmCards', id: string) => {
    return favorites[type]?.includes(id) || false;
  };

  const openMap = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const searchATM = (query: string) => {
    const encodedQuery = encodeURIComponent(query);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedQuery}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="currency-page">
      <h1 className="page-title">환율/환전/ATM</h1>

      {/* 실시간 환율 헤더 카드 */}
      <div className="rate-header-card" style={{ backgroundColor: primaryColor }}>
        <div className="rate-header-title-row">
          <div style={{ width: 32 }} />
          <span className="rate-header-title">실시간 환율</span>
          <button
            className="rate-refresh-button"
            onClick={refetch}
            disabled={loading}
          >
            {loading ? (
              <div className="loading-spinner" style={{ width: 16, height: 16, borderTopColor: '#FFFFFF' }} />
            ) : (
              <span style={{ color: '#FFFFFF' }}><Icons.RefreshCw /></span>
            )}
          </button>
        </div>
        <div className="rates-row">
          <div className="rate-item">
            <div className="rate-pair">원 - 달러</div>
            <div className="rate-value">$1 = {rateDisplay.krwPerUsd.toLocaleString()}원</div>
          </div>
          <div className="rate-divider" />
          <div className="rate-item">
            <div className="rate-pair">원 - 동</div>
            <div className="rate-value">1원 = {rateDisplay.vndPerKrw}동</div>
          </div>
          <div className="rate-divider" />
          <div className="rate-item">
            <div className="rate-pair">달러 - 동</div>
            <div className="rate-value">$1 = {rateDisplay.vndPerUsd.toLocaleString()}동</div>
          </div>
        </div>
        {lastUpdated && (
          <div className="last-updated">마지막 업데이트: {lastUpdated}</div>
        )}
      </div>

      {/* 면책 조항 */}
      <div className="rate-disclaimer-row">
        <span style={{ color: '#999' }}><Icons.AlertCircle /></span>
        <span className="rate-disclaimer">
          위 환율은 기준환율이므로 실제 환전금액과는 차이가 있습니다
        </span>
      </div>

      {/* 환율 계산기 */}
      <h2 className="calculator-title">환율 계산기</h2>
      <div className="currencies-grid">
        <div className="currency-card">
          <div className="country-info">
            <span className="flag-emoji">🇺🇸</span>
            <span className="country-text">미국</span>
          </div>
          <input
            type="text"
            className="amount-input"
            value={getDisplayValue("usd")}
            onChange={(e) => handleChangeText("usd", e.target.value)}
            onFocus={() => handleFocus("usd")}
            onBlur={handleBlur}
            inputMode="decimal"
            placeholder="0"
          />
        </div>
        <div className="currency-card">
          <div className="country-info">
            <span className="flag-emoji">🇰🇷</span>
            <span className="country-text">한국</span>
          </div>
          <input
            type="text"
            className="amount-input"
            value={getDisplayValue("krw")}
            onChange={(e) => handleChangeText("krw", e.target.value)}
            onFocus={() => handleFocus("krw")}
            onBlur={handleBlur}
            inputMode="decimal"
            placeholder="0"
          />
        </div>
        <div className="currency-card">
          <div className="country-info">
            <span className="flag-emoji">🇻🇳</span>
            <span className="country-text">베트남</span>
          </div>
          <input
            type="text"
            className="amount-input"
            value={getDisplayValue("vnd")}
            onChange={(e) => handleChangeText("vnd", e.target.value)}
            onFocus={() => handleFocus("vnd")}
            onBlur={handleBlur}
            inputMode="decimal"
            placeholder="0"
          />
        </div>
      </div>

      {/* 환전소 위치 */}
      <div className="exchange-section">
        <h2 className="section-title">환전소 위치</h2>
        <div className="exchange-grid">
          {EXCHANGE_LOCATIONS.map((location) => (
            <div
              key={location.id}
              className="exchange-card"
              onClick={() => openMap(location.mapUrl)}
            >
              <div className="exchange-image-container">
                <img
                  src={location.image}
                  alt={location.name}
                  className="exchange-image"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x120?text=Exchange';
                  }}
                />
                <div className="category-badge">
                  <span className="category-text">환전소</span>
                </div>
                {onToggleFavorite && (
                  <button
                    className="favorite-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite('exchangeLocations', location.id);
                    }}
                  >
                    <Icons.Heart filled={isFavorite('exchangeLocations', location.id)} />
                  </button>
                )}
              </div>
              <div className="exchange-content">
                <div className="exchange-name">{location.name}</div>
                <div className="exchange-description">{location.description}</div>
                <div className="map-button-row">
                  <span style={{ color: primaryColor }}><Icons.Map /></span>
                  <span className="map-button-text" style={{ color: primaryColor }}>지도 보기</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 환전 팁 */}
      <div className="tips-card">
        <div className="tips-title">환전 팁</div>
        {EXCHANGE_TIPS.map((tip, index) => (
          <div key={index} className="tip-item">
            <span style={{ color: primaryColor }}><Icons.CheckCircle /></span>
            <span className="tip-text">{tip}</span>
          </div>
        ))}
      </div>

      {/* 수수료 무료 ATM */}
      <div className="atm-section">
        <h2 className="section-title">수수료 무료 ATM</h2>
        <div className="atm-subtitle">트래블 카드별 수수료 무료 ATM을 지도에서 찾아보세요</div>
        <div className="atm-list atm-grid">
          {TRAVEL_CARDS.map((card) => (
            <div
              key={card.id}
              className="atm-card"
              onClick={() => searchATM(card.atmSearchQuery)}
            >
              <div className="atm-icon-container" style={{ backgroundColor: `${primaryColor}20` }}>
                <span style={{ color: primaryColor }}><Icons.CreditCard /></span>
              </div>
              <div className="atm-card-content">
                <div className="atm-card-name">{card.name}</div>
                <div className="atm-card-network">{card.network}</div>
                <div className="atm-card-description">{card.description}</div>
              </div>
              {onToggleFavorite && (
                <button
                  className="atm-favorite-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite('atmCards', card.id);
                  }}
                >
                  <span style={{ color: isFavorite('atmCards', card.id) ? '#FF6B6B' : '#AAA' }}>
                    <Icons.Heart filled={isFavorite('atmCards', card.id)} />
                  </span>
                </button>
              )}
              <div className="atm-map-button" style={{ backgroundColor: `${primaryColor}15` }}>
                <span style={{ color: primaryColor }}><Icons.MapPin /></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CurrencyPage;
export { CurrencyPage };
