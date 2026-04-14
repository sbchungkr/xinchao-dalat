import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "./admin-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Trash2, Plus, Users, Shield, Search, CheckCircle } from "lucide-react";

interface PartnerManagerEntry {
  id: string;
  userId: string;
  partnerId: string;
  createdAt: string;
  displayName?: string;
  email?: string;
}

interface FoundUser {
  id: string;
  email: string;
  displayName?: string;
  role: string;
  tier: string;
}

export default function AdminPartnerManagers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [emailSearch, setEmailSearch] = useState("");
  const [foundUser, setFoundUser] = useState<FoundUser | null>(null);
  const [searchError, setSearchError] = useState("");
  const [newPartnerId, setNewPartnerId] = useState("");

  const { data: managers = [], isLoading } = useQuery<PartnerManagerEntry[]>({
    queryKey: ["/api/partner-managers"],
  });

  const { data: partnerAffiliatesResp } = useQuery<{ partners: any[] }>({ queryKey: ['/api/partner-affiliates'], staleTime: 1000 * 60 * 5 });
  const allPartners = partnerAffiliatesResp?.partners ?? [];

  const searchMutation = useMutation({
    mutationFn: async (email: string) => {
      const res = await fetch(`/api/admin/users/by-email?email=${encodeURIComponent(email)}`, {
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "조회 실패");
      }
      return res.json();
    },
    onSuccess: (data) => {
      setFoundUser(data.user);
      setSearchError("");
    },
    onError: (err: any) => {
      setFoundUser(null);
      setSearchError(err.message || "해당 이메일의 유저를 찾을 수 없습니다");
    },
  });

  const addMutation = useMutation({
    mutationFn: async ({ userId, partnerId }: { userId: string; partnerId: string }) => {
      return apiRequest("POST", "/api/partner-managers", { userId, partnerId });
    },
    onSuccess: () => {
      toast({ title: "파트너 관리자 추가됨", duration: 2000 });
      queryClient.invalidateQueries({ queryKey: ["/api/partner-managers"] });
      setFoundUser(null);
      setEmailSearch("");
      setNewPartnerId("");
    },
    onError: (err: any) => {
      toast({ title: "추가 실패", description: err.message || "오류가 발생했습니다.", variant: "destructive" });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/partner-managers/${id}`);
    },
    onSuccess: () => {
      toast({ title: "삭제됨", duration: 2000 });
      queryClient.invalidateQueries({ queryKey: ["/api/partner-managers"] });
    },
    onError: () => {
      toast({ title: "삭제 실패", variant: "destructive" });
    },
  });

  const handleSearch = () => {
    if (!emailSearch.trim()) {
      toast({ title: "이메일을 입력해주세요.", variant: "destructive" });
      return;
    }
    searchMutation.mutate(emailSearch.trim());
  };

  const handleAdd = () => {
    if (!foundUser || !newPartnerId) {
      toast({ title: "유저 검색 후 파트너를 선택해주세요.", variant: "destructive" });
      return;
    }
    addMutation.mutate({ userId: foundUser.id, partnerId: newPartnerId });
  };

  const getPartnerInfo = (partnerId: string) => {
    return allPartners.find((p: any) => p.id === partnerId);
  };

  const alreadyRegistered = (userId: string, partnerId: string) =>
    managers.some((m) => m.userId === userId && m.partnerId === partnerId);

  return (
    <AdminLayout>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6" />
            파트너 관리자 지정
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            파트너(유튜버 등) 예약을 관리할 수 있는 사용자를 지정합니다.
          </p>
        </div>

        <Card className="p-4 mb-6">
          <h2 className="text-base font-semibold mb-3 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            파트너 관리자 추가
          </h2>

          <div className="flex gap-2 mb-3">
            <Input
              placeholder="이메일로 유저 검색 (예: orasis@naver.com)"
              value={emailSearch}
              onChange={(e) => { setEmailSearch(e.target.value); setFoundUser(null); setSearchError(""); }}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1"
              data-testid="input-email-search"
            />
            <Button
              onClick={handleSearch}
              disabled={searchMutation.isPending}
              variant="outline"
              data-testid="button-search-user"
            >
              <Search className="w-4 h-4 mr-1" />
              {searchMutation.isPending ? "검색 중..." : "검색"}
            </Button>
          </div>

          {searchError && (
            <p className="text-sm text-red-500 mb-3">{searchError}</p>
          )}

          {foundUser && (
            <div className="mb-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm font-semibold text-green-700 dark:text-green-400">유저 확인됨</span>
              </div>
              <div className="text-sm text-[#1A1A1A] dark:text-white font-medium">
                {foundUser.displayName || "(이름 없음)"}
              </div>
              <div className="text-xs text-muted-foreground">{foundUser.email}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                ID: {foundUser.id} &nbsp;|&nbsp; 역할: {foundUser.role} &nbsp;|&nbsp; 등급: {foundUser.tier}
              </div>

              <div className="flex gap-2 mt-3">
                <Select value={newPartnerId} onValueChange={setNewPartnerId}>
                  <SelectTrigger className="flex-1" data-testid="select-new-manager-partner">
                    <SelectValue placeholder="파트너 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {allPartners.map((p: any) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} ({p.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleAdd}
                  disabled={addMutation.isPending || !newPartnerId || alreadyRegistered(foundUser.id, newPartnerId)}
                  data-testid="button-add-manager"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {alreadyRegistered(foundUser.id, newPartnerId)
                    ? "이미 등록됨"
                    : addMutation.isPending
                    ? "추가 중..."
                    : "등록"}
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="text-base font-semibold mb-3 flex items-center gap-2">
            <Users className="w-4 h-4" />
            현재 파트너 관리자 목록
          </h2>

          {isLoading ? (
            <div className="text-center py-6 text-muted-foreground">로딩 중...</div>
          ) : managers.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              등록된 파트너 관리자가 없습니다.
            </div>
          ) : (
            <div className="space-y-3">
              {managers.map((manager) => {
                const partner = getPartnerInfo(manager.partnerId);
                return (
                  <div
                    key={manager.id}
                    className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl"
                    data-testid={`manager-row-${manager.id}`}
                  >
                    {partner && (
                      <img
                        src={(partner as any).image}
                        alt={(partner as any).name}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">
                        {manager.displayName || "(이름 없음)"}
                      </div>
                      {manager.email && (
                        <div className="text-xs text-muted-foreground truncate">{manager.email}</div>
                      )}
                      <div className="text-xs text-muted-foreground mt-0.5 truncate">
                        ID: {manager.userId}
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {partner ? (partner as any).name : manager.partnerId}
                      </Badge>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 p-2 h-auto"
                        onClick={() => removeMutation.mutate(manager.id)}
                        disabled={removeMutation.isPending}
                        data-testid={`button-remove-manager-${manager.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
}
