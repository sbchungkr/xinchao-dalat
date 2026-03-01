import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/components/theme-provider";
import { useQuery } from "@tanstack/react-query";
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  BarChart3,
  FolderOpen,
  LogOut,
  Menu,
  Store,
  ClipboardList,
  MessageSquare,
  Shield,
  ArrowLeft,
  Megaphone,
  Briefcase,
  AlertTriangle,
  X,
  ExternalLink
} from "lucide-react";
import { useState, useEffect } from "react";
import logoIcon from "@assets/씬짜오다낭_-_복사본_1768832642456.jpg";

interface AdminLayoutProps {
  children: React.ReactNode;
}

interface EmergencyInquiry {
  id: string;
  userId: string;
  title: string;
  content: string;
  createdAt: string;
  status: string;
}

const menuItems = [
  { path: "/admin", icon: LayoutDashboard, label: "대시보드", subtitle: "주요 지표 및 통계", exact: true },
  { path: "/admin/users", icon: Users, label: "사용자 관리", subtitle: "회원 목록 및 권한 관리" },
  { path: "/admin/business-approvals", icon: Store, label: "업소 관리", subtitle: "업소 승인 및 관리" },
  { path: "/admin/business-registrations", icon: ClipboardList, label: "사업자 관리", subtitle: "입점 신청 및 파트너 게시판" },
  { path: "/admin/inquiries", icon: MessageSquare, label: "문의 관리", subtitle: "고객 문의 응대" },
  { path: "/admin/announcements", icon: Megaphone, label: "공지/알림 관리", subtitle: "공지사항 및 알림 전송" },
  { path: "/admin/premium-content", icon: FolderOpen, label: "게시판정보 관리", subtitle: "커뮤니티 게시판 관리" },
  { path: "/admin/payments", icon: CreditCard, label: "결제/구독", subtitle: "결제 및 구독 관리" },
  { path: "/admin/sales-leads", icon: Briefcase, label: "영업 관리", subtitle: "입점 영업 장부 관리" },
  { path: "/admin/analytics", icon: BarChart3, label: "분석 리포트", subtitle: "데이터 분석 및 리포트" },
];

function getSeenIds(): Set<string> {
  try {
    const stored = localStorage.getItem("emergencySeenIds");
    return new Set(stored ? JSON.parse(stored) : []);
  } catch {
    return new Set();
  }
}

function saveSeenIds(ids: Set<string>) {
  try {
    localStorage.setItem("emergencySeenIds", JSON.stringify([...ids]));
  } catch {}
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { primaryColor } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [seenIds, setSeenIds] = useState<Set<string>>(getSeenIds);

  const { data: emergencyData } = useQuery<{ count: number; items: EmergencyInquiry[] }>({
    queryKey: ["/api/admin/emergency-notices/pending"],
    refetchInterval: 10000,
    enabled: !!user && ["admin", "subadmin"].includes(user.role || ""),
  });

  const emergencyItems = emergencyData?.items || [];
  const unseenItems = emergencyItems.filter(item => !seenIds.has(item.id));
  const unseenCount = unseenItems.length;
  const showPopup = unseenCount > 0;

  const markAllAsSeen = (items: EmergencyInquiry[]) => {
    if (items.length === 0) return;
    const newSeenIds = new Set(seenIds);
    items.forEach(item => newSeenIds.add(item.id));
    setSeenIds(newSeenIds);
    saveSeenIds(newSeenIds);
  };

  useEffect(() => {
    const handler = () => {
      if (emergencyItems.length > 0) {
        markAllAsSeen(emergencyItems);
      }
    };
    window.addEventListener("emergencyInquiriesViewed", handler);
    return () => window.removeEventListener("emergencyInquiriesViewed", handler);
  }, [emergencyItems]);

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location === path;
    return location.startsWith(path);
  };

  const closeSidebar = () => setSidebarOpen(false);

  useEffect(() => {
    const fromSlideMenu = sessionStorage.getItem('openAdminSidebar');
    if (fromSlideMenu === 'true') {
      setSidebarOpen(true);
      sessionStorage.removeItem('openAdminSidebar');
    }
  }, []);

  const getCurrentPageInfo = () => {
    const currentItem = menuItems.find(item => isActive(item.path, item.exact));
    return currentItem || { label: '관리자', subtitle: '' };
  };

  const pageInfo = getCurrentPageInfo();

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] flex flex-col lg:flex-row">

      {showPopup && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => markAllAsSeen(emergencyItems)}
          />
          <div className="relative bg-white dark:bg-[#1E293B] rounded-2xl shadow-2xl w-full max-w-md mx-auto overflow-hidden">
            <div className="bg-red-600 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-white animate-pulse" />
                <span className="text-white font-bold text-lg">긴급공지 요청 접수</span>
                <span className="bg-white text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">
                  {unseenCount}건
                </span>
              </div>
              <button
                onClick={() => markAllAsSeen(emergencyItems)}
                className="p-1.5 rounded-full hover:bg-red-700 transition-colors"
                data-testid="button-dismiss-emergency-popup"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            <div className="px-5 py-4">
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mb-3">
                미확인 긴급공지 요청이 {unseenCount}건 있습니다. 즉시 확인해 주세요.
              </p>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {unseenItems.map((item) => (
                  <div
                    key={item.id}
                    className="border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 rounded-xl p-3"
                  >
                    <p className="font-semibold text-sm text-[#0F172A] dark:text-white">
                      🚨 {item.title}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5 line-clamp-2">
                      {item.content.replace(/\n\[첨부사진\][\s\S]*$/g, '').trim()}
                    </p>
                    <p className="text-[10px] text-[#94A3B8] mt-1">
                      {new Date(item.createdAt).toLocaleString('ko-KR')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-5 pb-5 flex gap-2">
              <button
                onClick={() => markAllAsSeen(emergencyItems)}
                className="flex-1 py-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#334155] text-sm font-medium text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] transition-colors"
                data-testid="button-emergency-popup-later"
              >
                확인했습니다
              </button>
              <Link href="/admin/inquiries">
                <button
                  onClick={() => markAllAsSeen(emergencyItems)}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
                  data-testid="button-emergency-popup-goto"
                >
                  <ExternalLink className="w-4 h-4" />
                  문의 관리 바로가기
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}

      <header 
        className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 flex items-center px-4"
        style={{ backgroundColor: primaryColor }}
      >
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2"
          data-testid="button-mobile-menu"
        >
          <Menu className="w-5 h-5 text-white" />
        </button>
        <div className="flex-1 text-center pr-10">
          <h1 className="text-xl font-bold text-white">
            {pageInfo.label}
          </h1>
          <p className="text-[10px] text-white/80">
            {pageInfo.subtitle}
          </p>
        </div>
      </header>
      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-3/5 lg:w-56 bg-white dark:bg-[#1E293B] border-r border-[#E2E8F0] dark:border-[#334155]
          transform transition-transform duration-200 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-full flex flex-col">
          <div className="p-2 border-b border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B]/50">
            <div className="flex items-center gap-2">
              <img 
                src={logoIcon} 
                alt="XinChao DaNang Logo" 
                className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
              />
              <div className="min-w-0">
                <h1 className="text-base font-extrabold tracking-tight text-[#0F172A] dark:text-white truncate">
                  XinChao DaNang
                </h1>
                <p className="text-xs text-[#64748B]">관리자</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-2 lg:p-1.5 space-y-2 lg:space-y-0.5 overflow-y-auto">
            <Link href="/">
              <div
                onClick={closeSidebar}
                className="flex items-center gap-2 px-3 py-2.5 lg:py-2 rounded-lg text-base font-medium text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] hover:text-[#0F172A] dark:hover:text-white transition-all duration-200 cursor-pointer"
                data-testid="nav-back-to-app"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>앱으로 돌아가기</span>
              </div>
            </Link>
            
            <div className="my-2 lg:my-1 border-t border-[#E2E8F0] dark:border-[#334155]" />
            
            {menuItems.map((item) => {
              const active = isActive(item.path, item.exact);
              return (
                <Link key={item.path} href={item.path}>
                  <div
                    onClick={closeSidebar}
                    className={`
                      flex items-center gap-2 px-3 py-2.5 lg:py-2 rounded-lg text-base font-medium
                      transition-all duration-200 cursor-pointer
                      ${active 
                        ? 'bg-[#5B7AA2] text-white shadow-md shadow-[#5B7AA2]/25' 
                        : 'text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] hover:text-[#0F172A] dark:hover:text-white'
                      }
                    `}
                    data-testid={`nav-${item.path.replace('/admin/', '').replace('/admin', 'dashboard')}`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                    {item.path === '/admin/inquiries' && unseenCount > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none">
                        {unseenCount}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
            
            <div className="my-2 lg:my-1 border-t border-[#E2E8F0] dark:border-[#334155]" />
            
            <div
              onClick={() => { closeSidebar(); logout(); }}
              className="flex items-center gap-2 px-3 py-2.5 lg:py-2 rounded-lg text-base font-medium text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] hover:text-[#0F172A] dark:hover:text-white transition-all duration-200 cursor-pointer"
              data-testid="button-admin-logout"
            >
              <LogOut className="w-5 h-5" />
              <span>로그아웃</span>
            </div>
          </nav>

          <div className="p-4 border-t border-[#E2E8F0] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B]/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 lg:w-11 lg:h-11 rounded-full bg-red-500 flex items-center justify-center text-white">
                <Shield className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-base font-bold text-[#0F172A] dark:text-white truncate">
                  {user?.displayName || '관리자'}
                </p>
                <p className="text-sm text-[#64748B] truncate">
                  {user?.role === 'admin' ? '씬짜오 다낭 관리자' : '씬짜오 다낭 부관리자'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}
      <main className="flex-1 min-h-screen overflow-auto pt-14 lg:pt-0">
        {emergencyData && emergencyData.count > 0 && (
          <Link href="/admin/inquiries">
            <div
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 transition-colors cursor-pointer"
              data-testid="banner-emergency-pending"
            >
              <AlertTriangle className="w-4 h-4 text-white animate-pulse flex-shrink-0" />
              <span className="text-white text-sm font-bold">
                🚨 긴급공지 요청 {emergencyData.count}건 미처리 - 문의 관리에서 확인하세요
              </span>
            </div>
          </Link>
        )}
        <div className="p-4 lg:p-8 px-2 lg:px-6 py-2">
          {children}
        </div>
      </main>
    </div>
  );
}
