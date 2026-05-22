import { useState, useEffect } from "react";
import { X, CalendarPlus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

export interface AffiliateBusiness {
  id: string;
  name: string;
  categoryId?: string;
  userId?: string;
  kakaoGroupUrl?: string;
}

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessId: string;
  businessOwnerId: string;
  businessName: string;
  affiliateBusinesses?: AffiliateBusiness[];
  partnerId?: string;
  subtitle?: string;
}

const BIZ_ICONS: Record<string, string> = {
  "kor-massage-sun-anthong": "💆",
  "kor-massage-sunspa-hanmarket": "💆",
  "kor-souvenir-damoa-market": "🛍",
};

const BIZ_SUBTITLES: Record<string, string> = {
  "kor-massage-sun-anthong": "안트엉점 · 스파/마사지",
  "kor-massage-sunspa-hanmarket": "한시장점 · 스파/마사지",
  "kor-souvenir-damoa-market": "기념품",
};

export function ReservationModal({
  isOpen,
  onClose,
  businessId,
  businessOwnerId,
  businessName,
  affiliateBusinesses,
  partnerId,
  subtitle,
}: ReservationModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const hasAffiliates = affiliateBusinesses && affiliateBusinesses.length > 0;

  const [selectedBizId, setSelectedBizId] = useState<string>(businessId);
  const [customerName, setCustomerName] = useState(user?.displayName || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [reservationDate, setReservationDate] = useState<Date | undefined>(undefined);
  const [selectedHour, setSelectedHour] = useState("");
  const [selectedMinute, setSelectedMinute] = useState("");
  const [partySize, setPartySize] = useState(2);
  const [requestNote, setRequestNote] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);

  // affiliateBusinesses 데이터 로드 시 selectedBizId 초기화
  useEffect(() => {
    if (hasAffiliates && affiliateBusinesses) {
      const isValid = affiliateBusinesses.some(b => b.id === selectedBizId);
      if (!isValid) setSelectedBizId(affiliateBusinesses[0].id);
    }
  }, [affiliateBusinesses, hasAffiliates]);

  const selectedBiz = hasAffiliates
    ? affiliateBusinesses!.find((b) => b.id === selectedBizId) || affiliateBusinesses![0]
    : null;
  const resolvedBusinessId = selectedBiz ? selectedBiz.id : businessId;
  const resolvedBusinessOwnerId = selectedBiz?.userId || businessOwnerId;
  const resolvedBusinessName = selectedBiz ? selectedBiz.name : businessName;

  const createReservation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/reservations", data),
    onSuccess: () => {
      toast({ title: "예약 요청 완료", description: "업소에서 확인 후 연락드립니다." });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/my"] });
      onClose();
      resetForm();
    },
    onError: (error: any) => {
      toast({ title: "예약 요청 실패", description: error.message || "오류가 발생했습니다.", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setCustomerName(user?.displayName || "");
    setCustomerPhone("");
    setReservationDate(undefined);
    setSelectedHour("");
    setSelectedMinute("");
    setPartySize(2);
    setRequestNote("");
    if (hasAffiliates && affiliateBusinesses) setSelectedBizId(affiliateBusinesses[0].id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast({ title: "로그인 필요", variant: "destructive" }); return; }
    if (!customerName || !reservationDate || !selectedHour || !selectedMinute) {
      toast({ title: "이름, 날짜, 시간을 모두 입력해 주세요.", variant: "destructive" }); return;
    }
    createReservation.mutate({
      businessId: resolvedBusinessId,
      businessOwnerId: resolvedBusinessOwnerId,
      customerName, customerPhone,
      reservationDate: format(reservationDate, "yyyy-MM-dd"),
      reservationTime: `${selectedHour}:${selectedMinute}`,
      partySize, requestNote,
      partnerId: partnerId || undefined,
    });
  };

  if (!isOpen) return null;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, "0"));
  const minutes = ["00", "10", "20", "30", "40", "50"];

  return (
    <>
      <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" onClick={onClose} data-testid="reservation-modal-overlay" />
      <div
        className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[101] max-w-md mx-auto bg-white dark:bg-[#1C1E20] rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto scrollbar-hide"
        data-testid="reservation-modal"
      >
        {/* 헤더 */}
        <div className="sticky top-0 z-10 bg-[#1a237e] px-4 py-3 flex items-center justify-between rounded-t-3xl">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <CalendarPlus className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-tight">예약문의</p>
              <p className="text-white/60 text-[11px]">{subtitle ?? "다낭이쁜이 운영업소"}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition-colors" data-testid="button-close-reservation">
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-4 py-4 space-y-3.5">

          {/* 업소 선택 드롭다운 */}
          {hasAffiliates ? (
            <div>
              <label className="text-[12px] font-semibold text-[#666] dark:text-[#999] mb-1.5 block">예약 업소 선택</label>
              <Select value={selectedBizId} onValueChange={setSelectedBizId}>
                <SelectTrigger
                  className="w-full h-12 rounded-xl border-2 border-[#1a237e]/30 bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm font-medium"
                  data-testid="select-affiliate-biz"
                >
                  <SelectValue>
                    {(() => {
                      const biz = affiliateBusinesses!.find(b => b.id === selectedBizId) || affiliateBusinesses![0];
                      return biz ? (
                        <span className="flex items-center gap-2">
                          <span>{BIZ_ICONS[biz.id] || "🏪"}</span>
                          <span className="text-[#1A1A1A] dark:text-[#ECEDEE]">{biz.name}</span>
                          {BIZ_SUBTITLES[biz.id] && (
                            <span className="text-[11px] text-[#999]">· {BIZ_SUBTITLES[biz.id]}</span>
                          )}
                        </span>
                      ) : <span className="text-[#BBBBBB]">업소를 선택하세요</span>;
                    })()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="z-[200] bg-white dark:bg-[#2A2C2E]">
                  {affiliateBusinesses!.map((biz) => (
                    <SelectItem key={biz.id} value={biz.id} className="py-2.5">
                      <span className="flex items-center gap-2">
                        <span className="text-base">{BIZ_ICONS[biz.id] || "🏪"}</span>
                        <span>
                          <span className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">{biz.name}</span>
                          {BIZ_SUBTITLES[biz.id] && (
                            <span className="ml-1.5 text-[11px] text-[#999]">{BIZ_SUBTITLES[biz.id]}</span>
                          )}
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="bg-[#F5F5F5] dark:bg-[#2A2C2E] rounded-xl px-3 py-2.5">
              <p className="text-[11px] text-[#999]">예약 업소</p>
              <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{resolvedBusinessName}</p>
            </div>
          )}

          {/* 이름 + 연락처 (2열) */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[12px] font-medium text-[#888] mb-1.5 block">이름 *</label>
              <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="예약자 이름" required
                className="h-10 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm placeholder:text-[#BBBBBB]"
                data-testid="input-customer-name" />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[#888] mb-1.5 block">연락처 <span className="text-[#CCC] text-[11px]">(선택)</span></label>
              <Input type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="010-0000-0000"
                className="h-10 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm placeholder:text-[#BBBBBB]"
                data-testid="input-customer-phone" />
            </div>
          </div>

          {/* 날짜 + 시간 (2열) */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[12px] font-medium text-[#888] mb-1.5 block">날짜 *</label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full h-10 justify-start text-left font-normal rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm px-3" data-testid="button-select-date">
                    {reservationDate ? format(reservationDate, "MM/dd (E)", { locale: ko }) : <span className="text-[#BBBBBB]">날짜 선택</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 z-[200] bg-white dark:bg-white" align="start">
                  <Calendar mode="single" selected={reservationDate}
                    onSelect={(date) => { setReservationDate(date); setCalendarOpen(false); }}
                    disabled={(date) => date < today} locale={ko} initialFocus className="text-gray-900"
                    classNames={{ day_today: "border-2 border-[#1a237e] text-gray-900 rounded-full bg-transparent", day_selected: "bg-[#1a237e] text-white rounded-full hover:bg-[#1a237e]" }} />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <label className="text-[12px] font-medium text-[#888] mb-1.5 block">시간 *</label>
              <div className="flex gap-1.5">
                <Select value={selectedHour} onValueChange={setSelectedHour}>
                  <SelectTrigger className="flex-1 h-10 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm" data-testid="select-hour">
                    <SelectValue placeholder="시" />
                  </SelectTrigger>
                  <SelectContent className="z-[200] bg-white dark:bg-white max-h-52">
                    {hours.map((h) => <SelectItem key={h} value={h} className="text-gray-900">{h}시</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={selectedMinute} onValueChange={setSelectedMinute}>
                  <SelectTrigger className="flex-1 h-10 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm" data-testid="select-minute">
                    <SelectValue placeholder="분" />
                  </SelectTrigger>
                  <SelectContent className="z-[200] bg-white dark:bg-white">
                    {minutes.map((m) => <SelectItem key={m} value={m} className="text-gray-900">{m}분</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* 인원 */}
          <div>
            <label className="text-[12px] font-medium text-[#888] mb-1.5 block">인원</label>
            <div className="flex items-center gap-4 bg-[#F8F9FA] dark:bg-[#2A2C2E] rounded-xl px-4 py-2 border border-[#E0E0E0] dark:border-[#444]">
              <button type="button" onClick={() => setPartySize(Math.max(1, partySize - 1))}
                className="w-8 h-8 rounded-full bg-white dark:bg-[#3A3C3E] border border-[#E0E0E0] dark:border-[#555] flex items-center justify-center text-lg font-medium shadow-sm"
                data-testid="button-decrease-party">−</button>
              <span className="flex-1 text-center font-bold text-base text-[#1A1A1A] dark:text-[#ECEDEE]">{partySize}명</span>
              <button type="button" onClick={() => setPartySize(partySize + 1)}
                className="w-8 h-8 rounded-full bg-white dark:bg-[#3A3C3E] border border-[#E0E0E0] dark:border-[#555] flex items-center justify-center text-lg font-medium shadow-sm"
                data-testid="button-increase-party">+</button>
            </div>
          </div>

          {/* 요청사항 — 전체 폭 */}
          <div>
            <label className="text-[12px] font-medium text-[#888] mb-1.5 block">요청사항 <span className="text-[#BBBBBB] text-[11px]">(선택)</span></label>
            <Textarea value={requestNote} onChange={(e) => setRequestNote(e.target.value)}
              placeholder="서비스, 메뉴, 픽업요청등 요청사항을 자유롭게 입력해주세요."
              rows={3}
              className="rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm resize-none"
              data-testid="input-request-note" />
          </div>

          {/* 제출 버튼 */}
          <button type="submit" disabled={createReservation.isPending}
            className="w-full py-3.5 rounded-2xl bg-[#1a237e] text-white font-bold text-base flex items-center justify-center gap-2 disabled:opacity-60 border-0"
            data-testid="button-submit-reservation">
            <CalendarPlus className="w-5 h-5" />
            {createReservation.isPending ? "요청 중..." : "예약 요청하기"}
          </button>

          <p className="text-center text-[11px] text-[#BBBBBB] pb-1">
            예약 요청 후 업소에서 확인 연락을 드립니다
          </p>
        </form>
      </div>
    </>
  );
}
