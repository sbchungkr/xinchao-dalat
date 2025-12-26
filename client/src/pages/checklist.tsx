import { useState, useEffect } from "react";
import { ChevronDown, ChevronLeft, Edit3, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useTheme } from "@/components/theme-provider";

interface ChecklistLink {
  title: string;
  url: string;
}

interface ChecklistItem {
  id: string;
  title: string;
  expandable?: boolean;
  details?: string;
  links?: ChecklistLink[];
}

const INITIAL_CHECKLIST: ChecklistItem[] = [
  {
    id: "1",
    title: "여권 유효기간 확인",
  },
  {
    id: "2",
    title: "비자 확인 (e-Visa/무비자)",
    expandable: true,
    details: "베트남 e-Visa 신청이 필요한지 확인하세요",
    links: [{ title: "e-Visa 신청하기", url: "https://evisa.xuatnhapcanh.gov.vn" }],
  },
  {
    id: "3",
    title: "트래블 카드 준비",
    expandable: true,
    details: "환전 수수료 절약을 위해 트래블 카드를 준비하세요",
  },
  {
    id: "4",
    title: "필수 앱 설치",
    expandable: true,
    details: "여행 전 필수 앱들을 미리 설치하세요",
    links: [
      { title: "Grab 앱", url: "https://grab.com/download" },
      { title: "Google Maps", url: "https://maps.google.com" },
    ],
  },
  {
    id: "5",
    title: "호텔 예약 확인",
    expandable: true,
  },
  {
    id: "6",
    title: "항공권 확인",
    expandable: true,
  },
  {
    id: "7",
    title: "여행자 보험 가입",
    expandable: true,
  },
  {
    id: "8",
    title: "수하물 규정 확인",
    expandable: true,
    details: "액체류 100ml 이하. 베트남 입국 시 과일 반입 가능. 귀국 시 건어물/말린 과일만 가능.",
  },
];

export default function Checklist() {
  const { primaryColor } = useTheme();
  
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem("checklistChecked");
    return saved ? JSON.parse(saved) : {};
  });
  
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  const [memo, setMemo] = useState<string>(() => {
    const saved = localStorage.getItem("checklistMemo");
    return saved || "";
  });

  useEffect(() => {
    localStorage.setItem("checklistChecked", JSON.stringify(checkedItems));
  }, [checkedItems]);

  useEffect(() => {
    localStorage.setItem("checklistMemo", memo);
  }, [memo]);

  const toggleCheck = (id: string) => {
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
  const completedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <header 
        className="px-4 py-3 sticky top-0 z-40"
        style={{ backgroundColor: primaryColor }}
      >
        <div className="max-w-lg mx-auto">
          <div className="grid grid-cols-[40px_1fr_40px] items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-9 w-9 text-white hover:bg-white/20" data-testid="button-back">
                <ChevronLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex flex-col items-center justify-center text-center">
              <h1 className="text-xl font-bold text-white" data-testid="text-page-title">
                여행 체크리스트
              </h1>
            </div>
            <div />
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto">
        <div className="bg-white dark:bg-[#2A2C2E] rounded-xl shadow-sm mb-4 p-4" data-testid="progress-card">
          <div className="flex items-center justify-between">
            <span className="text-[#1A1A1A] dark:text-[#ECEDEE] font-medium">준비 현황</span>
            <span style={{ color: primaryColor }} className="font-semibold" data-testid="progress-count">
              {completedCount}/{totalCount}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#2A2C2E] rounded-xl shadow-sm overflow-hidden" data-testid="checklist-card">
          {INITIAL_CHECKLIST.map((item, idx) => (
            <div key={item.id} data-testid={`checklist-item-${item.id}`}>
              <div
                className={`flex items-center gap-3 px-4 py-4 cursor-pointer ${
                  idx < INITIAL_CHECKLIST.length - 1 
                    ? "border-b border-[#E8E8E8] dark:border-[#404244]" 
                    : ""
                }`}
                onClick={() => toggleCheck(item.id)}
              >
                <div
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    checkedItems[item.id]
                      ? "border-transparent"
                      : "border-[#D0D0D0] dark:border-[#555555]"
                  }`}
                  style={checkedItems[item.id] ? { backgroundColor: primaryColor, borderColor: primaryColor } : {}}
                >
                  {checkedItems[item.id] && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>
                <span className={`flex-1 text-[15px] ${
                  checkedItems[item.id] 
                    ? "text-[#999999] line-through" 
                    : "text-[#1A1A1A] dark:text-[#ECEDEE]"
                }`}>
                  {item.title}
                </span>
                {item.expandable && (
                  <button
                    className={`p-1 text-[#999999] transition-transform ${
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
                <div className="px-4 pb-4 pt-0 bg-[#F9F9F9] dark:bg-[#232527] border-b border-[#E8E8E8] dark:border-[#404244]">
                  {item.details && (
                    <p className="text-sm text-[#666666] dark:text-[#AAAAAA] mb-2 pl-8">
                      {item.details}
                    </p>
                  )}
                  {item.links?.map((link, linkIdx) => (
                    <button
                      key={linkIdx}
                      className="flex items-center gap-2 pl-8 py-1"
                      onClick={() => openLink(link.url)}
                      data-testid={`link-${item.id}-${linkIdx}`}
                    >
                      <span className="text-sm" style={{ color: primaryColor }}>{link.title}</span>
                      <ExternalLink className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 bg-white dark:bg-[#2A2C2E] rounded-xl shadow-sm p-4" data-testid="memo-section">
          <div className="flex items-center gap-2 mb-3">
            <Edit3 className="w-4 h-4" style={{ color: primaryColor }} />
            <span className="text-[#1A1A1A] dark:text-[#ECEDEE] font-medium">추가 준비물 메모</span>
          </div>
          <textarea
            className="w-full min-h-[80px] p-3 rounded-lg border border-[#E8E8E8] dark:border-[#404244] bg-[#F9F9F9] dark:bg-[#1A1A1A] text-[#1A1A1A] dark:text-[#ECEDEE] text-sm resize-none focus:outline-none focus:ring-2 focus:ring-opacity-50"
            style={{ focusRingColor: primaryColor } as any}
            placeholder="추가로 챙겨야 할 물품을 메모하세요..."
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            data-testid="memo-input"
          />
        </div>
      </main>
    </div>
  );
}
