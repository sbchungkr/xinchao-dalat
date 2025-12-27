// SmartGuide DaNang v2.0 - 긴급상황 안내 페이지 컴포넌트
// React + Vite 웹앱용

import React from 'react';
import {
  EMERGENCY_NUMBERS,
  HOSPITALS,
  KOREAN_PHARMACY,
  PASSPORT_LOSS_STEPS,
  THEFT_STEPS,
  ACCIDENT_STEPS,
  DASAMO_INFO,
  TIPS,
  EmergencyContact,
} from './emergency-data';
import './EmergencyPage.css';

// SVG 아이콘 컴포넌트
const Icons = {
  PhoneCall: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94m-1 7.98v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  Shield: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
  Ambulance: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.92 9.01C18.72 8.42 18.16 8 17.5 8H16V6c0-.55-.45-1-1-1H6c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h.05c.5 1.14 1.64 2 3 2s2.5-.86 3-2h5.9c.5 1.14 1.64 2 3 2s2.5-.86 3-2c.55 0 1-.45 1-1v-3c0-.5-.37-.93-.86-.98l-4.17-.41zM9 18c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2.5-5H10V9h2v4zm1.5 0V9h2.5l.5 4h-3zm7.5 5c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
    </svg>
  ),
  FireTruck: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22.9 10.69l-1.44-4.32C21.18 5.55 20.42 5 19.56 5H19V4c0-.55-.45-1-1-1h-1c-.55 0-1 .45-1 1v1h-2c-1.1 0-2 .9-2 2v4H6.83c-.38 0-.74.15-1.01.44L4.11 13.2c-.15.17-.23.39-.23.61V16c0 .55.45 1 1 1h.05c.24-1.7 1.71-3 3.46-3s3.22 1.3 3.46 3h5.53c.24-1.7 1.71-3 3.46-3s3.22 1.3 3.46 3H22c.55 0 1-.45 1-1v-4c0-.26-.1-.51-.28-.69l-.82-.82zM8.39 17c-.27 0-.54-.15-.67-.38-.13-.23-.13-.52 0-.76.13-.23.4-.38.67-.38.55 0 1 .45 1 1s-.45 1-1 1zm8.22-8H14V7h4.56l.67 2h-2.62zm5 8c-.27 0-.54-.15-.67-.38-.13-.23-.13-.52 0-.76.13-.23.4-.38.67-.38.55 0 1 .45 1 1s-.45 1-1 1z"/>
    </svg>
  ),
  Flag: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z"/>
    </svg>
  ),
  Passport: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 2c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2H6zm6 4c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm6 14H6v-1c0-2 4-3.1 6-3.1s6 1.1 6 3.1v1z"/>
    </svg>
  ),
  AlertCircle: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  Hospital: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/>
    </svg>
  ),
  Pill: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M4.22 11.29l5.5-5.5c1.56-1.56 4.09-1.56 5.66 0 1.56 1.56 1.56 4.09 0 5.66l-5.5 5.5c-1.56 1.56-4.09 1.56-5.66 0-1.56-1.57-1.56-4.1 0-5.66zm10.32 1.92l1.41-1.41-4.95-4.95-1.41 1.41 4.95 4.95z"/>
    </svg>
  ),
  Building: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"/>
    </svg>
  ),
  Phone: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  Clock: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  MapPin: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Info: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
  Map: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" />
      <line x1="8" y1="2" x2="8" y2="18" /><line x1="16" y1="6" x2="16" y2="22" />
    </svg>
  ),
  Chat: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  ),
  Lightbulb: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="9" y1="18" x2="15" y2="18" /><line x1="10" y1="22" x2="14" y2="22" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </svg>
  ),
  ExternalLink: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  ),
  Information: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
};

interface EmergencyPageProps {
  primaryColor?: string;
}

const EmergencyPage: React.FC<EmergencyPageProps> = ({
  primaryColor = '#5DBDBD',
}) => {
  const handleCall = (phoneNumber: string) => {
    window.location.href = `tel:${phoneNumber}`;
  };

  const handleOpenMap = (address: string, name: string) => {
    const query = encodeURIComponent(`${name} ${address}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank', 'noopener,noreferrer');
  };

  const handleOpenKakao = (kakaoId: string) => {
    window.open(`https://open.kakao.com/o/${kakaoId}`, '_blank', 'noopener,noreferrer');
  };

  const handleOpenDasamo = () => {
    window.open(DASAMO_INFO.url, '_blank', 'noopener,noreferrer');
  };

  // 긴급 전화번호 섹션
  const renderEmergencyNumbers = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#FF4444' }}>
          <span style={{ color: '#FFFFFF' }}><Icons.PhoneCall /></span>
        </div>
        <h2 className="section-title">긴급 전화번호</h2>
      </div>

      <div className="emergency-grid">
        <button className="emergency-button" style={{ backgroundColor: '#FF4444' }} onClick={() => handleCall(EMERGENCY_NUMBERS.police)}>
          <span style={{ color: '#FFFFFF' }}><Icons.Shield /></span>
          <span className="emergency-button-label">경찰 (공안)</span>
          <span className="emergency-button-number">113</span>
        </button>

        <button className="emergency-button" style={{ backgroundColor: '#FF6B35' }} onClick={() => handleCall(EMERGENCY_NUMBERS.ambulance)}>
          <span style={{ color: '#FFFFFF' }}><Icons.Ambulance /></span>
          <span className="emergency-button-label">구급차</span>
          <span className="emergency-button-number">115</span>
        </button>

        <button className="emergency-button" style={{ backgroundColor: '#FF8C00' }} onClick={() => handleCall(EMERGENCY_NUMBERS.fire)}>
          <span style={{ color: '#FFFFFF' }}><Icons.FireTruck /></span>
          <span className="emergency-button-label">소방서</span>
          <span className="emergency-button-number">114</span>
        </button>
      </div>

      <div className="embassy-card" style={{ backgroundColor: '#F8F9FA', borderColor: primaryColor }}>
        <div className="embassy-header">
          <span style={{ color: primaryColor }}><Icons.Flag /></span>
          <span className="embassy-title">주 베트남 대한민국 대사관</span>
        </div>
        <div className="embassy-info">
          <div className="embassy-row">
            <span className="embassy-label">대표전화:</span>
            <span className="embassy-phone" style={{ color: primaryColor }} onClick={() => handleCall(EMERGENCY_NUMBERS.koreanEmbassy)}>
              {EMERGENCY_NUMBERS.koreanEmbassy}
            </span>
          </div>
          <div className="embassy-row">
            <span className="embassy-label">영사콜센터:</span>
            <span className="embassy-phone" style={{ color: primaryColor }} onClick={() => handleCall(EMERGENCY_NUMBERS.emergencyHotline)}>
              {EMERGENCY_NUMBERS.emergencyHotline}
            </span>
          </div>
          <span className="embassy-note">* 영사콜센터는 24시간 운영 (한국 번호)</span>
        </div>
      </div>
    </div>
  );

  // 여권 분실시 섹션
  const renderPassportLoss = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#5B8DEF' }}>
          <span style={{ color: '#FFFFFF' }}><Icons.Passport /></span>
        </div>
        <h2 className="section-title">여권 분실시</h2>
      </div>

      <div className="steps-list">
        {PASSPORT_LOSS_STEPS.map((step, index) => (
          <div key={index} className="step-item">
            <p className="step-text">{step}</p>
          </div>
        ))}
      </div>

      <div className="tip-box" style={{ backgroundColor: '#FFF9E6' }}>
        <div className="tip-header">
          <span style={{ color: '#FFB800' }}><Icons.Lightbulb /></span>
          <span className="tip-label">Tip</span>
        </div>
        <p className="tip-text">{TIPS.passport}</p>
      </div>
    </div>
  );

  // 물품 도난시 섹션
  const renderTheft = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#9B59B6' }}>
          <span style={{ color: '#FFFFFF' }}><Icons.AlertCircle /></span>
        </div>
        <h2 className="section-title">물품 도난시</h2>
      </div>

      <div className="steps-list">
        {THEFT_STEPS.map((step, index) => (
          <div key={index} className="step-item">
            <p className="step-text">{step}</p>
          </div>
        ))}
      </div>

      <div className="tip-box" style={{ backgroundColor: '#FFF9E6' }}>
        <div className="tip-header">
          <span style={{ color: '#FFB800' }}><Icons.Lightbulb /></span>
          <span className="tip-label">Tip</span>
        </div>
        <p className="tip-text">{TIPS.theft}</p>
      </div>
    </div>
  );

  // 사고/응급 의료 상황 섹션
  const renderAccident = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#E74C3C' }}>
          <span style={{ color: '#FFFFFF' }}><Icons.Hospital /></span>
        </div>
        <h2 className="section-title">사고/응급 의료 상황</h2>
      </div>

      <div className="steps-list">
        {ACCIDENT_STEPS.map((step, index) => (
          <div key={index} className="step-item">
            <p className="step-text">{step}</p>
          </div>
        ))}
      </div>
    </div>
  );

  // 한국어 통역 가능 병원 섹션
  const renderHospitals = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#27AE60' }}>
          <span style={{ color: '#FFFFFF' }}><Icons.Building /></span>
        </div>
        <h2 className="section-title">한국어 통역 가능 병원</h2>
      </div>

      {HOSPITALS.map((hospital, index) => (
        <div key={index} className="hospital-card" style={{ backgroundColor: '#F8F9FA' }}>
          <div className="hospital-header">
            <div className="hospital-name-row">
              <span className="hospital-name">{hospital.name}</span>
              {hospital.hasKorean && (
                <span className="korean-badge" style={{ backgroundColor: primaryColor }}>한국어</span>
              )}
            </div>
            <span className="hospital-name-vi">{hospital.nameVi}</span>
          </div>

          <div className="hospital-info">
            <div className="hospital-row">
              <span style={{ color: primaryColor }}><Icons.Phone /></span>
              <span className="hospital-phone" style={{ color: primaryColor }} onClick={() => hospital.phone && handleCall(hospital.phone)}>
                {hospital.phone}
              </span>
            </div>
            <div className="hospital-row">
              <span style={{ color: '#666666' }}><Icons.Clock /></span>
              <span className="hospital-hours">{hospital.hours}</span>
            </div>
            <div className="hospital-row">
              <span style={{ color: '#666666' }}><Icons.MapPin /></span>
              <span className="hospital-address">{hospital.address}</span>
            </div>
            {hospital.note && (
              <div className="hospital-row">
                <span style={{ color: '#999999' }}><Icons.Info /></span>
                <span className="hospital-note">{hospital.note}</span>
              </div>
            )}
          </div>

          <div className="hospital-actions">
            <button className="hospital-button" style={{ backgroundColor: primaryColor }} onClick={() => hospital.phone && handleCall(hospital.phone)}>
              <span style={{ color: '#FFFFFF' }}><Icons.Phone /></span>
              <span className="hospital-button-text">전화하기</span>
            </button>
            <button className="hospital-button hospital-button-outline" style={{ borderColor: primaryColor }} onClick={() => hospital.address && handleOpenMap(hospital.address, hospital.name)}>
              <span style={{ color: primaryColor }}><Icons.Map /></span>
              <span className="hospital-button-text" style={{ color: primaryColor }}>지도보기</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  // 한국인 직원 약국 섹션
  const renderKoreanPharmacy = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#5DADE2' }}>
          <span style={{ color: '#FFFFFF' }}><Icons.Pill /></span>
        </div>
        <h2 className="section-title">한국인 직원 약국</h2>
      </div>

      <div className="hospital-card" style={{ backgroundColor: '#F8F9FA' }}>
        <div className="hospital-header">
          <div className="hospital-name-row">
            <span className="hospital-name">{KOREAN_PHARMACY.name}</span>
            <span className="korean-badge" style={{ backgroundColor: '#5DADE2' }}>한국인</span>
          </div>
          <span className="hospital-name-vi">{KOREAN_PHARMACY.nameVi}</span>
        </div>

        <div className="hospital-info">
          <div className="hospital-row">
            <span style={{ color: primaryColor }}><Icons.Phone /></span>
            <span className="hospital-phone" style={{ color: primaryColor }} onClick={() => handleCall(KOREAN_PHARMACY.phone!)}>
              {KOREAN_PHARMACY.phone}
            </span>
          </div>
          <div className="hospital-row">
            <span style={{ color: '#666666' }}><Icons.Clock /></span>
            <span className="hospital-hours">{KOREAN_PHARMACY.hours}</span>
          </div>
          <div className="hospital-row">
            <span style={{ color: '#666666' }}><Icons.MapPin /></span>
            <span className="hospital-address">{KOREAN_PHARMACY.address}</span>
          </div>
          <div className="hospital-row">
            <span style={{ color: '#999999' }}><Icons.Info /></span>
            <span className="hospital-note">{KOREAN_PHARMACY.note}</span>
          </div>
        </div>

        <div className="pharmacy-actions">
          <button className="pharmacy-button" style={{ backgroundColor: primaryColor }} onClick={() => handleCall(KOREAN_PHARMACY.phone!)}>
            <span style={{ color: '#FFFFFF' }}><Icons.Phone /></span>
            <span className="pharmacy-button-text">전화하기</span>
          </button>
          <button className="pharmacy-button" style={{ backgroundColor: '#FEE500' }} onClick={() => handleOpenKakao(KOREAN_PHARMACY.kakaoId!)}>
            <span style={{ color: '#3C1E1E' }}><Icons.Chat /></span>
            <span className="pharmacy-button-text" style={{ color: '#3C1E1E' }}>카카오톡</span>
          </button>
          <button className="pharmacy-button hospital-button-outline" style={{ borderColor: primaryColor }} onClick={() => handleOpenMap(KOREAN_PHARMACY.address!, KOREAN_PHARMACY.name)}>
            <span style={{ color: primaryColor }}><Icons.Map /></span>
            <span className="pharmacy-button-text" style={{ color: primaryColor }}>지도보기</span>
          </button>
        </div>
      </div>
    </div>
  );

  // 커뮤니티 팁 섹션
  const renderCommunityTip = () => (
    <div className="emergency-section">
      <div className="community-tip-box" style={{ backgroundColor: '#E8F4FD', borderColor: primaryColor }}>
        <div className="community-tip-header">
          <span style={{ color: primaryColor }}><Icons.Information /></span>
          <span className="community-tip-title" style={{ color: primaryColor }}>중요한 Tip!</span>
        </div>
        <p className="community-tip-text">{TIPS.community}</p>

        <div className="dasamo-row" onClick={handleOpenDasamo}>
          <div className="kakao-icon">
            <span style={{ color: '#3C1E1E' }}><Icons.Chat /></span>
          </div>
          <span className="dasamo-name">{DASAMO_INFO.name}</span>
          <span style={{ color: primaryColor }}><Icons.ExternalLink /></span>
        </div>

        <p className="community-tip-subtext">{DASAMO_INFO.description}</p>
      </div>
    </div>
  );

  return (
    <div className="emergency-page">
      <div className="emergency-content">
        {renderEmergencyNumbers()}
        {renderPassportLoss()}
        {renderTheft()}
        {renderAccident()}
        {renderKoreanPharmacy()}
        {renderHospitals()}
        {renderCommunityTip()}
      </div>
    </div>
  );
};

export default EmergencyPage;
export { EmergencyPage };
