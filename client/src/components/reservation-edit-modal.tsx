import { useState, useEffect } from "react";
import { X, Calendar as CalendarIcon, Clock, Users, User, FileText, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface Reservation {
  id: string;
  customerName: string;
  customerPhone: string;
  reservationDate: string;
  reservationTime: string;
  partySize: number;
  requestNote: string | null;
  businessName?: string;
}

interface ReservationEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservation: Reservation;
}

export function ReservationEditModal({ isOpen, onClose, reservation }: ReservationEditModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [customerName, setCustomerName] = useState(reservation.customerName);
  const [reservationDate, setReservationDate] = useState<Date | undefined>(
    reservation.reservationDate ? new Date(reservation.reservationDate) : undefined
  );
  const [selectedHour, setSelectedHour] = useState(reservation.reservationTime?.split(":")[0] || "");
  const [selectedMinute, setSelectedMinute] = useState(reservation.reservationTime?.split(":")[1] || "");
  const [partySize, setPartySize] = useState(reservation.partySize);
  const [requestNote, setRequestNote] = useState(reservation.requestNote || "");
  const [calendarOpen, setCalendarOpen] = useState(false);

  useEffect(() => {
    setCustomerName(reservation.customerName);
    setReservationDate(reservation.reservationDate ? new Date(reservation.reservationDate) : undefined);
    setSelectedHour(reservation.reservationTime?.split(":")[0] || "");
    setSelectedMinute(reservation.reservationTime?.split(":")[1] || "");
    setPartySize(reservation.partySize);
    setRequestNote(reservation.requestNote || "");
  }, [reservation]);

  const updateReservation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("PATCH", `/api/reservations/${reservation.id}`, data);
    },
    onSuccess: () => {
      toast({
        title: "예약 변경 완료",
        description: "예약 정보가 수정되었습니다.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reservations/my"] });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "예약 변경 실패",
        description: error.message || "예약 변경 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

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

    updateReservation.mutate({
      customerName,
      reservationDate: dateStr,
      reservationTime,
      partySize,
      requestNote,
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
        data-testid="reservation-edit-modal-overlay"
      />
      <div 
        className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[101] max-w-md mx-auto bg-background rounded-2xl shadow-xl max-h-[85vh] overflow-y-auto"
        data-testid="reservation-edit-modal"
      >
        <div className="sticky top-0 bg-primary text-primary-foreground p-4 flex items-center justify-between rounded-t-2xl">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <CalendarPlus className="w-5 h-5" />
            예약 변경
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-primary-foreground/20 rounded-full transition-colors"
            data-testid="button-close-edit"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {reservation.businessName && (
            <div className="bg-muted/50 rounded-xl p-3 mb-4">
              <p className="text-sm text-muted-foreground">예약 업소</p>
              <p className="text-lg font-semibold">{reservation.businessName}</p>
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
              data-testid="input-edit-customer-name"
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
                    className="w-full justify-start text-left font-normal text-base"
                    data-testid="button-edit-date"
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
                  <SelectTrigger className="flex-1 text-base" data-testid="select-edit-hour">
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
                  <SelectTrigger className="flex-1 text-base" data-testid="select-edit-minute">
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
                data-testid="button-edit-decrease-party"
              >
                -
              </Button>
              <span className="w-12 text-center font-semibold text-lg">{partySize}명</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setPartySize(partySize + 1)}
                data-testid="button-edit-increase-party"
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
              data-testid="input-edit-request-note"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full text-base font-semibold border-0"
            disabled={updateReservation.isPending}
            data-testid="button-submit-edit"
          >
            {updateReservation.isPending ? "변경 중..." : "예약 변경"}
          </Button>
        </form>
      </div>
    </>
  );
}
