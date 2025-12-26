// SmartGuide DaNang v2.0 - 체크리스트 페이지 컴포넌트
// React + Vite 웹앱용

import React from 'react';
import { useChecklist } from './useChecklist';
import type { ChecklistItem } from './checklist-data';
import './ChecklistPage.css';

// Feather 아이콘 대체 (react-icons/fi 또는 lucide-react 사용 권장)
// 여기서는 간단한 SVG 아이콘 컴포넌트로 대체
const Icons = {
  Check: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  ChevronDown: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  ),
  ExternalLink: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  ),
  Edit3: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  ),
};

interface ChecklistItemProps {
  item: ChecklistItem;
  isExpanded: boolean;
  onToggleCheck: (id: string) => void;
  onToggleExpand: (id: string) => void;
  primaryColor?: string;
}

const ChecklistItemComponent: React.FC<ChecklistItemProps> = ({
  item,
  isExpanded,
  onToggleCheck,
  onToggleExpand,
  primaryColor = '#5DBDBD',
}) => {
  const openLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="checklist-item">
      <div
        className="item-row"
        onClick={() => onToggleCheck(item.id)}
      >
        <div
          className={`checkbox ${item.checked ? 'checked' : ''}`}
          style={item.checked ? { backgroundColor: primaryColor, borderColor: primaryColor } : {}}
        >
          {item.checked && (
            <span className="checkbox-icon">
              <Icons.Check />
            </span>
          )}
        </div>
        <span className={`item-title ${item.checked ? 'checked' : ''}`}>
          {item.title}
        </span>
        {item.expandable && (
          <div
            className={`expand-button ${isExpanded ? 'expanded' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(item.id);
            }}
          >
            <Icons.ChevronDown />
          </div>
        )}
      </div>

      {isExpanded && item.expandable && (
        <div className="expanded-content">
          {item.details && (
            <p className="details-text">{item.details}</p>
          )}
          {item.links?.map((link, index) => (
            <div
              key={index}
              className="link-button"
              onClick={() => openLink(link.url)}
            >
              <span className="link-text" style={{ color: primaryColor }}>{link.title}</span>
              <span className="link-icon" style={{ color: primaryColor }}>
                <Icons.ExternalLink />
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface ChecklistPageProps {
  primaryColor?: string;
}

const ChecklistPage: React.FC<ChecklistPageProps> = ({
  primaryColor = '#5DBDBD',
}) => {
  const {
    checklist,
    expandedId,
    additionalMemo,
    completedCount,
    totalCount,
    progressPercent,
    isLoading,
    toggleCheck,
    toggleExpand,
    setAdditionalMemo,
    saveMemo,
  } = useChecklist();

  if (isLoading) {
    return (
      <div className="checklist-page">
        <div className="loading-container">
          <div className="loading-spinner" style={{ borderTopColor: primaryColor }} />
        </div>
      </div>
    );
  }

  return (
    <div className="checklist-page">
      {/* 준비 현황 카드 */}
      <div className="progress-card">
        <div className="progress-header">
          <span className="progress-title">준비 현황</span>
          <span className="progress-count" style={{ color: primaryColor }}>
            {completedCount}/{totalCount}
          </span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: primaryColor,
            }}
          />
        </div>
      </div>

      {/* 체크리스트 카드 */}
      <div className="checklist-card">
        {checklist.map((item) => (
          <ChecklistItemComponent
            key={item.id}
            item={item}
            isExpanded={expandedId === item.id}
            onToggleCheck={toggleCheck}
            onToggleExpand={toggleExpand}
            primaryColor={primaryColor}
          />
        ))}
      </div>

      {/* 메모 섹션 */}
      <div className="memo-section">
        <div className="memo-header">
          <span className="memo-icon" style={{ color: primaryColor }}>
            <Icons.Edit3 />
          </span>
          <span className="memo-title">추가 준비물 메모</span>
        </div>
        <textarea
          className="memo-input"
          placeholder="추가로 챙겨야 할 물품을 메모하세요..."
          value={additionalMemo}
          onChange={(e) => setAdditionalMemo(e.target.value)}
          onBlur={saveMemo}
        />
      </div>
    </div>
  );
};

export default ChecklistPage;

// Named export도 제공
export { ChecklistPage };
