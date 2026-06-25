import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronDown, ExternalLink, ClipboardCheck, Edit3, Lightbulb, Loader2 } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { PageHeader } from "@/components/page-header";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ChecklistLink {
  title: string;
  url: string;
}

interface DetailGroup {
  text: string;
  links?: ChecklistLink[];
  isTip?: boolean;
  isSubItem?: boolean;
}

interface ChecklistItem {
  id: string;
  title: string;
  expandable?: boolean;
  detailGroups?: DetailGroup[];
  tip?: string;
}

const INITIAL_CHECKLIST: ChecklistItem[] = [
  {
    id: "1",
    title: "여권",
    expandable: true,
    detailGroups: [
      { text: "여행시작일 기준 유효기간 6개월 남았는지 확인" },
      { text: "여권에 찢어진 부분이나 손상된 부분이 없는지 확인" }
    ],
  },
  {
    id: "2",
    title: "비자 확인 (무비자/e-Visa)",
    expandable: true,
    detailGroups: [
      { text: "비자별 체류기간 확인" },
      { text: "무비자 체류기간 : 45일" },
      { 
        text: "e-Visa 체류기간 : 90일, 출발 2주일 전 신청",
        links: [
          { title: "e-Visa 신청하기", url: "https://evisa.xuatnhapcanh.gov.vn" },
          { title: "e-Visa 신청방법 안내", url: "https://www.0404.go.kr/consulate/visa.jsp" }
        ]
      }
    ],
  },
  {
    id: "3",
    title: "현금/트래블카드/GLN 준비",
    expandable: true,
    detailGroups: [
      { text: "시중은행에서 달러환전" },
      { text: "5만원권 : 달랏 환전소에서 5만원권 → 베트남동으로 환전가능" },
      { text: "트래블카드 (하나 트래블로그, 신한 SOL 카드등) 사전발급" },
      { text: "환전율은 2026년 4월 현재 달러 > 5만원권 >= 트래블카드 순으로 좋음" },
      { text: "카드없이 QR로 결제시 GLN어플 설치후 계좌연동" }
    ],
  },
  {
    id: "4",
    title: "필수 앱 설치",
    expandable: true,
    detailGroups: [
      { 
        text: "필수 앱 : Grab앱 설치 후 결제 카드등록 필수",
        links: [
          { title: "Google Maps", url: "https://maps.google.com" },
          { title: "Grab 앱", url: "https://grab.com/download" }
        ]
      },
      { 
        text: "선택 앱 : 여행 액티비티 예약용",
        links: [
          { title: "Klook", url: "https://www.klook.com" },
          { title: "KKday", url: "https://www.kkday.com" }
        ]
      }
    ],
  },
  {
    id: "5",
    title: "호텔 예약 확인",
    expandable: true,
    detailGroups: [
      { text: "아고다, 트립닷컴, 부킹닷컴 등에서 호텔 예약확인 및 예약확정서 저장" },
      { text: "장기거주자인 경우 원룸, 아파트 등을 출발 한달 전 사전예약 (Zalo, 페이스북 이용)" }
    ],
  },
  {
    id: "6",
    title: "항공권 예약",
    expandable: true,
    detailGroups: [
      { text: "네이버항공권, 스카이스캐너, 트립닷컴 등에서 항공권 가격 비교 후 예약 (일반적으로 2~3달 전에 예약하는 것이 가장 저렴)" },
      { text: "국내 저가항공사 이코노미석 기준 달랏왕복 항공권 가격(2026년 1월기준)" },
      { text: "비수기(3월~5월, 9월~11월): 20~30만원선", isSubItem: true },
      { text: "성수기(12~2월, 6월~8월): 30~50만원선", isSubItem: true },
      { text: "극성수기(연말연초, 설날연휴, 추석연휴): 50~70만원선", isSubItem: true },
      { text: "가격비교사이트의 가격과 항공사 공식홈페이지 가격차이가 크지 않으면 항공사 홈페이지에서 예약추천 (일정 취소, 변경, 수하물 추가, 좌석선택 등의 이점이 많음)" }
    ],
  },
  {
    id: "7",
    title: "공항수속 준비",
    expandable: true,
    detailGroups: [
      { text: "스마트폰에 항공권 이미지 저장" },
      { text: "무비자인 경우 귀국편 항공권을 출발공항 카운터에서 확인하므로 귀국편 항공권 예약필수" },
      { text: "국내항공사 모두 24시간내 예약 취소시 취소수수료 무료이므로 출국수속 후 예약취소", isTip: true },
      { text: "항공사에서 지원하는 경우 출발 24~48시간 전 사전 인터넷 체크인" },
      { text: "공항 터미널 및 항공사 체크인 카운터 위치 확인" },
      { text: "공항 리무진버스 사전 예약" }
    ],
  },
  {
    id: "8",
    title: "여행자 보험 가입",
    expandable: true,
    detailGroups: [
      { 
        text: "해외 여행자 보험 보장, 가격비교 후 가입 추천",
        links: [
          { title: "네이버 해외여행보험 가격비교", url: "https://insurance.pay.naver.com/travel" }
        ]
      }
    ],
  },
  {
    id: "9",
    title: "여행용품 준비",
    expandable: true,
    detailGroups: [
      { text: "필수용품 : 의류, 속옷, 신발, 세면도구, 화장품, 의약품, 전자기기 등" },
      { text: "선택용품 : 유심/e심/와이파이 도시락 준비(인터넷 사전구입), 동 지갑, 필터 샤워기, 휴대용 저울, 여행용 지퍼백, 물티슈, 우산, 우의 등" }
    ],
    tip: "여행용품은 대부분 현지에서 구입가능 하므로 짐의 부피를 줄이는것이 좋음"
  },
  {
    id: "10",
    title: "수하물 및 반입규정 확인",
    expandable: true,
    detailGroups: [
      { text: "항공사 기내/위탁 수하물 규정 (무게, 반입금지품목, 스포츠용품 등) 미리 확인" },
      { text: "기내 수하물 규정 : 액체류 용기당 100ml 이하, 전자담배 반입금지" },
      { text: "베트남 입국 시 5000달러 상당의 현금은 무신고 입국 가능 (5000달러 이상은 세관신고 필)" },
      { text: "베트남 입국 시 과일 (딸기, 귤, 포도 등) 반입 가능" },
      { text: "한국 귀국 시 농수축산물 반입 엄격히 금지 (건어물, 견과류, 말린 과일은 가능)" }
    ],
  },
];

export default function Checklist() {
  const { primaryColor } = useTheme();
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [localCheckedItems, setLocalCheckedItems] = useState<Record<string, boolean>>({});
  const [localMemo, setLocalMemo] = useState<string>("");
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const migrationDoneRef = useRef<boolean>(false);

  // Fetch checklist from server
  const { data: serverData, isLoading, isError, isSuccess } = useQuery<{ checkedItems: Record<string, boolean>; memo: string }>({
    queryKey: ['/api/checklist'],
    enabled: isAuthenticated && !!user?.id,
    staleTime: 1000 * 30,
    retry: 2,
  });

  // Update local state when server data arrives
  useEffect(() => {
    if (serverData) {
      setLocalCheckedItems(serverData.checkedItems || {});
      setLocalMemo(serverData.memo || "");
    }
  }, [serverData]);

  // Migrate localStorage to server on first load (only if server fetch succeeded and server has no data)
  useEffect(() => {
    // Only run migration after successful fetch, not on errors
    if (!isAuthenticated || !user?.id || migrationDoneRef.current || isLoading || isError || !isSuccess) return;
    
    const migrateFromLocalStorage = async () => {
      try {
        const savedChecked = localStorage.getItem("checklistChecked");
        const savedMemo = localStorage.getItem("checklistMemo");
        
        // Only migrate if localStorage has data AND server has no data (empty checkedItems)
        const serverIsEmpty = !serverData || (Object.keys(serverData.checkedItems || {}).length === 0 && !serverData.memo);
        
        if ((savedChecked || savedMemo) && serverIsEmpty) {
          const checkedItems = savedChecked ? JSON.parse(savedChecked) : {};
          const memo = savedMemo || "";
          
          await apiRequest('PUT', '/api/checklist', { checkedItems, memo });
          
          localStorage.removeItem("checklistChecked");
          localStorage.removeItem("checklistMemo");
          
          queryClient.invalidateQueries({ queryKey: ['/api/checklist'] });
        } else if (savedChecked || savedMemo) {
          // Server has data, just clear localStorage to avoid confusion
          localStorage.removeItem("checklistChecked");
          localStorage.removeItem("checklistMemo");
        }
      } catch (error) {
        console.error("Migration error:", error);
      }
      migrationDoneRef.current = true;
    };
    
    migrateFromLocalStorage();
  }, [isAuthenticated, user?.id, queryClient, isLoading, isError, isSuccess, serverData]);

  // Mutation to update checklist on server
  const updateMutation = useMutation({
    mutationFn: async (data: { checkedItems?: Record<string, boolean>; memo?: string }) => {
      await apiRequest('PUT', '/api/checklist', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/checklist'] });
    },
    onError: () => {
      toast({ title: "저장 실패", description: "다시 시도해주세요.", variant: "destructive" });
    },
  });

  // Debounced save function
  const debouncedSave = useCallback((checkedItems: Record<string, boolean>, memo: string) => {
    if (!isAuthenticated || !user?.id) return;
    
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    debounceTimerRef.current = setTimeout(() => {
      updateMutation.mutate({ checkedItems, memo });
    }, 500);
  }, [isAuthenticated, user?.id, updateMutation]);

  // If not authenticated, use localStorage as fallback
  const checkedItems = isAuthenticated ? localCheckedItems : (() => {
    const saved = localStorage.getItem("checklistChecked");
    return saved ? JSON.parse(saved) : {};
  })();
  
  const memo = isAuthenticated ? localMemo : (localStorage.getItem("checklistMemo") || "");

  const setCheckedItems = (updater: Record<string, boolean> | ((prev: Record<string, boolean>) => Record<string, boolean>)) => {
    const newValue = typeof updater === 'function' ? updater(localCheckedItems) : updater;
    setLocalCheckedItems(newValue);
    if (isAuthenticated) {
      debouncedSave(newValue, localMemo);
    } else {
      localStorage.setItem("checklistChecked", JSON.stringify(newValue));
    }
  };

  const handleSetMemo = (value: string) => {
    if (isAuthenticated && isLoading) return;
    setLocalMemo(value);
    if (isAuthenticated) {
      debouncedSave(localCheckedItems, value);
    } else {
      localStorage.setItem("checklistMemo", value);
    }
  };

  // Prevent edits while loading server data
  const isEditable = !isAuthenticated || (!isLoading && serverData !== undefined);

  const toggleCheck = (id: string) => {
    if (!isEditable) return;
    setCheckedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const openLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const totalCount = INITIAL_CHECKLIST.length;
  const completedCount = INITIAL_CHECKLIST.filter(item => checkedItems[item.id]).length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#111214] pb-20">
      <PageHeader 
        title="여행 체크리스트"
        subtitle="출발 전 꼭 확인하세요"
        icon={ClipboardCheck}
      />
      <main className="px-4 py-5 max-w-lg lg:max-w-3xl mx-auto">
        <div className="mb-5">
          <p className="text-[13px] font-semibold text-[#8E8E93] dark:text-[#98989D]">TRAVEL READY</p>
          <h2 className="mt-1 text-[28px] leading-tight font-semibold tracking-normal text-[#1D1D1F] dark:text-[#F5F5F7]">여행 준비물 체크</h2>
        </div>

        <div className="bg-white/95 dark:bg-[#1C1C1E] rounded-[28px] shadow-[0_10px_30px_rgba(0,0,0,0.06)] mb-5 p-5 border border-white/70 dark:border-white/5" data-testid="progress-card">
          <div className="flex items-end justify-between gap-4 mb-4">
            <div>
              <span className="text-[13px] font-medium text-[#8E8E93] dark:text-[#98989D]">여행준비 현황</span>
              <div className="mt-1 text-[34px] leading-none font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]" data-testid="progress-count">
                {progressPercent}%
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-full text-sm font-semibold" style={{ color: primaryColor, backgroundColor: `${primaryColor}14` }}>
              {completedCount}/{totalCount} 완료
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#E5E5EA] dark:bg-[#2C2C2E] rounded-full overflow-hidden" data-testid="progress-bar">
            <div 
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{ 
                width: `${progressPercent}%`,
                backgroundColor: primaryColor
              }}
            />
          </div>
        </div>

        {isAuthenticated && isLoading && (
          <div className="flex items-center justify-center py-8 text-[#8E8E93]" data-testid="checklist-loading">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            <span>불러오는 중...</span>
          </div>
        )}

        <div className={`bg-white/95 dark:bg-[#1C1C1E] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] overflow-hidden border border-white/70 dark:border-white/5 ${isAuthenticated && isLoading ? 'opacity-50 pointer-events-none' : ''}`} data-testid="checklist-card">
          {INITIAL_CHECKLIST.map((item, idx) => (
            <div key={item.id} data-testid={`checklist-item-${item.id}`}>
              <div
                className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-colors hover:bg-[#F5F5F7] dark:hover:bg-[#242426] ${
                  idx < INITIAL_CHECKLIST.length - 1 ? "border-b border-[#E5E5EA] dark:border-[#2C2C2E]" : ""
                }`}
                onClick={() => toggleCheck(item.id)}
              >
                <div
                  className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 transition-all ${
                    checkedItems[item.id]
                      ? "border-transparent"
                      : "border-[#C7C7CC] dark:border-[#48484A] bg-[#F2F2F7] dark:bg-[#2C2C2E]"
                  }`}
                  style={checkedItems[item.id] ? { backgroundColor: primaryColor, borderColor: primaryColor } : {}}
                >
                  {checkedItems[item.id] && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>
                <span className={`flex-1 text-[16px] leading-snug font-medium ${
                  checkedItems[item.id] 
                    ? "text-[#8E8E93] line-through" 
                    : "text-[#1D1D1F] dark:text-[#F5F5F7]"
                }`}>
                  {item.title}
                </span>
                {item.expandable && (
                  <button
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-[#8E8E93] bg-[#F2F2F7] dark:bg-[#2C2C2E] transition-transform ${
                      expandedId === item.id ? "rotate-180" : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpand(item.id);
                    }}
                    data-testid={`expand-${item.id}`}
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                )}
              </div>
              
              {expandedId === item.id && item.expandable && (
                <div className={`px-4 pb-4 pt-2 bg-[#F9F9FB] dark:bg-[#161618] ${
                  idx < INITIAL_CHECKLIST.length - 1 ? "border-b border-[#E5E5EA] dark:border-[#2C2C2E]" : ""
                }`}>
                  {item.detailGroups && item.detailGroups.map((group, groupIdx) => (
                    <div key={groupIdx}>
                      {group.isTip ? (
                        <div className="flex items-start gap-2 mt-2 p-3 rounded-2xl" style={{ backgroundColor: `${primaryColor}12` }}>
                          <Lightbulb className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: primaryColor }} />
                          <span className="text-[14px] leading-relaxed" style={{ color: primaryColor }}>{group.text}</span>
                        </div>
                      ) : group.isSubItem ? (
                        <div className="pl-9 py-1 leading-tight">
                          <span className="text-[14px] text-[#6E6E73] dark:text-[#AEAEB2]">{group.text}</span>
                        </div>
                      ) : (
                        <div className="flex items-start gap-2 pl-1 py-1.5">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#C7C7CC] dark:bg-[#636366] flex-shrink-0" />
                          <span className="text-[14px] text-[#6E6E73] dark:text-[#AEAEB2] leading-relaxed">{group.text}</span>
                        </div>
                      )}
                      {group.links && group.links.length > 0 && (
                        <div className="flex flex-wrap gap-2 pl-3 mt-2 mb-2">
                          {group.links.map((link, linkIdx) => (
                            <button
                              key={linkIdx}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium transition-opacity active:opacity-70"
                              style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}
                              onClick={(e) => {
                                e.stopPropagation();
                                openLink(link.url);
                              }}
                              data-testid={`link-${item.id}-${groupIdx}-${linkIdx}`}
                            >
                              <span>{link.title}</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {item.tip && (
                    <div className="flex items-start gap-2 mt-3 p-3 rounded-2xl" style={{ backgroundColor: `${primaryColor}12` }}>
                      <Lightbulb className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: primaryColor }} />
                      <span className="text-[14px] leading-relaxed" style={{ color: primaryColor }}>{item.tip}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-5 bg-white/95 dark:bg-[#1C1C1E] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] p-4 border border-white/70 dark:border-white/5" data-testid="memo-section">
          <div className="flex items-center gap-2 mb-3">
            <Edit3 className="w-4 h-4" style={{ color: primaryColor }} />
            <span className="text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold">추가 준비물 메모</span>
          </div>
          <textarea
            className="w-full min-h-[96px] p-4 rounded-2xl border border-[#E5E5EA] dark:border-[#2C2C2E] bg-[#F9F9FB] dark:bg-[#111214] text-[#1D1D1F] dark:text-[#F5F5F7] text-[15px] leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-opacity-50 disabled:opacity-50 placeholder:text-[#8E8E93]"
            style={{ focusRingColor: primaryColor } as any}
            placeholder="추가로 챙겨야 할 물품을 메모하세요..."
            value={memo}
            onChange={(e) => handleSetMemo(e.target.value)}
            disabled={isAuthenticated && isLoading}
            data-testid="memo-input"
          />
        </div>

        <div className="mt-6" data-testid="flight-links-section">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-[17px] text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold">항공편 조회</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
          <a
            href="https://www.flightradar24.com/airport/icn/departures"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-2 bg-white/95 dark:bg-[#1C1C1E] rounded-[22px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] p-4 border border-white/70 dark:border-white/5 active:scale-[0.99] transition-transform"
            data-testid="link-icn-departures"
          >
            <img src="/flightradar24-logo.jpg" alt="Flightradar24" className="w-14 h-14 rounded-xl object-cover" />
            <span className="text-[15px] font-semibold text-center text-[#1D1D1F] dark:text-[#F5F5F7]">인천공항 출발</span>
            <span className="flex items-center gap-1 text-sm mt-1" style={{ color: primaryColor }}>
              Flightradar24 <ExternalLink className="w-3.5 h-3.5" />
            </span>
          </a>
          <a
            href="https://www.flightradar24.com/airport/dad/departures"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-2 bg-white/95 dark:bg-[#1C1C1E] rounded-[22px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] p-4 border border-white/70 dark:border-white/5 active:scale-[0.99] transition-transform"
            data-testid="link-dad-departures"
          >
            <img src="/flightradar24-logo.jpg" alt="Flightradar24" className="w-14 h-14 rounded-xl object-cover" />
            <span className="text-[15px] font-semibold text-center text-[#1D1D1F] dark:text-[#F5F5F7]">달랏공항 출발</span>
            <span className="flex items-center gap-1 text-sm mt-1" style={{ color: primaryColor }}>
              Flightradar24 <ExternalLink className="w-3.5 h-3.5" />
            </span>
          </a>
          </div>
        </div>

        <div className="mt-6" data-testid="airport-status-section">
          <div className="flex items-center gap-2 mb-3 px-1">
            <span className="text-[17px] text-[#1D1D1F] dark:text-[#F5F5F7] font-semibold">인천공항 실시간 상황</span>
            <a
              href="https://airport-now.kr/"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto flex items-center gap-1 text-xs text-[#8E8E93] hover:text-[#6E6E73]"
              data-testid="airport-external-link"
            >
              새 탭에서 열기
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="bg-white/95 dark:bg-[#1C1C1E] rounded-[24px] shadow-[0_10px_30px_rgba(0,0,0,0.05)] overflow-hidden border border-white/70 dark:border-white/5">
          <iframe
            src="https://airport-now.kr/"
            title="인천공항 실시간 상황"
            className="w-full border-0"
            style={{ height: "600px" }}
            loading="lazy"
            data-testid="airport-iframe"
          />
          </div>
        </div>
      </main>
    </div>
  );
}
