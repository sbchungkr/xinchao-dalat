import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

export default function BizPage() {
  const params = useParams<{ number: string }>();
  const [, setLocation] = useLocation();

  const { data: business, isLoading, error } = useQuery({
    queryKey: ["/api/biz", params.number],
    queryFn: async () => {
      const res = await fetch(`/api/biz/${params.number}`);
      if (!res.ok) throw new Error("not found");
      return res.json();
    },
    enabled: !!params.number,
  });

  useEffect(() => {
    if (business?.id) {
      setLocation(`/business/${business.id}`, { replace: true });
    }
  }, [business, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#1A1A1A]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">업소 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !business) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#1A1A1A]">
        <div className="text-center">
          <p className="text-lg font-bold text-[#0F172A] dark:text-white mb-2">업소를 찾을 수 없습니다</p>
          <p className="text-sm text-[#64748B] mb-4">존재하지 않거나 비공개 상태인 업소입니다.</p>
          <button
            onClick={() => setLocation("/")}
            className="px-4 py-2 bg-[#5B7AA2] text-white rounded-lg text-sm"
            data-testid="button-go-home"
          >
            홈으로 이동
          </button>
        </div>
      </div>
    );
  }

  return null;
}
