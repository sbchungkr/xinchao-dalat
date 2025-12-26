// SmartGuide DaNang v2.0 - 체크리스트 상태 관리 훅
// React + Vite 웹앱용 (localStorage 기반)

import { useState, useEffect, useCallback } from 'react';
import { ChecklistItem, INITIAL_CHECKLIST } from './checklist-data';

const STORAGE_KEYS = {
  CHECKLIST_DATA: 'smartguide_checklist_data',
  CHECKLIST_CHECKED: 'smartguide_checklist_checked',
  CHECKLIST_MEMO: 'smartguide_checklist_memo',
};

interface UseChecklistReturn {
  checklist: ChecklistItem[];
  expandedId: string | null;
  additionalMemo: string;
  completedCount: number;
  totalCount: number;
  progressPercent: number;
  isLoading: boolean;
  toggleCheck: (id: string) => void;
  toggleExpand: (id: string) => void;
  setAdditionalMemo: (memo: string) => void;
  saveMemo: () => void;
  resetChecklist: () => void;
}

export function useChecklist(): UseChecklistReturn {
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [additionalMemo, setAdditionalMemoState] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // 데이터 로드
  useEffect(() => {
    loadData();
  }, []);

  const loadData = useCallback(() => {
    setIsLoading(true);
    try {
      // 체크 상태 로드
      const savedChecked = localStorage.getItem(STORAGE_KEYS.CHECKLIST_CHECKED);
      const checkedStates: Record<string, boolean> = savedChecked 
        ? JSON.parse(savedChecked) 
        : {};

      // 저장된 데이터가 있으면 사용, 없으면 기본 데이터
      const savedData = localStorage.getItem(STORAGE_KEYS.CHECKLIST_DATA);
      if (savedData) {
        const parsed: ChecklistItem[] = JSON.parse(savedData);
        const withCheckedStates = parsed.map(item => ({
          ...item,
          checked: checkedStates[item.id] ?? item.checked,
        }));
        setChecklist(withCheckedStates);
      } else {
        const withCheckedStates = INITIAL_CHECKLIST.map(item => ({
          ...item,
          checked: checkedStates[item.id] ?? false,
        }));
        setChecklist(withCheckedStates);
      }

      // 메모 로드
      const savedMemo = localStorage.getItem(STORAGE_KEYS.CHECKLIST_MEMO);
      if (savedMemo) {
        setAdditionalMemoState(savedMemo);
      }
    } catch (error) {
      console.error('Failed to load checklist data:', error);
      setChecklist(INITIAL_CHECKLIST);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 체크 토글
  const toggleCheck = useCallback((id: string) => {
    setChecklist(prev => {
      const updated = prev.map(item =>
        item.id === id ? { ...item, checked: !item.checked } : item
      );

      // 체크 상태 저장
      const checkedStates: Record<string, boolean> = {};
      updated.forEach(item => {
        checkedStates[item.id] = item.checked;
      });
      localStorage.setItem(STORAGE_KEYS.CHECKLIST_CHECKED, JSON.stringify(checkedStates));

      return updated;
    });
  }, []);

  // 확장 토글
  const toggleExpand = useCallback((id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  }, []);

  // 메모 설정
  const setAdditionalMemo = useCallback((memo: string) => {
    setAdditionalMemoState(memo);
  }, []);

  // 메모 저장
  const saveMemo = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHECKLIST_MEMO, additionalMemo);
    } catch (error) {
      console.error('Failed to save memo:', error);
    }
  }, [additionalMemo]);

  // 체크리스트 초기화
  const resetChecklist = useCallback(() => {
    const resetItems = checklist.map(item => ({ ...item, checked: false }));
    setChecklist(resetItems);
    localStorage.removeItem(STORAGE_KEYS.CHECKLIST_CHECKED);
  }, [checklist]);

  // 계산된 값
  const completedCount = checklist.filter(item => item.checked).length;
  const totalCount = checklist.length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return {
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
    resetChecklist,
  };
}
