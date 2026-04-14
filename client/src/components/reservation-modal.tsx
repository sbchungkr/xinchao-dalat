import { useState } from "react";
import { X, Calendar as CalendarIcon, Clock, Users, Phone, User, FileText, CalendarPlus, Building2 } from "lucide-react";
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
      toast({
        title: "로그인 필요",
        description: "예약을 하시려면 먼저 로그인해 주세요.",
        variant: "destructive",
      });
      return;
    }

    if (!customerName || !reservationDate || !selectedHour || !selectedMinute) {
      toast({
        title: "필수 정보 입력",
        description: "이름, 날짜, 시간을 모두 입력해 주세요.",
        variant: "destructive",
      });
      return;
    }

    const dateStr = format(reservationDate, "yyyy-MM-dd");
    const reservationTime = `${selectedHour}:${selectedMinute}`;

    createReservation.mutate({
      businessId: resolvedBusinessId,
      businessOwnerId: resolvedBusinessOwnerId,
      customerName,
      customerPhone,
      reservationDate: dateStr,
      reservationTime,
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
        className="fixed inset-0 z-[100] bg-black/50"
        onClick={onClose}
        data-testid="reservation-modal-overlay"
      />
      <div
        className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[101] max-w-md mx-auto bg-background rounded-2xl shadow-xl max-h-[85vh] overflow-y-auto scrollbar-hide"
        data-testid="reservation-modal"
      >
        <div className="sticky top-0 bg-primary text-primary-foreground p-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <CalendarPlus className="w-5 h-5" />
            예약 문의
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-primary-foreground/20 rounded-full transition-colors"
            data-testid="button-close-reservation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {hasAffiliates ? (
            <div className="space-y-1">
              <label className="text-base font-medium flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                예약할 제휴업체 선택
              </label>
              <Select value={selectedBizId} onValueChange={setSelectedBizId}>
                <SelectTrigger className="w-full text-base" data-testid="select-affiliate-business">
                  <SelectValue placeholder="업체 선택" />
                </SelectTrigger>
                <SelectContent className="z-[200] bg-white dark:bg-[#2A2C2E]">
                  {affiliateBusinesses.map((biz) => (
                    <SelectItem key={biz.id} value={biz.id} className="text-gray-900 dark:text-white">
                      {biz.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="bg-muted/50 rounded-xl p-3 mb-4">
              <p className="text-sm text-muted-foreground">예약 업소</p>
              <p className="text-lg font-semibold">{resolvedBusinessName}</p>
            </div>
          )}

          {hasAffiliates && selectedBiz && (
            <div className="bg-muted/50 rounded-xl p-3">
              <p className="text-sm text-muted-foreground">선택된 업체</p>
              <p className="text-lg font-semibold">{selectedBiz.name}</p>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-base font-medium flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              예약자 이름 *
            </label>
            <Input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="예약자 이름"
              required
              data-testid="input-customer-name"
            />
          </div>

          <div className="space-y-1">
            <label className="text-base font-medium flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary" />
              연락처 (선택)
            </label>
            <Input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="010-0000-0000"
              data-testid="input-customer-phone"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-base font-medium flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-primary" />
                날짜 *
              </label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal text-base h-9"
                    data-testid="button-select-date"
                  >
                    {reservationDate ? format(reservationDate, "yyyy-MM-dd") : "날짜 선택"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 z-[200] bg-white dark:bg-white" align="start">
                  <Calendar
                    mode="single"
                    selected={reservationDate}
                    onSelect={(date) => {
                      setReservationDate(date);
                    }}
                    disabled={(date) => date < today}
                    locale={ko}
                    initialFocus
                    className="text-gray-900"
                    classNames={{
                      day_today: "border-2 border-red-500 text-gray-900 rounded-full bg-transparent",
                      day_selected: "bg-red-500 text-white rounded-full hover:bg-red-600",
                    }}
                  />
                  <div className="p-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => setCalendarOpen(false)}
                    >
                      닫기
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-1">
              <label className="text-base font-medium flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                시간 *
              </label>
              <div className="flex gap-2">
                <Select value={selectedHour} onValueChange={setSelectedHour}>
                  <SelectTrigger className="flex-1 text-base" data-testid="select-hour">
                    <SelectValue placeholder="시" />
                  </SelectTrigger>
                  <SelectContent className="z-[200] bg-white dark:bg-white max-h-60">
                    {hours.map((hour) => (
                      <SelectItem key={hour} value={hour} className="text-gray-900">
                        {hour}시
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedMinute} onValueChange={setSelectedMinute}>
                  <SelectTrigger className="flex-1 text-base" data-testid="select-minute">
                    <SelectValue placeholder="분" />
                  </SelectTrigger>
                  <SelectContent className="z-[200] bg-white dark:bg-white">
                    {minutes.map((minute) => (
                      <SelectItem key={minute} value={minute} className="text-gray-900">
                        {minute}분
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-base font-medium flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              인원
            </label>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setPartySize(Math.max(1, partySize - 1))}
                data-testid="button-decrease-party"
              >
                -
              </Button>
              <span className="w-12 text-center font-semibold text-lg">{partySize}명</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setPartySize(partySize + 1)}
                data-testid="button-increase-party"
              >
                +
              </Button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-base font-medium flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              요청사항 (선택)
            </label>
            <Textarea
              value={requestNote}
              onChange={(e) => setRequestNote(e.target.value)}
              placeholder="서비스, 메뉴등 요청사항을 입력해 주세요"
              rows={3}
              data-testid="input-request-note"
            />
          </div>

          <div className="flex justify-center">
            <Button
              type="submit"
              size="lg"
              className="w-4/5 text-base font-semibold border-0"
              disabled={createReservation.isPending}
              data-testid="button-submit-reservation"
            >
              <CalendarPlus className="w-5 h-5 mr-2" />
              {createReservation.isPending ? "요청 중..." : "예약 요청"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
