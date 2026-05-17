import { useState } from "react";
import { X, CalendarPlus, ChevronRight, Check } from "lucide-react";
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

  const [selectedBizId, setSelectedBizId] = useState<string>(
    hasAffiliates ? affiliateBusinesses[0].id : businessId
  );
  const [customerName, setCustomerName] = useState(user?.displayName || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [reservationDate, setReservationDate] = useState<Date | undefined>(undefined);
  const [selectedHour, setSelectedHour] = useState("");
  const [selectedMinute, setSelectedMinute] = useState("");
  const [partySize, setPartySize] = useState(2);
  const [requestNote, setRequestNote] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);

  const selectedBiz = hasAffiliates
    ? affiliateBusinesses.find((b) => b.id === selectedBizId) || affiliateBusinesses[0]
    : null;
  const resolvedBusinessId = selectedBiz ? selectedBiz.id : businessId;
  const resolvedBusinessOwnerId = selectedBiz?.userId || businessOwnerId;
  const resolvedBusinessName = selectedBiz ? selectedBiz.name : businessName;

  const createReservation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/reservations", data);
    },
    onSuccess: () => {
      toast({
        title: "예약 요청 완료",
        description: "예약 요청이 전송되었습니다. 업소에서 확인 후 알림을 받으실 수 있습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/my"] });
      onClose();
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "예약 요청 실패",
        description: error.message || "예약 요청 중 오류가 발생했습니다.",
        variant: "destructive",
      });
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
    if (hasAffiliates) setSelectedBizId(affiliateBusinesses[0].id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({ title: "로그인 필요", description: "예약을 하시려면 먼저 로그인해 주세요.", variant: "destructive" });
      return;
    }

    if (!customerName || !reservationDate || !selectedHour || !selectedMinute) {
      toast({ title: "필수 정보 입력", description: "이름, 날짜, 시간을 모두 입력해 주세요.", variant: "destructive" });
      return;
    }

    createReservation.mutate({
      businessId: resolvedBusinessId,
      businessOwnerId: resolvedBusinessOwnerId,
      customerName,
      customerPhone,
      reservationDate: format(reservationDate, "yyyy-MM-dd"),
      reservationTime: `${selectedHour}:${selectedMinute}`,
      partySize,
      requestNote,
      partnerId: partnerId || undefined,
    });
  };

  if (!isOpen) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, "0"));
  const minutes = ["00", "10", "20", "30", "40", "50"];

  return (
    <>
      <div
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        data-testid="reservation-modal-overlay"
      />
      <div
        className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[101] max-w-md mx-auto bg-white dark:bg-[#1C1E20] rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-hide"
        data-testid="reservation-modal"
      >
        {/* 헤더 */}
        <div className="sticky top-0 z-10 bg-[#1a237e] px-5 py-4 flex items-center justify-between rounded-t-3xl">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <CalendarPlus className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-white font-bold text-base leading-tight">예약 문의</p>
              <p className="text-white/60 text-[11px]">다낭이쁜이 제휴 업소</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition-colors"
            data-testid="button-close-reservation"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">

          {/* 업체 선택 - 버튼 타일 */}
          {hasAffiliates ? (
            <div className="space-y-2.5">
              <p className="text-[13px] font-semibold text-[#666] dark:text-[#999] uppercase tracking-wide">예약 업소 선택</p>
              <div className="grid grid-cols-1 gap-2">
                {affiliateBusinesses.map((biz) => {
                  const isSelected = selectedBizId === biz.id;
                  const icon = BIZ_ICONS[biz.id] || "🏪";
                  const subtitle = BIZ_SUBTITLES[biz.id] || "";
                  return (
                    <button
                      key={biz.id}
                      type="button"
                      onClick={() => setSelectedBizId(biz.id)}
                      data-testid={`button-select-biz-${biz.id}`}
                      className={`flex items-center gap-3 px-4 py-3 rounded-2xl border-2 text-left transition-all ${
                        isSelected
                          ? "border-[#1a237e] bg-[#1a237e]/5 dark:bg-[#1a237e]/20"
                          : "border-[#E8E8E8] dark:border-[#333] bg-white dark:bg-[#2A2C2E] hover:border-[#1a237e]/40"
                      }`}
                    >
                      <span className="text-2xl shrink-0">{icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold truncate ${isSelected ? "text-[#1a237e] dark:text-[#90a4e8]" : "text-[#1A1A1A] dark:text-[#ECEDEE]"}`}>
                          {biz.name}
                        </p>
                        {subtitle && <p className="text-[11px] text-[#999] mt-0.5">{subtitle}</p>}
                      </div>
                      <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center transition-all ${isSelected ? "bg-[#1a237e]" : "border-2 border-[#D0D0D0] dark:border-[#555]"}`}>
                        {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-[#F5F5F5] dark:bg-[#2A2C2E] rounded-2xl px-4 py-3">
              <p className="text-[11px] text-[#999] mb-0.5">예약 업소</p>
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">{resolvedBusinessName}</p>
            </div>
          )}

          {/* 구분선 */}
          <div className="border-t border-[#F0F0F0] dark:border-[#333]" />

          {/* 예약자 정보 */}
          <div className="space-y-3">
            <p className="text-[13px] font-semibold text-[#666] dark:text-[#999] uppercase tracking-wide">예약자 정보</p>
            <div>
              <label className="text-[12px] font-medium text-[#888] mb-1.5 block">이름 *</label>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="예약자 이름을 입력하세요"
                required
                className="rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-[#1A1A1A] dark:text-[#ECEDEE] placeholder:text-[#BBBBBB] h-10"
                data-testid="input-customer-name"
              />
            </div>
            <div>
              <label className="text-[12px] font-medium text-[#888] mb-1.5 block">연락처 (선택)</label>
              <Input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="010-0000-0000"
                className="rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-[#1A1A1A] dark:text-[#ECEDEE] placeholder:text-[#BBBBBB] h-10"
                data-testid="input-customer-phone"
              />
            </div>
          </div>

          {/* 구분선 */}
          <div className="border-t border-[#F0F0F0] dark:border-[#333]" />

          {/* 날짜 & 시간 */}
          <div className="space-y-3">
            <p className="text-[13px] font-semibold text-[#666] dark:text-[#999] uppercase tracking-wide">일시</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[12px] font-medium text-[#888] mb-1.5 block">날짜 *</label>
                <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal h-10 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm"
                      data-testid="button-select-date"
                    >
                      {reservationDate ? format(reservationDate, "MM/dd (E)", { locale: ko }) : <span className="text-[#BBBBBB]">날짜 선택</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 z-[200] bg-white dark:bg-white" align="start">
                    <Calendar
                      mode="single"
                      selected={reservationDate}
                      onSelect={(date) => { setReservationDate(date); setCalendarOpen(false); }}
                      disabled={(date) => date < today}
                      locale={ko}
                      initialFocus
                      className="text-gray-900"
                      classNames={{
                        day_today: "border-2 border-[#1a237e] text-gray-900 rounded-full bg-transparent",
                        day_selected: "bg-[#1a237e] text-white rounded-full hover:bg-[#1a237e]",
                      }}
                    />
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
                    <SelectContent className="z-[200] bg-white dark:bg-white max-h-60">
                      {hours.map((hour) => (
                        <SelectItem key={hour} value={hour} className="text-gray-900">{hour}시</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={selectedMinute} onValueChange={setSelectedMinute}>
                    <SelectTrigger className="flex-1 h-10 rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm" data-testid="select-minute">
                      <SelectValue placeholder="분" />
                    </SelectTrigger>
                    <SelectContent className="z-[200] bg-white dark:bg-white">
                      {minutes.map((minute) => (
                        <SelectItem key={minute} value={minute} className="text-gray-900">{minute}분</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* 인원 */}
          <div>
            <label className="text-[12px] font-medium text-[#888] mb-1.5 block">인원</label>
            <div className="flex items-center gap-4 bg-[#F8F9FA] dark:bg-[#2A2C2E] rounded-xl px-4 py-2.5 border border-[#E0E0E0] dark:border-[#444]">
              <button
                type="button"
                onClick={() => setPartySize(Math.max(1, partySize - 1))}
                className="w-8 h-8 rounded-full bg-white dark:bg-[#3A3C3E] border border-[#E0E0E0] dark:border-[#555] flex items-center justify-center text-lg font-medium text-[#1A1A1A] dark:text-white shadow-sm"
                data-testid="button-decrease-party"
              >−</button>
              <span className="flex-1 text-center font-bold text-[16px] text-[#1A1A1A] dark:text-[#ECEDEE]">{partySize}명</span>
              <button
                type="button"
                onClick={() => setPartySize(partySize + 1)}
                className="w-8 h-8 rounded-full bg-white dark:bg-[#3A3C3E] border border-[#E0E0E0] dark:border-[#555] flex items-center justify-center text-lg font-medium text-[#1A1A1A] dark:text-white shadow-sm"
                data-testid="button-increase-party"
              >+</button>
            </div>
          </div>

          {/* 요청사항 */}
          <div>
            <label className="text-[12px] font-medium text-[#888] mb-1.5 block">요청사항 <span className="text-[#BBBBBB]">(선택)</span></label>
            <Textarea
              value={requestNote}
              onChange={(e) => setRequestNote(e.target.value)}
              placeholder="서비스, 메뉴 등 요청사항을 입력해 주세요"
              rows={2}
              className="rounded-xl border-[#E0E0E0] dark:border-[#444] bg-[#F8F9FA] dark:bg-[#2A2C2E] text-sm resize-none"
              data-testid="input-request-note"
            />
          </div>

          {/* 제출 버튼 */}
          <button
            type="submit"
            disabled={createReservation.isPending}
            className="w-full py-3.5 rounded-2xl bg-[#1a237e] text-white font-bold text-base flex items-center justify-center gap-2 disabled:opacity-60 border-0"
            data-testid="button-submit-reservation"
          >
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
