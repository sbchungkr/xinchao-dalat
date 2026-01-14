import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Shield, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

interface AdminGuardProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export function AdminGuard({ children, allowedRoles = ["admin", "subadmin"] }: AdminGuardProps) {
  const { user, isLoading, isAuthenticated, refetch } = useAuth();
  const [, setLocation] = useLocation();
  const [isPromoting, setIsPromoting] = useState(false);
  const [showAccessDenied, setShowAccessDenied] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        setLocation("/login?redirect=/admin");
      } else if (user && !allowedRoles.includes(user.role)) {
        setShowAccessDenied(true);
      }
    }
  }, [isLoading, isAuthenticated, user, allowedRoles, setLocation]);

  const handlePromoteToAdmin = async () => {
    setIsPromoting(true);
    try {
      const response = await fetch("/api/dev/promote-to-admin", {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        await refetch();
        setShowAccessDenied(false);
      }
    } catch (error) {
      console.error("Failed to promote:", error);
    } finally {
      setIsPromoting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#64748B]">권한 확인 중...</p>
        </div>
      </div>
    );
  }

  if (showAccessDenied && user && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A] p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <Shield className="w-16 h-16 mx-auto mb-4 text-[#3B82F6]" />
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-white mb-2">
            관리자 권한 필요
          </h2>
          <p className="text-[#64748B] dark:text-[#94A3B8] mb-6">
            이 페이지는 관리자만 접근할 수 있습니다.
            <br />
            현재 역할: <span className="font-medium">{user.role}</span>
          </p>
          <div className="flex flex-col gap-3">
            <Button 
              onClick={handlePromoteToAdmin} 
              disabled={isPromoting}
              className="w-full"
              data-testid="button-promote-admin"
            >
              {isPromoting ? "승격 중..." : "관리자로 승격 (개발용)"}
            </Button>
            <Link href="/">
              <Button variant="outline" className="w-full gap-2">
                <ArrowLeft className="w-4 h-4" />
                홈으로 돌아가기
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated || !user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
