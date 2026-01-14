import { AlertTriangle, Phone, Shield, Flag, MapPin, Clock, Info, Map, MessageCircle, Lightbulb, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { useTheme } from "@/components/theme-provider";
import {
  EMERGENCY_NUMBERS,
  HOSPITALS,
  KOREAN_PHARMACY,
  PASSPORT_LOSS_STEPS,
  THEFT_STEPS,
  ACCIDENT_STEPS,
  DASAMO_INFO,
  TIPS,
} from "@/lib/emergency-data";
import "@/styles/emergency.css";

export default function Emergency() {
  const { primaryColor } = useTheme();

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

  const renderEmergencyNumbers = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#FF4444' }}>
          <Phone className="w-[18px] h-[18px] text-white" />
        </div>
        <h2 className="section-title">긴급 전화번호</h2>
      </div>

      <div className="emergency-grid">
        <button className="emergency-button" style={{ backgroundColor: '#2E7D32' }} onClick={() => handleCall(EMERGENCY_NUMBERS.police)} data-testid="button-call-police">
          <Shield className="w-6 h-6 text-white" />
          <span className="emergency-button-label">경찰 (공안)</span>
          <span className="emergency-button-number">113</span>
        </button>

        <button className="emergency-button" style={{ backgroundColor: '#FF9800' }} onClick={() => handleCall(EMERGENCY_NUMBERS.ambulance)} data-testid="button-call-ambulance">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <path d="M18.92 9.01C18.72 8.42 18.16 8 17.5 8H16V6c0-.55-.45-1-1-1H6c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h.05c.5 1.14 1.64 2 3 2s2.5-.86 3-2h5.9c.5 1.14 1.64 2 3 2s2.5-.86 3-2c.55 0 1-.45 1-1v-3c0-.5-.37-.93-.86-.98l-4.17-.41zM9 18c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2.5-5H10V9h2v4zm1.5 0V9h2.5l.5 4h-3zm7.5 5c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/>
          </svg>
          <span className="emergency-button-label">구급차</span>
          <span className="emergency-button-number">115</span>
        </button>

        <button className="emergency-button" style={{ backgroundColor: '#D32F2F' }} onClick={() => handleCall(EMERGENCY_NUMBERS.fire)} data-testid="button-call-fire">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
            <path d="M22.9 10.69l-1.44-4.32C21.18 5.55 20.42 5 19.56 5H19V4c0-.55-.45-1-1-1h-1c-.55 0-1 .45-1 1v1h-2c-1.1 0-2 .9-2 2v4H6.83c-.38 0-.74.15-1.01.44L4.11 13.2c-.15.17-.23.39-.23.61V16c0 .55.45 1 1 1h.05c.24-1.7 1.71-3 3.46-3s3.22 1.3 3.46 3h5.53c.24-1.7 1.71-3 3.46-3s3.22 1.3 3.46 3H22c.55 0 1-.45 1-1v-4c0-.26-.1-.51-.28-.69l-.82-.82zM8.39 17c-.27 0-.54-.15-.67-.38-.13-.23-.13-.52 0-.76.13-.23.4-.38.67-.38.55 0 1 .45 1 1s-.45 1-1 1zm8.22-8H14V7h4.56l.67 2h-2.62zm5 8c-.27 0-.54-.15-.67-.38-.13-.23-.13-.52 0-.76.13-.23.4-.38.67-.38.55 0 1 .45 1 1s-.45 1-1 1z"/>
          </svg>
          <span className="emergency-button-label">소방서</span>
          <span className="emergency-button-number">114</span>
        </button>
      </div>

      <div className="embassy-card" style={{ backgroundColor: '#F8F9FA', borderColor: primaryColor }}>
        <div className="embassy-header">
          <Flag className="w-5 h-5" style={{ color: primaryColor }} />
          <span className="embassy-title">주 다낭 대한민국 총영사관</span>
        </div>
        <div className="embassy-info">
          <div className="embassy-row">
            <span className="embassy-label">홈페이지:</span>
            <span className="embassy-phone" style={{ color: primaryColor }} onClick={() => window.open('https://danang.mofa.go.kr/vn-danang-ko/index.do', '_blank')} data-testid="link-consulate-web">
              danang.mofa.go.kr
            </span>
          </div>
          <div className="embassy-row">
            <span className="embassy-label">대표전화(근무시간):</span>
            <span className="embassy-phone" style={{ color: primaryColor }} onClick={() => handleCall('+84-23-6356-6100')} data-testid="link-consulate-phone">
              +84-23-6356-6100
            </span>
          </div>
          <div className="embassy-row">
            <span className="embassy-label">긴급전화(근무시간 외):</span>
            <span className="embassy-phone" style={{ color: primaryColor }} onClick={() => handleCall('+84-93-112-0404')} data-testid="link-consulate-emergency">
              +84-93-112-0404
            </span>
          </div>
          <div className="embassy-row">
            <span className="embassy-label">영사콜센터:</span>
            <span className="embassy-phone" style={{ color: primaryColor }} onClick={() => handleCall('+82-2-3210-0404')} data-testid="link-hotline-phone">
              +82-2-3210-0404
            </span>
          </div>
          <span className="embassy-note">* 영사콜센터: 사건사고, 베트남어 통역 제공</span>
        </div>
      </div>
    </div>
  );

  const renderPassportLoss = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#5B8DEF' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M6 2c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2H6zm6 4c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm6 14H6v-1c0-2 4-3.1 6-3.1s6 1.1 6 3.1v1z"/>
          </svg>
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
          <Lightbulb className="w-[18px] h-[18px] text-[#FFB800]" />
          <span className="tip-label">Tip</span>
        </div>
        <p className="tip-text">{TIPS.passport}</p>
      </div>
    </div>
  );

  const renderTheft = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#9B59B6' }}>
          <AlertTriangle className="w-[18px] h-[18px] text-white" />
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
          <Lightbulb className="w-[18px] h-[18px] text-[#FFB800]" />
          <span className="tip-label">Tip</span>
        </div>
        <p className="tip-text">{TIPS.theft}</p>
      </div>
    </div>
  );

  const renderAccident = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#E74C3C' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/>
          </svg>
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

      <div className="tip-box" style={{ backgroundColor: '#FFF9E6' }}>
        <div className="tip-header">
          <Lightbulb className="w-[18px] h-[18px] text-[#FFB800]" />
          <span className="tip-label">Tip</span>
        </div>
        <p className="tip-text">{TIPS.accident}</p>
      </div>
    </div>
  );

  const renderKoreanPharmacy = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#5DADE2' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M4.22 11.29l5.5-5.5c1.56-1.56 4.09-1.56 5.66 0 1.56 1.56 1.56 4.09 0 5.66l-5.5 5.5c-1.56 1.56-4.09 1.56-5.66 0-1.56-1.57-1.56-4.1 0-5.66zm10.32 1.92l1.41-1.41-4.95-4.95-1.41 1.41 4.95 4.95z"/>
          </svg>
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
            <Phone className="w-[14px] h-[14px]" style={{ color: primaryColor }} />
            <span className="hospital-phone" style={{ color: primaryColor }} onClick={() => handleCall(KOREAN_PHARMACY.phone!)} data-testid="link-pharmacy-phone">
              {KOREAN_PHARMACY.phone}
            </span>
          </div>
          <div className="hospital-row">
            <Clock className="w-[14px] h-[14px] text-[#666666]" />
            <span className="hospital-hours">{KOREAN_PHARMACY.hours}</span>
          </div>
          <div className="hospital-row">
            <MapPin className="w-[14px] h-[14px] text-[#666666]" />
            <span className="hospital-address">{KOREAN_PHARMACY.address}</span>
          </div>
          <div className="hospital-row">
            <Info className="w-[14px] h-[14px] text-[#999999]" />
            <span className="hospital-note">{KOREAN_PHARMACY.note}</span>
          </div>
        </div>

        <div className="pharmacy-actions">
          <button className="pharmacy-button" style={{ backgroundColor: primaryColor }} onClick={() => handleCall(KOREAN_PHARMACY.phone!)} data-testid="button-pharmacy-call">
            <Phone className="w-[14px] h-[14px] text-white" />
            <span className="pharmacy-button-text">전화하기</span>
          </button>
          <button className="pharmacy-button" style={{ backgroundColor: '#FEE500' }} onClick={() => handleOpenKakao(KOREAN_PHARMACY.kakaoId!)} data-testid="button-pharmacy-kakao">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#3C1E1E">
              <path d="M12 3C6.48 3 2 6.58 2 11c0 2.86 1.91 5.35 4.72 6.74-.16.62-.63 2.32-.72 2.68-.12.46.17.45.36.33.15-.1 2.37-1.61 3.33-2.25.75.11 1.53.17 2.31.17 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/>
            </svg>
            <span className="pharmacy-button-text" style={{ color: '#3C1E1E' }}>카카오톡</span>
          </button>
          <button className="hospital-button hospital-button-outline" style={{ borderColor: primaryColor }} onClick={() => handleOpenMap(KOREAN_PHARMACY.address!, KOREAN_PHARMACY.name)} data-testid="button-pharmacy-map">
            <Map className="w-[14px] h-[14px]" style={{ color: primaryColor }} />
            <span className="hospital-button-text" style={{ color: primaryColor }}>지도보기</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderHospitals = () => (
    <div className="emergency-section">
      <div className="section-header">
        <div className="icon-badge" style={{ backgroundColor: '#27AE60' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10zm-2-8h-2v2h2v-2zm0 4h-2v2h2v-2z"/>
          </svg>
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
              <Phone className="w-[14px] h-[14px]" style={{ color: primaryColor }} />
              <span className="hospital-phone" style={{ color: primaryColor }} onClick={() => hospital.phone && handleCall(hospital.phone)} data-testid={`link-hospital-phone-${index}`}>
                {hospital.phone}
              </span>
            </div>
            <div className="hospital-row">
              <Clock className="w-[14px] h-[14px] text-[#666666]" />
              <span className="hospital-hours">{hospital.hours}</span>
            </div>
            <div className="hospital-row">
              <MapPin className="w-[14px] h-[14px] text-[#666666]" />
              <span className="hospital-address">{hospital.address}</span>
            </div>
            {hospital.note && (
              <div className="hospital-row">
                <Info className="w-[14px] h-[14px] text-[#999999]" />
                <span className="hospital-note">{hospital.note}</span>
              </div>
            )}
          </div>

          <div className="hospital-actions">
            <button className="hospital-button" style={{ backgroundColor: primaryColor }} onClick={() => hospital.phone && handleCall(hospital.phone)} data-testid={`button-hospital-call-${index}`}>
              <Phone className="w-[14px] h-[14px] text-white" />
              <span className="hospital-button-text">전화하기</span>
            </button>
            <button className="hospital-button hospital-button-outline" style={{ borderColor: primaryColor }} onClick={() => hospital.address && handleOpenMap(hospital.address, hospital.name)} data-testid={`button-hospital-map-${index}`}>
              <Map className="w-[14px] h-[14px]" style={{ color: primaryColor }} />
              <span className="hospital-button-text" style={{ color: primaryColor }}>지도보기</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  const renderCommunityTip = () => (
    <div className="emergency-section">
      <div className="community-tip-box">
        <div className="community-tip-header">
          <div className="info-icon-inverted" style={{ backgroundColor: primaryColor }}>
            <span className="text-white font-bold text-sm">i</span>
          </div>
          <span className="community-tip-title" style={{ color: primaryColor }}>중요한 Tip!</span>
        </div>
        <p className="community-tip-text">{TIPS.community}</p>

        <div className="dasamo-row" onClick={handleOpenDasamo} data-testid="link-dasamo">
          <div className="kakao-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#3C1E1E">
              <path d="M12 3C6.48 3 2 6.58 2 11c0 2.86 1.91 5.35 4.72 6.74-.16.62-.63 2.32-.72 2.68-.12.46.17.45.36.33.15-.1 2.37-1.61 3.33-2.25.75.11 1.53.17 2.31.17 5.52 0 10-3.58 10-8s-4.48-8-10-8z"/>
            </svg>
          </div>
          <span className="dasamo-name">{DASAMO_INFO.name}</span>
          <ExternalLink className="w-[14px] h-[14px]" style={{ color: primaryColor }} />
        </div>

        <p className="community-tip-subtext">{DASAMO_INFO.description}</p>
      </div>
    </div>
  );

  return (
    <div className="emergency-page">
      <PageHeader 
        title="긴급상황 발생시"
        subtitle="긴급 연락처 및 대처 방법"
        icon={AlertTriangle}
      />
      
      <div className="emergency-content">
        {renderEmergencyNumbers()}
        
        <div className="emergency-card-grid">
          {renderPassportLoss()}
          {renderTheft()}
          {renderAccident()}
          {renderKoreanPharmacy()}
        </div>
        
        {renderHospitals()}
        {renderCommunityTip()}
      </div>
    </div>
  );
}
