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
import { Trash2, Plus, Users, Shield } from "lucide-react";
import partnerAffiliatesData from "@/data/partner-affiliates.json";

interface PartnerManagerEntry {
  id: string;
  userId: string;
  partnerId: string;
  createdAt: string;
  displayName?: string;
  email?: string;
}

export default function AdminPartnerManagers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newUserId, setNewUserId] = useState("");
  const [newPartnerId, setNewPartnerId] = useState("");

  const { data: managers = [], isLoading } = useQuery<PartnerManagerEntry[]>({
    queryKey: ["/api/partner-managers"],
  });

  const addMutation = useMutation({
    mutationFn: async ({ userId, partnerId }: { userId: string; partnerId: string }) => {
      return apiRequest("POST", "/api/partner-managers", { userId, partnerId });
    },
    onSuccess: () => {
      toast({ title: "파트너 관리자 추가됨", duration: 2000 });
      queryClient.invalidateQueries({ queryKey: ["/api/partner-managers"] });
      setNewUserId("");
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

  const handleAdd = () => {
    if (!newUserId.trim() || !newPartnerId) {
      toast({ title: "User ID와 파트너를 모두 입력해주세요.", variant: "destructive" });
      return;
    }
    addMutation.mutate({ userId: newUserId.trim(), partnerId: newPartnerId });
  };

  const getPartnerInfo = (partnerId: string) => {
    return partnerAffiliatesData.partners.find((p: any) => p.id === partnerId);
  };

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

        {/* 추가 폼 */}
        <Card className="p-4 mb-6">
          <h2 className="text-base font-semibold mb-3 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            파트너 관리자 추가
          </h2>
          <div className="flex gap-2 flex-col sm:flex-row">
            <Input
              placeholder="사용자 ID (user_id)"
              value={newUserId}
              onChange={(e) => setNewUserId(e.target.value)}
              className="flex-1"
              data-testid="input-new-manager-user-id"
            />
            <Select value={newPartnerId} onValueChange={setNewPartnerId}>
              <SelectTrigger className="w-full sm:w-52" data-testid="select-new-manager-partner">
                <SelectValue placeholder="파트너 선택" />
              </SelectTrigger>
              <SelectContent>
                {partnerAffiliatesData.partners.map((p: any) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.type})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={handleAdd}
              disabled={addMutation.isPending}
              className="shrink-0"
              data-testid="button-add-manager"
            >
              <Plus className="w-4 h-4 mr-1" />
              {addMutation.isPending ? "추가 중..." : "추가"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            * 사용자 ID는 어드민 &gt; 사용자 관리에서 확인할 수 있습니다.
          </p>
        </Card>

        {/* 관리자 목록 */}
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
                        {manager.displayName || manager.userId}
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
