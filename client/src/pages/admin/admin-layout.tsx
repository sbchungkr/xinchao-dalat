import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  Coins,
  FileEdit, 
  CreditCard, 
  TrendingUp, 
  BarChart3,
  BookOpen,
  FolderOpen,
  ChevronLeft,
  LogOut,
  Menu,
  X,
  Store
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { path: "/admin", icon: LayoutDashboard, label: "대시보드", exact: true },
  { path: "/admin/users", icon: Users, label: "사용자 관리" },
  { path: "/admin/businesses", icon: Building2, label: "비즈니스 관리" },
  { path: "/admin/business-approvals", icon: Store, label: "업소 등록 승인" },
  { path: "/admin/exchanges", icon: Coins, label: "환전소 관리" },
  { path: "/admin/content", icon: FileEdit, label: "콘텐츠 에디터" },
  { path: "/admin/premium-guides", icon: BookOpen, label: "프리미엄 가이드" },
  { path: "/admin/premium-content", icon: FolderOpen, label: "프리미엄 기본정보" },
  { path: "/admin/payments", icon: CreditCard, label: "결제/구독" },
  { path: "/admin/exchange-rates", icon: TrendingUp, label: "환율 관리" },
  { path: "/admin/analytics", icon: BarChart3, label: "분석 리포트" },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location === path;
    return location.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] flex">
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-[#1E293B] rounded-lg shadow-md"
        data-testid="button-mobile-menu"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 bg-white dark:bg-[#1E293B] border-r border-[#E2E8F0] dark:border-[#334155]
          transform transition-transform duration-200 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-[#E2E8F0] dark:border-[#334155]">
            <Link href="/" className="flex items-center gap-2 text-[#64748B] hover:text-[#3B82F6] transition-colors">
              <ChevronLeft className="w-4 h-4" />
              <span className="text-sm">앱으로 돌아가기</span>
            </Link>
            <h1 className="mt-4 text-xl font-bold text-[#0F172A] dark:text-white">
              XinChao Admin
            </h1>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-1">
              관리자 대시보드
            </p>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const active = isActive(item.path, item.exact);
              return (
                <Link key={item.path} href={item.path}>
                  <div
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                      transition-all duration-200 cursor-pointer
                      ${active 
                        ? 'bg-[#3B82F6] text-white shadow-md shadow-[#3B82F6]/25' 
                        : 'text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] hover:text-[#0F172A] dark:hover:text-white'
                      }
                    `}
                    data-testid={`nav-${item.path.replace('/admin/', '').replace('/admin', 'dashboard')}`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[#E2E8F0] dark:border-[#334155]">
            <div className="flex items-center gap-3 px-4 py-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-[#3B82F6] flex items-center justify-center text-white font-medium">
                {user?.displayName?.charAt(0) || user?.email?.charAt(0) || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#0F172A] dark:text-white truncate">
                  {user?.displayName || '관리자'}
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                  {user?.email || ''}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              onClick={() => logout()}
              className="w-full justify-start gap-3 text-[#64748B] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
              data-testid="button-admin-logout"
            >
              <LogOut className="w-5 h-5" />
              로그아웃
            </Button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="flex-1 min-h-screen overflow-auto">
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
