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
}

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  businessId: string;
  businessOwnerId: string;
  businessName: string;
  affiliateBusinesses?: AffiliateBusiness[];
  partnerId?: string;
}

const BIZ_ICONS: Record<string, string> = {
  "kor-massage-sun-anthong": "💆",
  "kor-massage-sunspa-hanmarket": "💆",
  "kor-souvenir-damoa-market": "🛍",
};

const BIZ_SUBTITLES: Record<string, string> = {
  "kor-massage-sun-anthong": "안트엉점 · 스파/마사지",
  "kor-massage-sunspa-hanmarket": "한시장점 · 스파/마사지",
  "kor-souvenir-damoa-market": "기념품 · 면세품",
};

export function ReservationModal({
  isOpen,
  onClose,
  businessId,
  businessOwnerId,
  businessName,
  affiliateBusinesses,
  partnerId,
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

  // affiliateBusinesses 데이터가 로드되면 selectedBizId 초기화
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
        className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[101] max-w-md mx-auto bg-white dark:bg-[#1C1E20] rounded-3xl shadow-2xl overflow-hidden"
        data-testid="reservation-modal"
      >
        {/* 헤더 */}
        <div className="bg-[#1a237e] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarPlus className="w-4 h-4 text-white" />
            <div>
              <p className="text-white font-bold text-sm leading-tight">예약 문의</p>
              <p className="text-white/60 text-[10px]">다낭이쁜이 제휴 업소</p>
            </div>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center" data-testid="button-close-reservation">
            <X className="w-3.5 h-3.5 text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-4 py-3 space-y-3">

          {/* 업체 선택 버튼 타일 */}
          {hasAffiliates ? (
            <div>
              <p className="text-[11px] font-semibold text-[#888] mb-1.5 uppercase tracking-wide">예약 업소 선택</p>
              <div className="grid grid-cols-1 gap-1.5">
                {affiliateBusinesses!.map((biz) => {
                  const isSelected = selectedBizId === biz.id;
                  return (
                    <button
                      key={biz.id}
                      type="button"
                      onClick={() => setSelectedBizId(biz.id)}
                      data-testid={`button-select-biz-${biz.id}`}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border-2 text-left transition-all ${
                        isSelected
                          ? "border-[#1a237e] bg-[#1a237e]/5 dark:bg-[#1a237e]/20"
                          : "border-[#E8E8E8] dark:border-[#333] bg-white dark:bg-[#2A2C2E]"
                      }`}
                    >
                      <span className="text-lg shrink-0">{BIZ_ICONS[biz.id] || "🏪"}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-[13px] font-semibold truncate ${isSelected ? "text-[#1a237e] dark:text-[#90a4e8]" : "text-[#1A1A1A] dark:text-[#ECEDEE]"}`}>
                          {biz.name}
                        </p>
                        <p className="text-[10px] text-[#999]">{BIZ_SUBTITLES[biz.id] || ""}</p>
                      </div>
                      <div className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center ${isSelected ? "bg-[#1a237e]" : "border-2 border-[#D0D0D0] dark:border-[#555]"}`}>
                        {isSelected && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-[#F5F5F5] dark:bg-[#2A2C2E] rounded-xl px-3 py-2">
              <p className="text-[10px] text-[#999]">예약 업소</p>
              <p className="text-sm font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{resolvedBusinessName}</p>
            </div>
          )}

          {/* 이름 + 연락처 (2열) */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-medium text-[#888] mb-1 block">이름 *</label>
              <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="이름" required
                className="h-9 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm placeholder:text-[#BBBBBB]"
                data-testid="input-customer-name" />
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#888] mb-1 block">연락처 <span className="text-[#CCC]">(선택)</span></label>
              <Input type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="010-0000-0000"
                className="h-9 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm placeholder:text-[#BBBBBB]"
                data-testid="input-customer-phone" />
            </div>
          </div>

          {/* 날짜 + 시간 (2열) */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-medium text-[#888] mb-1 block">날짜 *</label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full h-9 justify-start text-left font-normal rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm px-3" data-testid="button-select-date">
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
              <label className="text-[11px] font-medium text-[#888] mb-1 block">시간 *</label>
              <div className="flex gap-1">
                <Select value={selectedHour} onValueChange={setSelectedHour}>
                  <SelectTrigger className="flex-1 h-9 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm" data-testid="select-hour">
                    <SelectValue placeholder="시" />
                  </SelectTrigger>
                  <SelectContent className="z-[200] bg-white dark:bg-white max-h-52">
                    {hours.map((h) => <SelectItem key={h} value={h} className="text-gray-900">{h}시</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={selectedMinute} onValueChange={setSelectedMinute}>
                  <SelectTrigger className="flex-1 h-9 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm" data-testid="select-minute">
                    <SelectValue placeholder="분" />
                  </SelectTrigger>
                  <SelectContent className="z-[200] bg-white dark:bg-white">
                    {minutes.map((m) => <SelectItem key={m} value={m} className="text-gray-900">{m}분</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* 인원 + 요청사항 (2열) */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-medium text-[#888] mb-1 block">인원</label>
              <div className="flex items-center justify-between bg-[#F8F9FA] dark:bg-[#2A2C2E] rounded-xl px-2 py-1.5 border border-[#E0E0E0] dark:border-[#444] h-9">
                <button type="button" onClick={() => setPartySize(Math.max(1, partySize - 1))}
                  className="w-6 h-6 rounded-full bg-white dark:bg-[#3A3C3E] border border-[#E0E0E0] dark:border-[#555] flex items-center justify-center text-base font-medium shadow-sm"
                  data-testid="button-decrease-party">−</button>
                <span className="font-bold text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">{partySize}명</span>
                <button type="button" onClick={() => setPartySize(partySize + 1)}
                  className="w-6 h-6 rounded-full bg-white dark:bg-[#3A3C3E] border border-[#E0E0E0] dark:border-[#555] flex items-center justify-center text-base font-medium shadow-sm"
                  data-testid="button-increase-party">+</button>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-medium text-[#888] mb-1 block">요청사항 <span className="text-[#CCC]">(선택)</span></label>
              <Textarea value={requestNote} onChange={(e) => setRequestNote(e.target.value)}
                placeholder="요청사항 입력" rows={1}
                className="rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm resize-none h-9 min-h-[36px] py-2"
                data-testid="input-request-note" />
            </div>
          </div>

          {/* 제출 버튼 */}
          <button type="submit" disabled={createReservation.isPending}
            className="w-full py-3 rounded-2xl bg-[#1a237e] text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 border-0"
            data-testid="button-submit-reservation">
            <CalendarPlus className="w-4 h-4" />
            {createReservation.isPending ? "요청 중..." : "예약 요청하기"}
          </button>
        </form>
      </div>
    </>
  );
}
