import { useState, useEffect, useRef } from "react";
import { useSearch, useLocation } from "wouter";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/components/theme-provider";
import { useSavedItems } from "@/hooks/use-saved-items";
import {
  Calendar,
  Plus,
  Trash2,
  Edit3,
  Clock,
  MapPin,
  Utensils,
  ShoppingBag,
  Camera,
  Car,
  Hotel,
  Sparkles,
  Coffee,
  Heart,
  ChevronRight,
  Check,
  X,
  Grid3X3,
  Pencil,
  Edit2,
  CalendarRange,
  Building2,
  Download,
  FileText,
  Image,
  Loader2,
} from "lucide-react";
import { exportToPdf, exportToImage } from "@/lib/itinerary-export";
import templatesData from "@/data/itinerary-templates.json";
import {
  getAllItineraries,
  getItinerary,
  createItineraryFromDates,
  deleteItinerary,
  addItemToDay,
  removeItemFromDay,
  updateItemInDay,
  updateItineraryName,
  updateDayHotel,
  updateDayTitle,
  calculateTripDuration,
  findMatchingTemplate,
  formatDate,
  formatDateWithYear,
  TIME_SLOTS,
  saveItinerary,
  type UserItinerary,
  type ItineraryItem,
} from "@/lib/itinerary-storage";
import { useItineraries } from "@/hooks/use-itineraries";
import { useAuth } from "@/hooks/use-auth";

const CATEGORY_ICONS: Record<string, typeof Clock> = {
  "이동": Car,
  "숙박": Hotel,
  "관광": Camera,
  "식사": Utensils,
  "쇼핑": ShoppingBag,
  "마사지": Sparkles,
  "카페": Coffee,
  "휴양": Heart,
  "유흥": Sparkles,
};

const CATEGORY_COLORS: Record<string, string> = {
  "이동": "#3B82F6",
  "숙박": "#8B5CF6",
  "관광": "#F59E0B",
  "식사": "#EF4444",
  "쇼핑": "#EC4899",
  "마사지": "#14B8A6",
  "카페": "#6366F1",
  "휴양": "#10B981",
  "유흥": "#D946EF",
};

const CATEGORIES = ["이동", "숙박", "관광", "식사", "쇼핑", "마사지", "카페", "휴양", "유흥"];

// 내 리스트 저장 아이템 타입
interface SavedItem {
  id: string;
  name: string;
  type: string;
  category?: string;
  image?: string;
  mapUrl?: string;
  address?: string;
  memo?: string;
}

const HOURS = [...Array.from({ length: 18 }, (_, i) => String(i + 6).padStart(2, "0")), "24", "01"];
const MINUTES = ["00", "30"];

function TimePicker({ 
  value, 
  onChange, 
  label 
}: { 
  value: string; 
  onChange: (v: string) => void; 
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [hour, minute] = value ? value.split(":") : ["09", "00"];

  const handleSelect = (h: string, m: string) => {
    onChange(`${h}:${m}`);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          className="w-20 h-8 px-2 justify-start text-sm font-normal bg-white dark:bg-[#2A2C2E] border-none"
        >
          <Clock className="w-3 h-3 mr-1 text-[#666666]" />
          {value || "00:00"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-2" align="start">
        {label && <p className="text-xs text-[#666666] mb-2">{label}</p>}
        <div className="flex gap-2">
          <div className="flex-1">
            <p className="text-xs text-[#666666] mb-1 text-center">시</p>
            <ScrollArea className="h-40">
              <div className="space-y-0.5">
                {HOURS.map(h => (
                  <Button
                    key={h}
                    variant={h === hour ? "default" : "ghost"}
                    size="sm"
                    className="w-full h-7 text-sm"
                    onClick={() => handleSelect(h, minute)}
                  >
                    {h}
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>
          <div className="flex-1">
            <p className="text-xs text-[#666666] mb-1 text-center">분</p>
            <div className="space-y-0.5">
              {MINUTES.map(m => (
                <Button
                  key={m}
                  variant={m === minute ? "default" : "ghost"}
                  size="sm"
                  className="w-full h-7 text-sm"
                  onClick={() => handleSelect(hour, m)}
                >
                  {m}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function getCategoryIcon(category: string) {
  return CATEGORY_ICONS[category] || MapPin;
}

function getCategoryColor(category: string) {
  return CATEGORY_COLORS[category] || "#666666";
}

function getSlotIndex(time: string): number {
  const hour = parseInt(time.split(":")[0]);
  return Math.max(0, hour - 6);
}

function getSlotSpan(startTime: string, endTime?: string): number {
  if (!endTime) return 1;
  const startHour = parseInt(startTime.split(":")[0]);
  const endHour = parseInt(endTime.split(":")[0]);
  return Math.max(1, endHour - startHour);
}

export default function ItineraryPage() {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const { user } = useAuth();
  const searchString = useSearch();
  const [, setLocation] = useLocation();
  const fromTravelTips = new URLSearchParams(searchString).get("from") === "travel-tips";
  const {
    itineraries,
    isLoading,
    isAuthenticated,
    saveItinerary: saveToServer,
    createItinerary: createOnServer,
    removeItinerary: removeFromServer,
    migrateLocalToServer,
    shouldMigrate,
    refetch,
  } = useItineraries();
  
  const [view, setView] = useState<"list" | "detail" | "create" | "overview">("list");
  const [selectedItinerary, setSelectedItinerary] = useState<UserItinerary | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(1);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<ItineraryItem | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({ 
    time: "09:00", endTime: "10:00", title: "", category: "관광", memo: "",
    placeId: "", placeName: "", placeImage: "", placeType: ""
  });
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState("");
  const [editingHotel, setEditingHotel] = useState(false);
  const [tempHotel, setTempHotel] = useState("");
  const [editingDayTitle, setEditingDayTitle] = useState(false);
  const [tempDayTitle, setTempDayTitle] = useState("");
  const [isExporting, setIsExporting] = useState(false);
  const overviewRef = useRef<HTMLDivElement>(null);
  const [hasMigrated, setHasMigrated] = useState(false);
  
  const [showPlaceSelector, setShowPlaceSelector] = useState(false);
  const [placeSelectionTarget, setPlaceSelectionTarget] = useState<'new' | 'edit'>('new');
  const { savedItems } = useSavedItems();

  useEffect(() => {
    if (!fromTravelTips) return;
    const handlePopState = () => {
      setLocation("/travel-tips");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [fromTravelTips]);

  useEffect(() => {
    if (shouldMigrate && !hasMigrated && !isLoading) {
      const localData = getAllItineraries();
      if (localData.length > 0 && itineraries.length === 0) {
        migrateLocalToServer.mutate();
        setHasMigrated(true);
      }
    }
  }, [shouldMigrate, hasMigrated, isLoading, itineraries.length]);

  const refreshItineraries = async () => {
    if (isAuthenticated) {
      await refetch();
    }
    if (selectedItinerary) {
      const updated = itineraries.find((it) => it.id === selectedItinerary.id);
      if (updated) setSelectedItinerary(updated);
    }
  };

  const getDurationInfo = () => {
    if (!startDate || !endDate) return null;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) return null;
    
    const duration = calculateTripDuration(startDate, endDate);
    const matchingTemplate = findMatchingTemplate(templatesData.templates, duration.days);
    
    return {
      ...duration,
      template: matchingTemplate,
      templateName: matchingTemplate ? `${matchingTemplate.nights}박 ${matchingTemplate.days}일 샘플 일정 적용` : "빈 일정표로 시작",
    };
  };

  const handleCreateItinerary = async () => {
    if (!startDate || !endDate) {
      toast({ title: "여행 날짜를 선택해주세요", variant: "destructive" });
      return;
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      toast({ title: "종료 날짜는 시작 날짜 이후여야 합니다", variant: "destructive" });
      return;
    }
    
    try {
      const newItinerary = await createOnServer(startDate, endDate, templatesData.templates);
      toast({ title: "일정표가 생성되었습니다" });
      setSelectedItinerary(newItinerary);
      setSelectedDayIndex(1);
      setStartDate("");
      setEndDate("");
      setView("detail");
    } catch (error) {
      toast({ title: "일정표 생성에 실패했습니다", variant: "destructive" });
    }
  };

  const handleDeleteItinerary = async (id: string) => {
    try {
      await removeFromServer(id);
      toast({ title: "일정표가 삭제되었습니다" });
      if (selectedItinerary?.id === id) {
        setSelectedItinerary(null);
        setView("list");
      }
    } catch (error) {
      toast({ title: "일정표 삭제에 실패했습니다", variant: "destructive" });
    }
  };

  const handleUpdateName = async () => {
    if (!selectedItinerary || !tempName.trim()) return;
    const updated = { ...selectedItinerary, name: tempName.trim(), updatedAt: new Date().toISOString() };
    if (isAuthenticated) {
      await saveToServer(updated);
    } else {
      updateItineraryName(selectedItinerary.id, tempName.trim());
    }
    setSelectedItinerary(updated);
    await refreshItineraries();
    setEditingName(false);
  };

  const handleUpdateDayHotel = async () => {
    if (!selectedItinerary) return;
    const updatedDaysData = selectedItinerary.days_data.map(day =>
      day.dayIndex === selectedDayIndex ? { ...day, hotelName: tempHotel.trim() } : day
    );
    const updated = { ...selectedItinerary, days_data: updatedDaysData, updatedAt: new Date().toISOString() };
    if (isAuthenticated) {
      await saveToServer(updated);
    } else {
      updateDayHotel(selectedItinerary.id, selectedDayIndex, tempHotel.trim());
    }
    setSelectedItinerary(updated);
    await refreshItineraries();
    setEditingHotel(false);
  };

  const handleUpdateDayTitle = async () => {
    if (!selectedItinerary || !tempDayTitle.trim()) return;
    const updatedDaysData = selectedItinerary.days_data.map(day =>
      day.dayIndex === selectedDayIndex ? { ...day, title: tempDayTitle.trim() } : day
    );
    const updated = { ...selectedItinerary, days_data: updatedDaysData, updatedAt: new Date().toISOString() };
    if (isAuthenticated) {
      await saveToServer(updated);
    } else {
      updateDayTitle(selectedItinerary.id, selectedDayIndex, tempDayTitle.trim());
    }
    setSelectedItinerary(updated);
    await refreshItineraries();
    setEditingDayTitle(false);
  };

  const handleSlotClick = (slot: string) => {
    const nextHour = parseInt(slot.split(":")[0]) + 1;
    const endTimeStr = `${nextHour.toString().padStart(2, "0")}:00`;
    setSelectedSlot(slot);
    setNewItem({ 
      time: slot, endTime: endTimeStr, title: "", category: "관광", memo: "",
      placeId: "", placeName: "", placeImage: "", placeType: ""
    });
    setShowAddDialog(true);
  };

  // 장소 선택 핸들러
  const handleSelectPlace = (place: SavedItem) => {
    if (placeSelectionTarget === 'new') {
      setNewItem({
        ...newItem,
        placeId: place.id,
        placeName: place.name,
        placeImage: place.image || "",
        placeType: place.type
      });
    } else if (editingItem) {
      setEditingItem({
        ...editingItem,
        placeId: place.id,
        placeName: place.name,
        placeImage: place.image || "",
        placeType: place.type
      });
    }
    setShowPlaceSelector(false);
  };

  // 장소 선택 초기화
  const handleClearPlace = (target: 'new' | 'edit') => {
    if (target === 'new') {
      setNewItem({
        ...newItem,
        placeId: "", placeName: "", placeImage: "", placeType: ""
      });
    } else if (editingItem) {
      setEditingItem({
        ...editingItem,
        placeId: undefined, placeName: undefined, placeImage: undefined, placeType: undefined
      });
    }
  };

  const handleAddItem = async () => {
    if (!selectedItinerary || !newItem.title) {
      toast({ title: "일정 제목을 입력해주세요", variant: "destructive" });
      return;
    }
    const newItemData: ItineraryItem = {
      id: `item_${Date.now()}`,
      time: newItem.time,
      endTime: newItem.endTime,
      title: newItem.title,
      category: newItem.category,
      memo: newItem.memo,
      placeId: newItem.placeId || undefined,
      placeName: newItem.placeName || undefined,
      placeImage: newItem.placeImage || undefined,
      placeType: newItem.placeType || undefined,
    };
    const updatedDaysData = selectedItinerary.days_data.map(day =>
      day.dayIndex === selectedDayIndex
        ? { ...day, items: [...day.items, newItemData].sort((a, b) => a.time.localeCompare(b.time)) }
        : day
    );
    const updated = { ...selectedItinerary, days_data: updatedDaysData, updatedAt: new Date().toISOString() };
    if (isAuthenticated) {
      await saveToServer(updated);
    } else {
      addItemToDay(selectedItinerary.id, selectedDayIndex, newItemData);
    }
    setSelectedItinerary(updated);
    setNewItem({ 
      time: "09:00", endTime: "10:00", title: "", category: "관광", memo: "",
      placeId: "", placeName: "", placeImage: "", placeType: ""
    });
    setSelectedSlot(null);
    setShowAddDialog(false);
    await refreshItineraries();
    toast({ title: "일정이 추가되었습니다" });
  };

  const handleUpdateItem = async () => {
    if (!selectedItinerary || !editingItem) return;
    const updatedDaysData = selectedItinerary.days_data.map(day =>
      day.dayIndex === selectedDayIndex
        ? { ...day, items: day.items.map(item => item.id === editingItem.id ? editingItem : item).sort((a, b) => a.time.localeCompare(b.time)) }
        : day
    );
    const updated = { ...selectedItinerary, days_data: updatedDaysData, updatedAt: new Date().toISOString() };
    if (isAuthenticated) {
      await saveToServer(updated);
    } else {
      updateItemInDay(selectedItinerary.id, selectedDayIndex, editingItem.id, editingItem);
    }
    setSelectedItinerary(updated);
    setEditingItem(null);
    await refreshItineraries();
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!selectedItinerary) return;
    const updatedDaysData = selectedItinerary.days_data.map(day =>
      day.dayIndex === selectedDayIndex
        ? { ...day, items: day.items.filter(item => item.id !== itemId) }
        : day
    );
    const updated = { ...selectedItinerary, days_data: updatedDaysData, updatedAt: new Date().toISOString() };
    if (isAuthenticated) {
      await saveToServer(updated);
    } else {
      removeItemFromDay(selectedItinerary.id, selectedDayIndex, itemId);
    }
    setSelectedItinerary(updated);
    await refreshItineraries();
    toast({ title: "일정이 삭제되었습니다" });
  };

  const handleExportPdf = async () => {
    if (!selectedItinerary) return;
    setIsExporting(true);
    try {
      await exportToPdf(selectedItinerary);
      toast({ title: "PDF 파일이 다운로드되었습니다" });
    } catch (error) {
      toast({ title: "PDF 생성 중 오류가 발생했습니다", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportImage = async () => {
    if (!selectedItinerary || !overviewRef.current) return;
    setIsExporting(true);
    try {
      await exportToImage(overviewRef.current, selectedItinerary);
      toast({ title: "이미지 파일이 다운로드되었습니다" });
    } catch (error) {
      toast({ title: "이미지 생성 중 오류가 발생했습니다", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  };

  const currentDay = selectedItinerary?.days_data.find(d => d.dayIndex === selectedDayIndex);
  const durationInfo = getDurationInfo();

  const getItemAtSlot = (items: ItineraryItem[], slotIndex: number): { item: ItineraryItem; isStart: boolean; span: number } | null => {
    for (const item of items) {
      const itemStartIndex = getSlotIndex(item.time);
      const itemSpan = getSlotSpan(item.time, item.endTime);
      if (slotIndex >= itemStartIndex && slotIndex < itemStartIndex + itemSpan) {
        return { item, isStart: slotIndex === itemStartIndex, span: itemSpan };
      }
    }
    return null;
  };

  if (view === "create") {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
        <PageHeader 
          title="새 일정표 만들기"
          subtitle="여행 날짜 선택"
          onBack={() => setView("list")}
        />
        <main className="px-4 py-4 max-w-lg lg:max-w-2xl mx-auto space-y-4">
          <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <CalendarRange className="w-5 h-5" style={{ color: primaryColor }} />
              <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">여행 기간 선택</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#666666] dark:text-[#BBBBBB] mb-1 block">시작 날짜</label>
                <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal bg-[#F8F9FA] dark:bg-[#353739] border-none h-10"
                      data-testid="input-start-date"
                    >
                      <Calendar className="mr-2 h-4 w-4" style={{ color: primaryColor }} />
                      {startDate ? formatDate(startDate) : "날짜 선택"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={startDate ? new Date(startDate + "T00:00:00") : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const year = date.getFullYear();
                          const month = String(date.getMonth() + 1).padStart(2, '0');
                          const day = String(date.getDate()).padStart(2, '0');
                          setStartDate(`${year}-${month}-${day}`);
                          setStartDateOpen(false);
                          setTimeout(() => setEndDateOpen(true), 100);
                        }
                      }}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <label className="text-xs text-[#666666] dark:text-[#BBBBBB] mb-1 block">종료 날짜</label>
                <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal bg-[#F8F9FA] dark:bg-[#353739] border-none h-10"
                      data-testid="input-end-date"
                    >
                      <Calendar className="mr-2 h-4 w-4" style={{ color: primaryColor }} />
                      {endDate ? formatDate(endDate) : "날짜 선택"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={endDate ? new Date(endDate + "T00:00:00") : undefined}
                      onSelect={(date) => {
                        if (date) {
                          const year = date.getFullYear();
                          const month = String(date.getMonth() + 1).padStart(2, '0');
                          const day = String(date.getDate()).padStart(2, '0');
                          setEndDate(`${year}-${month}-${day}`);
                          setEndDateOpen(false);
                        }
                      }}
                      disabled={(date) => {
                        if (!startDate) return false;
                        const start = new Date(startDate + "T00:00:00");
                        return date < start;
                      }}
                      modifiers={startDate ? { startDay: new Date(startDate + "T00:00:00") } : {}}
                      modifiersClassNames={{ startDay: "bg-red-500 text-white rounded-full" }}
                      defaultMonth={startDate ? new Date(startDate + "T00:00:00") : undefined}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {durationInfo && (
              <div 
                className="p-3 rounded-xl"
                style={{ backgroundColor: `${primaryColor}10` }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4" style={{ color: primaryColor }} />
                  <span className="font-semibold" style={{ color: primaryColor }}>
                    {durationInfo.nights}박 {durationInfo.days}일 여행
                  </span>
                </div>
                <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                  {formatDate(startDate)} ~ {formatDate(endDate)}
                </p>
                <div className="mt-2 flex items-center gap-1">
                  <Check className="w-3 h-3 text-green-500" />
                  <span className="text-xs text-green-600 dark:text-green-400">
                    {durationInfo.templateName}
                  </span>
                </div>
              </div>
            )}
          </div>

          <Button
            className="w-full h-12 text-white font-semibold text-lg"
            style={{ backgroundColor: primaryColor }}
            disabled={!durationInfo}
            onClick={handleCreateItinerary}
            data-testid="button-create-itinerary"
          >
            <Plus className="w-5 h-5 mr-2" />
            일정표 만들기
          </Button>

          <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]">
            <h4 className="text-sm font-semibold text-[#666666] dark:text-[#BBBBBB] mb-3">
              제공되는 샘플 일정
            </h4>
            <div className="space-y-2">
              {templatesData.templates.map((template) => (
                <div 
                  key={template.id}
                  className="flex items-center gap-2 text-sm text-[#666666] dark:text-[#BBBBBB]"
                >
                  <Check className="w-3 h-3" style={{ color: primaryColor }} />
                  <span>{template.nights}박 {template.days}일</span>
                  <span className="text-xs">- {template.description}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#999999] mt-3">
              * 선택한 기간에 맞는 샘플 일정이 자동으로 적용됩니다
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (view === "overview" && selectedItinerary) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
        <PageHeader 
          title="전체 일정 보기"
          subtitle={`${selectedItinerary.nights}박 ${selectedItinerary.days}일`}
          onBack={() => setView("detail")}
        />
        
        <div className="px-4 py-2 flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="h-9 px-3 gap-2"
                disabled={isExporting}
                data-testid="button-export-menu"
              >
                {isExporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span className="text-sm">내보내기</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExportImage} data-testid="button-export-image">
                <Image className="w-4 h-4 mr-2" />
                이미지로 저장 (PNG)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="overflow-hidden" ref={overviewRef}>
          <ScrollArea className="w-full h-[calc(100vh-120px)]" type="always">
            <div className="min-w-max">
              <div className="flex sticky top-0 z-20 bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244]">
                <div className="w-16 flex-shrink-0 p-2 border-r border-[#E0E0E0] dark:border-[#404244] bg-[#F8F9FA] dark:bg-[#353739] flex items-end justify-center">
                  <span className="text-xs font-semibold text-[#666666] dark:text-[#BBBBBB]">시간</span>
                </div>
                {selectedItinerary.days_data.map((day) => (
                  <div 
                    key={day.dayIndex}
                    className="w-36 flex-shrink-0 p-2 border-r border-[#E0E0E0] dark:border-[#404244] text-center"
                    style={{ backgroundColor: `${primaryColor}10` }}
                  >
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="font-semibold text-sm" style={{ color: primaryColor }}>
                        Day {day.dayIndex}
                      </span>
                      {day.date && (
                        <span className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                          {formatDate(day.date)}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#999999] truncate mt-0.5">
                      {day.title}
                    </div>
                    {day.hotelName && (
                      <div className="text-[10px] text-[#666666] dark:text-[#BBBBBB] flex items-center justify-center gap-1 mt-1">
                        <Building2 className="w-3 h-3" />
                        <span className="truncate">{day.hotelName}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              <div className="bg-white dark:bg-[#2A2C2E]">
                {TIME_SLOTS.map((slot, slotIdx) => {
                  const SLOT_HEIGHT = 60;
                  return (
                    <div key={slot} className="flex border-b border-[#F0F0F0] dark:border-[#404244]" style={{ height: `${SLOT_HEIGHT}px` }}>
                      <div className="w-16 flex-shrink-0 py-2 px-2 border-r border-[#F0F0F0] dark:border-[#404244] bg-[#F8F9FA] dark:bg-[#353739] flex items-start justify-center sticky left-0 z-10">
                        <span className="text-xs font-medium text-[#666666] dark:text-[#BBBBBB]">
                          {slot}
                        </span>
                      </div>
                      {selectedItinerary.days_data.map((day) => {
                        const result = getItemAtSlot(day.items, slotIdx);
                        if (result && result.isStart) {
                          const { item, span } = result;
                          const Icon = getCategoryIcon(item.category);
                          const color = getCategoryColor(item.category);
                          return (
                            <div 
                              key={`${day.dayIndex}-${slot}`}
                              className="w-36 flex-shrink-0 p-1 border-r border-[#F0F0F0] dark:border-[#404244] relative"
                            >
                              <div
                                className="p-1.5 rounded-md flex items-start gap-1 absolute left-1 right-1 z-10"
                                style={{ backgroundColor: `${color}30`, top: 0, height: `${span * SLOT_HEIGHT - 8}px` }}
                              >
                                {item.placeImage ? (
                                  <img 
                                    src={item.placeImage} 
                                    alt={item.placeName || item.title}
                                    className="w-5 h-5 rounded object-cover flex-shrink-0"
                                  />
                                ) : (
                                  <Icon className="w-3 h-3 flex-shrink-0 mt-0.5" style={{ color }} />
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-[#1A1A1A] dark:text-[#ECEDEE] line-clamp-1">
                                    {item.title}
                                  </p>
                                  {item.placeName && (
                                    <p className="text-[10px] text-[#666666] dark:text-[#AAAAAA] truncate">
                                      {item.placeName}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        }
                        if (result && !result.isStart) {
                          return (
                            <div 
                              key={`${day.dayIndex}-${slot}`}
                              className="w-36 flex-shrink-0 p-1 border-r border-[#F0F0F0] dark:border-[#404244]"
                            />
                          );
                        }
                        return (
                          <div 
                            key={`${day.dayIndex}-${slot}`}
                            className="w-36 flex-shrink-0 p-1 border-r border-[#F0F0F0] dark:border-[#404244]"
                          />
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
      </div>
    );
  }

  if (view === "detail" && selectedItinerary) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
        <PageHeader 
          title={`${selectedItinerary.nights}박 ${selectedItinerary.days}일`}
          subtitle={selectedItinerary.startDate && selectedItinerary.endDate 
            ? `${formatDate(selectedItinerary.startDate)} ~ ${formatDate(selectedItinerary.endDate)}`
            : "달랏 여행"
          }
          onBack={() => {
            setView("list");
            setSelectedItinerary(null);
          }}
        />
        
        <div className="bg-white dark:bg-[#2A2C2E] border-b border-[#E0E0E0] dark:border-[#404244] px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            {editingName ? (
              <div className="flex items-center gap-2 flex-1">
                <Input
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="bg-[#F8F9FA] dark:bg-[#353739] border-none text-sm h-7"
                  autoFocus
                />
                <div className="flex-1" />
                <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingName(false)}>
                  <X className="w-3 h-3" />
                </Button>
                <Button size="icon" className="h-7 w-7" style={{ backgroundColor: primaryColor }} onClick={handleUpdateName}>
                  <Check className="w-3 h-3 text-white" />
                </Button>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE] flex-1 truncate">
                  {selectedItinerary.name}
                </h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="gap-1 h-7 px-2 text-xs text-[#666666] dark:text-[#BBBBBB]"
                  onClick={() => { setTempName(selectedItinerary.name); setEditingName(true); }}
                >
                  <Pencil className="w-3 h-3" />
                  수정
                </Button>
              </>
            )}
          </div>
        </div>
        
        <div className="sticky top-[60px] z-30 bg-[#F8F9FA] dark:bg-[#1A1A1A] border-b border-[#E0E0E0] dark:border-[#404244]">
          <div className="flex overflow-x-auto px-4 py-2 gap-2 no-scrollbar">
            <button
              onClick={() => setView("overview")}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-[#2A2C2E] text-[#666666] dark:text-[#BBBBBB] flex items-center gap-1"
              data-testid="button-overview"
            >
              <Grid3X3 className="w-3 h-3" />
              전체
            </button>
            {selectedItinerary.days_data.map((day) => (
              <button
                key={day.dayIndex}
                onClick={() => setSelectedDayIndex(day.dayIndex)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex flex-col items-center ${
                  selectedDayIndex === day.dayIndex
                    ? "text-white"
                    : "bg-white dark:bg-[#2A2C2E] text-[#666666] dark:text-[#BBBBBB]"
                }`}
                style={selectedDayIndex === day.dayIndex ? { backgroundColor: primaryColor } : {}}
                data-testid={`day-tab-${day.dayIndex}`}
              >
                <span>Day {day.dayIndex}</span>
                {day.date && (
                  <span className="text-[10px] opacity-80">{formatDate(day.date).split(" ")[0]}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <main className="px-4 py-4 max-w-lg lg:max-w-2xl mx-auto">
          {currentDay && (
            <div className="mb-4 space-y-2">
              <div className="flex items-center gap-2">
                {editingDayTitle ? (
                  <div className="flex items-center gap-2 flex-1">
                    <Input
                      value={tempDayTitle}
                      onChange={(e) => setTempDayTitle(e.target.value)}
                      className="bg-[#F8F9FA] dark:bg-[#353739] border-none text-sm h-7"
                      autoFocus
                    />
                    <div className="flex-1" />
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingDayTitle(false)}>
                      <X className="w-3 h-3" />
                    </Button>
                    <Button size="icon" className="h-7 w-7" style={{ backgroundColor: primaryColor }} onClick={handleUpdateDayTitle}>
                      <Check className="w-3 h-3 text-white" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <h3 className="text-base font-semibold text-[#1A1A1A] dark:text-[#ECEDEE] flex-1">
                      {currentDay.title}
                    </h3>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="gap-1 h-7 px-2 text-xs text-[#666666] dark:text-[#BBBBBB]"
                      onClick={() => { setTempDayTitle(currentDay.title); setEditingDayTitle(true); }}
                    >
                      <Pencil className="w-3 h-3" />
                      수정
                    </Button>
                  </>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                {editingHotel ? (
                  <div className="flex items-center gap-2 flex-1">
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-[#F8F9FA] dark:bg-[#353739] rounded-lg">
                      <Building2 className="w-3.5 h-3.5 text-[#666666] dark:text-[#BBBBBB]" />
                      <Input
                        value={tempHotel}
                        onChange={(e) => setTempHotel(e.target.value)}
                        placeholder="숙소명"
                        className="bg-white dark:bg-[#2A2C2E] border-none text-sm h-7 w-48"
                        autoFocus
                      />
                    </div>
                    <div className="flex-1" />
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingHotel(false)}>
                      <X className="w-3 h-3" />
                    </Button>
                    <Button size="icon" className="h-7 w-7" style={{ backgroundColor: primaryColor }} onClick={handleUpdateDayHotel}>
                      <Check className="w-3 h-3 text-white" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 flex-1">
                      {currentDay.date && (
                        <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                          {formatDate(currentDay.date)}
                        </p>
                      )}
                      <div className="flex items-center gap-1.5 px-2 py-1 bg-[#F8F9FA] dark:bg-[#353739] rounded-lg">
                        <Building2 className="w-3.5 h-3.5 text-[#666666] dark:text-[#BBBBBB]" />
                        <span className="text-sm text-[#1A1A1A] dark:text-[#ECEDEE]">
                          {currentDay.hotelName || "숙소이름 입력"}
                        </span>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="gap-1 h-7 px-2 text-xs text-[#666666] dark:text-[#BBBBBB]"
                      onClick={() => { setTempHotel(currentDay.hotelName || ""); setEditingHotel(true); }}
                    >
                      <Pencil className="w-3 h-3" />
                      수정
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
            {TIME_SLOTS.map((slot, slotIdx) => {
              const result = currentDay ? getItemAtSlot(currentDay.items, slotIdx) : null;
              const SLOT_HEIGHT = 60;

              if (result && result.isStart) {
                const { item, span } = result;
                const Icon = getCategoryIcon(item.category);
                const color = getCategoryColor(item.category);
                const isEditing = editingItem?.id === item.id;

                return (
                  <div 
                    key={slot}
                    className="flex border-b border-[#F0F0F0] dark:border-[#404244] last:border-b-0"
                    style={{ height: `${SLOT_HEIGHT}px` }}
                  >
                    <button
                      onClick={() => handleSlotClick(slot)}
                      className="w-16 flex-shrink-0 py-2 px-2 border-r border-[#F0F0F0] dark:border-[#404244] flex items-start justify-center hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
                    >
                      <span className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB]">
                        {slot}
                      </span>
                    </button>
                    <div className="flex-1 p-1 relative">
                      {isEditing ? (
                        <div className="p-2 space-y-1.5 bg-[#F8F9FA] dark:bg-[#353739] rounded-lg absolute left-1 right-1 z-20" style={{ top: 0 }}>
                          <div className="flex gap-2 items-center">
                            <TimePicker
                              value={editingItem.time}
                              onChange={(v) => setEditingItem({ ...editingItem, time: v })}
                            />
                            <span className="text-xs text-[#666666]">~</span>
                            <TimePicker
                              value={editingItem.endTime || ""}
                              onChange={(v) => setEditingItem({ ...editingItem, endTime: v })}
                            />
                          </div>
                          <div className="flex gap-2">
                            {editingItem.category === "직접입력" || !CATEGORIES.includes(editingItem.category) ? (
                              <div className="flex gap-1">
                                <Input
                                  value={editingItem.category === "직접입력" ? "" : editingItem.category}
                                  onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value })}
                                  placeholder="카테고리 입력"
                                  className="w-20 bg-white dark:bg-[#2A2C2E] border-none text-sm h-8"
                                />
                                <Button 
                                  size="icon" 
                                  variant="ghost" 
                                  className="h-8 w-8"
                                  onClick={() => setEditingItem({ ...editingItem, category: CATEGORIES[0] })}
                                >
                                  <X className="w-3 h-3" />
                                </Button>
                              </div>
                            ) : (
                              <Select
                                value={editingItem.category}
                                onValueChange={(v) => setEditingItem({ ...editingItem, category: v })}
                              >
                                <SelectTrigger className="w-20 bg-white dark:bg-[#2A2C2E] border-none text-sm h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {CATEGORIES.map(cat => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                  ))}
                                  <SelectItem value="직접입력">직접입력</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                            <Input
                              value={editingItem.title}
                              onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                              placeholder="일정 이름"
                              className="flex-1 bg-white dark:bg-[#2A2C2E] border-none text-sm h-8"
                            />
                          </div>
                          {/* 장소 선택 버튼 */}
                          {editingItem.placeId ? (
                            <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-[#2A2C2E] rounded-md">
                              {editingItem.placeImage && (
                                <img 
                                  src={editingItem.placeImage} 
                                  alt={editingItem.placeName}
                                  className="w-8 h-8 rounded object-cover"
                                />
                              )}
                              <span className="flex-1 text-xs text-[#666666] truncate">
                                {editingItem.placeName}
                              </span>
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                className="h-5 w-5"
                                onClick={() => handleClearPlace('edit')}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full h-7 text-xs border-0 bg-white dark:bg-[#2A2C2E]"
                              onClick={() => {
                                setPlaceSelectionTarget('edit');
                                setShowPlaceSelector(true);
                              }}
                            >
                              <MapPin className="w-3 h-3 mr-1" />
                              내 리스트에서 장소 선택
                            </Button>
                          )}
                          <textarea
                            value={editingItem.memo}
                            onChange={(e) => setEditingItem({ ...editingItem, memo: e.target.value })}
                            placeholder="메모"
                            rows={2}
                            className="w-full bg-white dark:bg-[#2A2C2E] border-none text-sm p-2 rounded-md resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                          />
                          <div className="flex gap-2 justify-end">
                            <Button size="sm" variant="ghost" onClick={() => setEditingItem(null)}>
                              취소
                            </Button>
                            <Button size="sm" onClick={handleUpdateItem} style={{ backgroundColor: primaryColor }} className="text-white">
                              저장
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div
                          onClick={() => setEditingItem(item)}
                          className="flex items-start gap-2 p-2 rounded-t-lg group cursor-pointer hover:opacity-80 absolute left-1 right-1 z-10"
                          style={{ backgroundColor: `${color}30`, top: 0, height: `${span * SLOT_HEIGHT - 8}px` }}
                          data-testid={`item-${item.id}`}
                        >
                          {/* 장소 이미지가 있으면 아이콘 대신 이미지 표시 */}
                          {item.placeImage ? (
                            <img 
                              src={item.placeImage} 
                              alt={item.placeName || item.title}
                              className="w-7 h-7 rounded object-cover flex-shrink-0"
                            />
                          ) : (
                            <div 
                              className="w-7 h-7 rounded flex items-center justify-center flex-shrink-0"
                              style={{ backgroundColor: `${color}50` }}
                            >
                              <Icon className="w-4 h-4" style={{ color }} />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE]">
                              {item.title}
                            </p>
                            {item.placeName && (
                              <p className="text-xs text-[#888888] dark:text-[#AAAAAA] truncate mt-0.5">
                                {item.placeName}
                              </p>
                            )}
                            {item.memo && (
                              <p className="text-xs text-[#666666] dark:text-[#BBBBBB] truncate mt-0.5">
                                {item.memo}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); setEditingItem(item); }}>
                              <Edit3 className="w-3 h-3 text-[#666666]" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); handleRemoveItem(item.id); }}>
                              <Trash2 className="w-3 h-3 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              if (result && !result.isStart) {
                return (
                  <div 
                    key={slot}
                    className="flex border-b border-[#F0F0F0] dark:border-[#404244] last:border-b-0"
                    style={{ height: `${SLOT_HEIGHT}px` }}
                  >
                    <button
                      onClick={() => handleSlotClick(slot)}
                      className="w-16 flex-shrink-0 py-2 px-2 border-r border-[#F0F0F0] dark:border-[#404244] flex items-start justify-center hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
                    >
                      <span className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB]">
                        {slot}
                      </span>
                    </button>
                    <button 
                      onClick={() => handleSlotClick(slot)}
                      className="flex-1 hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors cursor-pointer"
                      data-testid={`empty-slot-${slot}`}
                    />
                  </div>
                );
              }

              return (
                <div 
                  key={slot}
                  className="flex border-b border-[#F0F0F0] dark:border-[#404244] last:border-b-0"
                  style={{ height: `${SLOT_HEIGHT}px` }}
                >
                  <button
                    onClick={() => handleSlotClick(slot)}
                    className="w-16 flex-shrink-0 py-2 px-2 border-r border-[#F0F0F0] dark:border-[#404244] flex items-start justify-center hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors"
                  >
                    <span className="text-sm font-medium text-[#666666] dark:text-[#BBBBBB]">
                      {slot}
                    </span>
                  </button>
                  <button 
                    onClick={() => handleSlotClick(slot)}
                    className="flex-1 hover:bg-[#F0F0F0] dark:hover:bg-[#404244] transition-colors cursor-pointer"
                    data-testid={`empty-slot-${slot}`}
                  />
                </div>
              );
            })}
          </div>
        </main>

        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>새 일정 추가</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div>
                  <label className="text-sm font-medium text-[#666666] mb-1 block">시작 시간</label>
                  <TimePicker
                    value={newItem.time}
                    onChange={(v) => setNewItem({ ...newItem, time: v })}
                  />
                </div>
                <span className="text-[#666666] mt-5">~</span>
                <div>
                  <label className="text-sm font-medium text-[#666666] mb-1 block">종료 시간</label>
                  <TimePicker
                    value={newItem.endTime}
                    onChange={(v) => setNewItem({ ...newItem, endTime: v })}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] mb-1 block">장소 선택 (내 리스트)</label>
                {newItem.placeId ? (
                  <div className="flex items-center gap-2 p-2 bg-[#F8F9FA] dark:bg-[#353739] rounded-lg">
                    {newItem.placeImage && (
                      <img 
                        src={newItem.placeImage} 
                        alt={newItem.placeName}
                        className="w-10 h-10 rounded-md object-cover"
                      />
                    )}
                    <span className="flex-1 text-sm font-medium text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                      {newItem.placeName}
                    </span>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-6 w-6"
                      onClick={() => handleClearPlace('new')}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full justify-start text-[#666666] bg-[#F8F9FA] dark:bg-[#353739] border-0"
                    onClick={() => {
                      setPlaceSelectionTarget('new');
                      setShowPlaceSelector(true);
                    }}
                    data-testid="button-select-place"
                  >
                    <MapPin className="w-4 h-4 mr-2" />
                    내 리스트에서 장소 선택
                  </Button>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] mb-1 block">일정 제목</label>
                <Input
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                  placeholder="예: 랑비앙산 관광"
                  className="bg-[#F8F9FA] dark:bg-[#353739] border-none"
                  data-testid="input-new-item-title"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] mb-1 block">카테고리</label>
                {newItem.category === "직접입력" || (!CATEGORIES.includes(newItem.category) && newItem.category !== "") ? (
                  <div className="flex gap-2">
                    <Input
                      value={newItem.category === "직접입력" ? "" : newItem.category}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                      placeholder="카테고리 직접 입력"
                      className="flex-1 bg-[#F8F9FA] dark:bg-[#353739] border-none"
                    />
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-9 w-9"
                      onClick={() => setNewItem({ ...newItem, category: CATEGORIES[0] })}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Select
                    value={newItem.category}
                    onValueChange={(v) => setNewItem({ ...newItem, category: v })}
                  >
                    <SelectTrigger className="bg-[#F8F9FA] dark:bg-[#353739] border-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(cat => {
                        const CatIcon = getCategoryIcon(cat);
                        return (
                          <SelectItem key={cat} value={cat}>
                            <div className="flex items-center gap-2">
                              <CatIcon className="w-4 h-4" style={{ color: getCategoryColor(cat) }} />
                              {cat}
                            </div>
                          </SelectItem>
                        );
                      })}
                      <SelectItem value="직접입력">
                        <div className="flex items-center gap-2">
                          <Edit2 className="w-4 h-4 text-[#666666]" />
                          직접입력
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-[#666666] mb-1 block">메모 (선택)</label>
                <Input
                  value={newItem.memo}
                  onChange={(e) => setNewItem({ ...newItem, memo: e.target.value })}
                  placeholder="추가 정보 입력"
                  className="bg-[#F8F9FA] dark:bg-[#353739] border-none"
                />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="ghost" onClick={() => setShowAddDialog(false)}>취소</Button>
                <Button onClick={handleAddItem} style={{ backgroundColor: primaryColor }} className="text-white">
                  추가
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* 장소 선택 모달 */}
        <Dialog open={showPlaceSelector} onOpenChange={setShowPlaceSelector}>
          <DialogContent className="max-w-sm max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>내 리스트에서 장소 선택</DialogTitle>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[60vh]">
              {savedItems.filter((item) => ['restaurant', 'place', 'spot', 'hotel', 'custom'].includes(item.type)).length === 0 ? (
                <div className="text-center py-8">
                  <Heart className="w-12 h-12 mx-auto mb-3" style={{ color: `${primaryColor}40` }} />
                  <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                    저장된 장소가 없습니다
                  </p>
                  <p className="text-xs text-[#999999] mt-1">
                    내 리스트에서 업소를 먼저 저장해주세요
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {savedItems
                    .filter((item) => ['restaurant', 'place', 'spot', 'hotel', 'custom'].includes(item.type))
                    .map((item) => (
                    <button
                      key={`${item.type}-${item.id}`}
                      onClick={() => handleSelectPlace(item)}
                      className="w-full flex items-center gap-3 p-3 rounded-lg bg-[#F8F9FA] dark:bg-[#353739] hover:bg-[#EEEEEE] dark:hover:bg-[#454749] transition-colors text-left"
                      data-testid={`place-${item.id}`}
                    >
                      {item.image ? (
                        <img 
                          src={item.image} 
                          alt={item.name}
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                        />
                      ) : (
                        <div 
                          className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: `${primaryColor}15` }}
                        >
                          <MapPin className="w-5 h-5" style={{ color: primaryColor }} />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                          {item.name}
                        </p>
                        {item.category && (
                          <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                            {item.category}
                          </p>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#999999] flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="나만의 일정표"
        subtitle="여행 일정 관리"
        showBack={fromTravelTips}
        onBack={fromTravelTips ? () => setLocation("/travel-tips") : undefined}
      />
      
      <main className="px-4 py-4 max-w-lg lg:max-w-2xl mx-auto space-y-4">
        <button
          onClick={() => setView("create")}
          className="w-full bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] flex items-center gap-3"
          style={{ borderLeft: `4px solid ${primaryColor}` }}
          data-testid="button-new-itinerary"
        >
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${primaryColor}15` }}
          >
            <Plus className="w-6 h-6" style={{ color: primaryColor }} />
          </div>
          <div className="flex-1 text-left">
            <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
              새 일정표 만들기
            </h3>
            <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
              여행 날짜를 선택하면 자동으로 샘플일정이 생성되니 수정해서 사용하세요
            </p>
          </div>
        </button>

        {itineraries.length > 0 && (
          <div className="bg-white dark:bg-[#2A2C2E] rounded-2xl shadow-[0px_2px_4px_rgba(0,0,0,0.08)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E0E0E0] dark:border-[#404244]">
              <h2 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                내 일정표
              </h2>
            </div>
            {itineraries.map((itinerary) => (
              <div
                key={itinerary.id}
                className="flex items-center gap-2 px-4 py-3 border-b border-[#E0E0E0] dark:border-[#404244] last:border-b-0"
              >
                <button
                  onClick={() => {
                    setSelectedItinerary(itinerary);
                    setSelectedDayIndex(1);
                    setView("detail");
                  }}
                  className="flex-1 flex items-center gap-3 text-left min-w-0"
                  data-testid={`itinerary-${itinerary.id}`}
                >
                  <Calendar className="w-5 h-5 flex-shrink-0" style={{ color: primaryColor }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                      {itinerary.name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-[#666666] dark:text-[#BBBBBB]">
                      <span>{itinerary.nights}박 {itinerary.days}일</span>
                      {itinerary.startDate && itinerary.endDate && (
                        <>
                          <span>•</span>
                          <span>{formatDateWithYear(itinerary.startDate)} ~ {formatDateWithYear(itinerary.endDate)}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#999999] flex-shrink-0" />
                </button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 flex-shrink-0"
                  onClick={() => handleDeleteItinerary(itinerary.id)}
                  data-testid={`delete-${itinerary.id}`}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {itineraries.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 mx-auto mb-4" style={{ color: `${primaryColor}40` }} />
            <p className="text-[#666666] dark:text-[#BBBBBB]">
              아직 저장된 일정표가 없습니다
            </p>
            <p className="text-sm text-[#999999] mt-1">
              여행 날짜를 선택하면 자동으로 샘플일정이 생성되니 수정해서 사용하세요
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
