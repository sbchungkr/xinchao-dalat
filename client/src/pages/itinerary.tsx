import { useState, useEffect } from "react";
import { PageHeader } from "@/components/page-header";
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
import { useTheme } from "@/components/theme-provider";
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
  ChevronDown,
  ChevronUp,
  Check,
  X,
} from "lucide-react";
import templatesData from "@/data/itinerary-templates.json";
import {
  getAllItineraries,
  getItinerary,
  createItineraryFromTemplate,
  deleteItinerary,
  addItemToDay,
  removeItemFromDay,
  updateItemInDay,
  saveItinerary,
  type UserItinerary,
  type ItineraryItem,
  type ItineraryDay,
} from "@/lib/itinerary-storage";

const CATEGORY_ICONS: Record<string, typeof Clock> = {
  "이동": Car,
  "숙박": Hotel,
  "관광": Camera,
  "식사": Utensils,
  "쇼핑": ShoppingBag,
  "마사지": Sparkles,
  "카페": Coffee,
  "휴양": Heart,
};

const CATEGORIES = ["이동", "숙박", "관광", "식사", "쇼핑", "마사지", "카페", "휴양"];

function getCategoryIcon(category: string) {
  return CATEGORY_ICONS[category] || MapPin;
}

export default function ItineraryPage() {
  const { primaryColor } = useTheme();
  const { toast } = useToast();
  const [view, setView] = useState<"list" | "detail" | "templates">("list");
  const [itineraries, setItineraries] = useState<UserItinerary[]>([]);
  const [selectedItinerary, setSelectedItinerary] = useState<UserItinerary | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(1);
  const [showAddItem, setShowAddItem] = useState(false);
  const [editingItem, setEditingItem] = useState<ItineraryItem | null>(null);
  const [newItem, setNewItem] = useState({ time: "09:00", title: "", category: "관광", memo: "" });

  useEffect(() => {
    setItineraries(getAllItineraries());
  }, []);

  const refreshItineraries = () => {
    setItineraries(getAllItineraries());
    if (selectedItinerary) {
      const updated = getItinerary(selectedItinerary.id);
      if (updated) setSelectedItinerary(updated);
    }
  };

  const handleCreateFromTemplate = (template: typeof templatesData.templates[0]) => {
    const newItinerary = createItineraryFromTemplate(template);
    toast({ title: "일정표가 생성되었습니다" });
    setItineraries(getAllItineraries());
    setSelectedItinerary(newItinerary);
    setSelectedDayIndex(1);
    setView("detail");
  };

  const handleDeleteItinerary = (id: string) => {
    deleteItinerary(id);
    toast({ title: "일정표가 삭제되었습니다" });
    setItineraries(getAllItineraries());
    if (selectedItinerary?.id === id) {
      setSelectedItinerary(null);
      setView("list");
    }
  };

  const handleAddItem = () => {
    if (!selectedItinerary || !newItem.title) {
      toast({ title: "일정 제목을 입력해주세요", variant: "destructive" });
      return;
    }
    addItemToDay(selectedItinerary.id, selectedDayIndex, newItem);
    setNewItem({ time: "09:00", title: "", category: "관광", memo: "" });
    setShowAddItem(false);
    refreshItineraries();
    toast({ title: "일정이 추가되었습니다" });
  };

  const handleUpdateItem = () => {
    if (!selectedItinerary || !editingItem) return;
    updateItemInDay(selectedItinerary.id, selectedDayIndex, editingItem.id, editingItem);
    setEditingItem(null);
    refreshItineraries();
    toast({ title: "일정이 수정되었습니다" });
  };

  const handleRemoveItem = (itemId: string) => {
    if (!selectedItinerary) return;
    removeItemFromDay(selectedItinerary.id, selectedDayIndex, itemId);
    refreshItineraries();
    toast({ title: "일정이 삭제되었습니다" });
  };

  const currentDay = selectedItinerary?.days_data.find(d => d.dayIndex === selectedDayIndex);

  if (view === "templates") {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
        <PageHeader 
          title="샘플 일정표"
          subtitle="템플릿 선택"
          onBack={() => setView("list")}
        />
        <main className="px-4 py-4 max-w-lg lg:max-w-2xl mx-auto space-y-3">
          {templatesData.templates.map((template) => (
            <button
              key={template.id}
              onClick={() => handleCreateFromTemplate(template)}
              className="w-full bg-white dark:bg-[#2A2C2E] rounded-2xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] text-left hover:shadow-md transition-shadow"
              data-testid={`template-${template.id}`}
            >
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${primaryColor}15` }}
                >
                  <Calendar className="w-6 h-6" style={{ color: primaryColor }} />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-[#1A1A1A] dark:text-[#ECEDEE]">
                    {template.title}
                  </h3>
                  <p className="text-sm text-[#666666] dark:text-[#BBBBBB]">
                    {template.description}
                  </p>
                  <div className="flex gap-2 mt-1">
                    <Badge variant="secondary" className="text-[10px]">{template.nights}박 {template.days}일</Badge>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#999999]" />
              </div>
            </button>
          ))}
        </main>
      </div>
    );
  }

  if (view === "detail" && selectedItinerary) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
        <PageHeader 
          title={selectedItinerary.name}
          subtitle={`${selectedItinerary.nights}박 ${selectedItinerary.days}일`}
          onBack={() => {
            setView("list");
            setSelectedItinerary(null);
          }}
        />
        
        <div className="sticky top-[60px] z-30 bg-[#F8F9FA] dark:bg-[#1A1A1A] border-b border-[#E0E0E0] dark:border-[#404244]">
          <div className="flex overflow-x-auto px-4 py-2 gap-2 no-scrollbar">
            {selectedItinerary.days_data.map((day) => (
              <button
                key={day.dayIndex}
                onClick={() => setSelectedDayIndex(day.dayIndex)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedDayIndex === day.dayIndex
                    ? "text-white"
                    : "bg-white dark:bg-[#2A2C2E] text-[#666666] dark:text-[#BBBBBB]"
                }`}
                style={selectedDayIndex === day.dayIndex ? { backgroundColor: primaryColor } : {}}
                data-testid={`day-tab-${day.dayIndex}`}
              >
                {day.label}
              </button>
            ))}
          </div>
        </div>

        <main className="px-4 py-4 max-w-lg lg:max-w-2xl mx-auto">
          {currentDay && (
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#1A1A1A] dark:text-[#ECEDEE]">
                {currentDay.title}
              </h2>
            </div>
          )}

          <div className="space-y-3">
            {currentDay?.items.map((item) => {
              const Icon = getCategoryIcon(item.category);
              const isEditing = editingItem?.id === item.id;
              
              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#2A2C2E] rounded-xl p-3 shadow-[0px_2px_4px_rgba(0,0,0,0.08)]"
                  data-testid={`item-${item.id}`}
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <Input
                          type="time"
                          value={editingItem.time}
                          onChange={(e) => setEditingItem({ ...editingItem, time: e.target.value })}
                          className="w-24 bg-[#F8F9FA] dark:bg-[#353739] border-none text-sm"
                        />
                        <Input
                          value={editingItem.title}
                          onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                          className="flex-1 bg-[#F8F9FA] dark:bg-[#353739] border-none text-sm"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Select
                          value={editingItem.category}
                          onValueChange={(v) => setEditingItem({ ...editingItem, category: v })}
                        >
                          <SelectTrigger className="w-28 bg-[#F8F9FA] dark:bg-[#353739] border-none text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CATEGORIES.map(cat => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                          value={editingItem.memo}
                          onChange={(e) => setEditingItem({ ...editingItem, memo: e.target.value })}
                          placeholder="메모"
                          className="flex-1 bg-[#F8F9FA] dark:bg-[#353739] border-none text-sm"
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button size="sm" variant="ghost" onClick={() => setEditingItem(null)}>
                          <X className="w-4 h-4" />
                        </Button>
                        <Button size="sm" onClick={handleUpdateItem} style={{ backgroundColor: primaryColor }} className="text-white">
                          <Check className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ backgroundColor: `${primaryColor}15` }}
                      >
                        <Icon className="w-5 h-5" style={{ color: primaryColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium" style={{ color: primaryColor }}>{item.time}</span>
                          <Badge variant="secondary" className="text-[10px]">{item.category}</Badge>
                        </div>
                        <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE] mt-0.5">
                          {item.title}
                        </p>
                        {item.memo && (
                          <p className="text-xs text-[#666666] dark:text-[#BBBBBB] mt-0.5">
                            {item.memo}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setEditingItem(item)}>
                          <Edit3 className="w-4 h-4 text-[#666666]" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => handleRemoveItem(item.id)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {showAddItem ? (
              <div className="bg-white dark:bg-[#2A2C2E] rounded-xl p-4 shadow-[0px_2px_4px_rgba(0,0,0,0.08)] space-y-3">
                <div className="flex gap-2">
                  <Input
                    type="time"
                    value={newItem.time}
                    onChange={(e) => setNewItem({ ...newItem, time: e.target.value })}
                    className="w-24 bg-[#F8F9FA] dark:bg-[#353739] border-none"
                  />
                  <Input
                    value={newItem.title}
                    onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                    placeholder="일정 제목"
                    className="flex-1 bg-[#F8F9FA] dark:bg-[#353739] border-none"
                    data-testid="input-new-item-title"
                  />
                </div>
                <div className="flex gap-2">
                  <Select
                    value={newItem.category}
                    onValueChange={(v) => setNewItem({ ...newItem, category: v })}
                  >
                    <SelectTrigger className="w-28 bg-[#F8F9FA] dark:bg-[#353739] border-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    value={newItem.memo}
                    onChange={(e) => setNewItem({ ...newItem, memo: e.target.value })}
                    placeholder="메모 (선택)"
                    className="flex-1 bg-[#F8F9FA] dark:bg-[#353739] border-none"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" onClick={() => setShowAddItem(false)}>취소</Button>
                  <Button onClick={handleAddItem} style={{ backgroundColor: primaryColor }} className="text-white">
                    추가
                  </Button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddItem(true)}
                className="w-full py-3 border-2 border-dashed border-[#E0E0E0] dark:border-[#404244] rounded-xl flex items-center justify-center gap-2 text-[#666666] dark:text-[#BBBBBB] hover:border-[#999999] transition-colors"
                data-testid="button-add-item"
              >
                <Plus className="w-5 h-5" />
                <span>일정 추가</span>
              </button>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#1A1A1A] pb-20">
      <PageHeader 
        title="나만의 일정표"
        subtitle="여행 일정 관리"
      />
      
      <main className="px-4 py-4 max-w-lg lg:max-w-2xl mx-auto space-y-4">
        <button
          onClick={() => setView("templates")}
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
              샘플 템플릿으로 시작하기
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-[#999999]" />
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
                className="flex items-center gap-3 px-4 py-3 border-b border-[#E0E0E0] dark:border-[#404244] last:border-b-0"
              >
                <button
                  onClick={() => {
                    setSelectedItinerary(itinerary);
                    setSelectedDayIndex(1);
                    setView("detail");
                  }}
                  className="flex-1 flex items-center gap-3 text-left"
                  data-testid={`itinerary-${itinerary.id}`}
                >
                  <Calendar className="w-5 h-5" style={{ color: primaryColor }} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[#1A1A1A] dark:text-[#ECEDEE] truncate">
                      {itinerary.name}
                    </p>
                    <p className="text-xs text-[#666666] dark:text-[#BBBBBB]">
                      {itinerary.nights}박 {itinerary.days}일
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#999999]" />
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
              샘플 템플릿으로 나만의 일정표를 만들어보세요
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
