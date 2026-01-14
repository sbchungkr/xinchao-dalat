import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";

interface AdminGuardProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export function AdminGuard({ children, allowedRoles = ["admin", "subadmin"] }: AdminGuardProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (!isLoading && !isRedirecting) {
      if (!isAuthenticated) {
        setIsRedirecting(true);
        setLocation("/login?redirect=/admin");
      } else if (user && !allowedRoles.includes(user.role)) {
        setIsRedirecting(true);
        setLocation("/");
      }
    }
  }, [isLoading, isAuthenticated, user, allowedRoles, setLocation, isRedirecting]);

  if (isLoading || isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#64748B]">{isRedirecting ? "리다이렉트 중..." : "권한 확인 중..."}</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
