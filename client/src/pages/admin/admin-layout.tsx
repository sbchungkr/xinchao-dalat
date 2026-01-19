import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  BarChart3,
  BookOpen,
  FolderOpen,
  LogOut,
  Menu,
  Store,
  ClipboardList,
  MessageSquare,
  Shield
} from "lucide-react";
import { useState } from "react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const menuItems = [
  { path: "/admin", icon: LayoutDashboard, label: "대시보드", exact: true },
  { path: "/admin/users", icon: Users, label: "사용자 관리" },
  { path: "/admin/business-approvals", icon: Store, label: "업소 관리" },
  { path: "/admin/business-registrations", icon: ClipboardList, label: "입점 관리" },
  { path: "/admin/inquiries", icon: MessageSquare, label: "문의 관리" },
  { path: "/admin/premium-guides", icon: BookOpen, label: "프리미엄 가이드" },
  { path: "/admin/premium-content", icon: FolderOpen, label: "프리미엄 기본정보" },
  { path: "/admin/payments", icon: CreditCard, label: "결제/구독" },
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

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] flex">
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white dark:bg-[#1E293B] rounded-lg shadow-md"
        data-testid="button-mobile-menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      <aside 
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-1/2 lg:w-48 bg-white dark:bg-[#1E293B] border-r border-[#E2E8F0] dark:border-[#334155]
          transform transition-transform duration-200 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-full flex flex-col">
          <div className="p-3 border-b border-[#E2E8F0] dark:border-[#334155]">
            <h1 className="text-lg font-bold text-[#0F172A] dark:text-white">
              XinChao DaNang
            </h1>
            <p className="text-sm text-[#64748B]">관리자</p>
          </div>

          <nav className="flex-1 p-2 space-y-2 overflow-y-auto">
            {menuItems.map((item) => {
              const active = isActive(item.path, item.exact);
              return (
                <Link key={item.path} href={item.path}>
                  <div
                    onClick={closeSidebar}
                    className={`
                      flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium
                      transition-all duration-200 cursor-pointer
                      ${active 
                        ? 'bg-[#1E3A5F] text-white shadow-md shadow-[#1E3A5F]/25' 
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
            
            <div className="my-2 border-t border-[#E2E8F0] dark:border-[#334155]" />
            
            <div
              onClick={() => { closeSidebar(); logout(); }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#334155] hover:text-[#0F172A] dark:hover:text-white transition-all duration-200 cursor-pointer"
              data-testid="button-admin-logout"
            >
              <LogOut className="w-5 h-5" />
              <span>로그아웃</span>
            </div>
          </nav>

          <div className="p-3 border-t border-[#E2E8F0] dark:border-[#334155]">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white">
                <Shield className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#0F172A] dark:text-white truncate">
                  {user?.displayName || '관리자'}
                </p>
                <p className="text-xs text-[#64748B] truncate">
                  {user?.role === 'admin' ? '씬짜오 다낭 관리자' : '씬짜오 다낭 부관리자'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={closeSidebar}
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
