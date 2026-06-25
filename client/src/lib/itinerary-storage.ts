const STORAGE_KEY = "xinchao.itineraries.v2";
const OLD_STORAGE_KEY = "xinchao.itineraries.v1";

export interface ItineraryItem {
  id: string;
  time: string;
  endTime?: string;
  title: string;
  category: string;
  memo: string;
  // 장소 선택 정보
  placeId?: string;
  placeName?: string;
  placeImage?: string;
  placeType?: string; // 'spot' | 'restaurant' | 'place' | 'custom' | 'tip' | 'premium'
}

export interface ItineraryDay {
  dayIndex: number;
  label: string;
  title: string;
  date?: string;
  hotelName?: string;
  items: ItineraryItem[];
}

export interface UserItinerary {
  id: string;
  name: string;
  templateId: string;
  nights: number;
  days: number;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  days_data: ItineraryDay[];
}

export function updateDayHotel(itineraryId: string, dayIndex: number, hotelName: string): void {
  const itinerary = getItinerary(itineraryId);
  if (!itinerary) return;
  
  const day = itinerary.days_data.find(d => d.dayIndex === dayIndex);
  if (day) {
    day.hotelName = hotelName;
    saveItinerary(itinerary);
  }
}

export function updateDayTitle(itineraryId: string, dayIndex: number, title: string): void {
  const itinerary = getItinerary(itineraryId);
  if (!itinerary) return;
  
  const day = itinerary.days_data.find(d => d.dayIndex === dayIndex);
  if (day) {
    day.title = title;
    saveItinerary(itinerary);
  }
}

export function calculateTripDuration(startDate: string, endDate: string): { days: number; nights: number } {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = end.getTime() - start.getTime();
  const days = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  const nights = days - 1;
  return { days, nights };
}

export function findMatchingTemplate(
  templates: Array<{ id: string; nights: number; days: number }>,
  targetDays: number
): { id: string; nights: number; days: number } | null {
  const exactMatch = templates.find(t => t.days === targetDays);
  if (exactMatch) return exactMatch;
  
  const sortedTemplates = [...templates].sort((a, b) => a.days - b.days);
  
  const largerTemplate = sortedTemplates.find(t => t.days >= targetDays);
  if (largerTemplate) return largerTemplate;
  
  return sortedTemplates[sortedTemplates.length - 1] || null;
}

export function createEmptyDaysData(days: number, startDate: string): ItineraryDay[] {
  const daysData: ItineraryDay[] = [];
  for (let i = 1; i <= days; i++) {
    daysData.push({
      dayIndex: i,
      label: `Day ${i}`,
      title: i === 1 ? "여행 시작" : i === days ? "여행 마지막 날" : `${i}일차`,
      date: getDateForDay(startDate, i),
      items: [],
    });
  }
  return daysData;
}

export function adjustTemplateToDays(
  templateDaysData: ItineraryDay[],
  targetDays: number,
  startDate: string
): ItineraryDay[] {
  const result: ItineraryDay[] = [];
  
  for (let i = 1; i <= targetDays; i++) {
    const templateDay = templateDaysData.find(d => d.dayIndex === i);
    if (templateDay) {
      result.push({
        ...JSON.parse(JSON.stringify(templateDay)),
        date: getDateForDay(startDate, i),
      });
    } else {
      result.push({
        dayIndex: i,
        label: `Day ${i}`,
        title: `${i}일차`,
        date: getDateForDay(startDate, i),
        items: [],
      });
    }
  }
  
  return result;
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const weekday = weekdays[date.getDay()];
  return `${month}/${day} (${weekday})`;
}

export function formatDateWithYear(dateString: string): string {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}/${month}/${day}`;
}

export function duplicateItinerary(itineraryId: string): UserItinerary | null {
  const original = getItinerary(itineraryId);
  if (!original) return null;
  
  const newItinerary: UserItinerary = {
    ...original,
    id: generateId(),
    name: `${original.name} (복사본)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    days_data: JSON.parse(JSON.stringify(original.days_data)),
  };
  
  saveItinerary(newItinerary);
  return newItinerary;
}

export function exportItinerary(itineraryId: string): string | null {
  const itinerary = getItinerary(itineraryId);
  if (!itinerary) return null;
  
  const exportData = {
    version: "xinchao.export.v1",
    exportedAt: new Date().toISOString(),
    itinerary: itinerary,
  };
  
  return JSON.stringify(exportData, null, 2);
}

export function importItinerary(jsonString: string): UserItinerary | null {
  try {
    const data = JSON.parse(jsonString);
    
    if (!data.version || !data.itinerary) {
      throw new Error("Invalid export format");
    }
    
    const imported = data.itinerary as UserItinerary;
    
    const newItinerary: UserItinerary = {
      ...imported,
      id: generateId(),
      name: `${imported.name} (가져옴)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    saveItinerary(newItinerary);
    return newItinerary;
  } catch (error) {
    console.error("Failed to import itinerary:", error);
    return null;
  }
}

export function addDays(dateString: string, days: number): string {
  const date = new Date(dateString);
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

export function getDateForDay(startDate: string, dayIndex: number): string {
  return addDays(startDate, dayIndex - 1);
}

export function updateItineraryDates(itinerary: UserItinerary): UserItinerary {
  if (!itinerary.startDate) return itinerary;
  
  const updatedDaysData = itinerary.days_data.map(day => ({
    ...day,
    date: getDateForDay(itinerary.startDate!, day.dayIndex),
    label: `Day ${day.dayIndex}`,
  }));
  
  return { ...itinerary, days_data: updatedDaysData };
}

function migrateOldData(): void {
  try {
    const oldData = localStorage.getItem(OLD_STORAGE_KEY);
    const newData = localStorage.getItem(STORAGE_KEY);
    
    if (oldData && !newData) {
      const oldItineraries: UserItinerary[] = JSON.parse(oldData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(oldItineraries));
    }
  } catch {
  }
}

export function getAllItineraries(): UserItinerary[] {
  migrateOldData();
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getItinerary(id: string): UserItinerary | undefined {
  const all = getAllItineraries();
  return all.find(it => it.id === id);
}

export function saveItinerary(itinerary: UserItinerary): void {
  const all = getAllItineraries();
  const index = all.findIndex(it => it.id === itinerary.id);
  const updatedItinerary = updateItineraryDates({
    ...itinerary,
    updatedAt: new Date().toISOString()
  });
  
  if (index >= 0) {
    all[index] = updatedItinerary;
  } else {
    all.push(updatedItinerary);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function createItineraryFromTemplate(
  template: { id: string; title: string; nights: number; days: number; days_data: ItineraryDay[] },
  customName?: string,
  startDate?: string,
  endDate?: string
): UserItinerary {
  const now = new Date().toISOString();
  
  let targetDays = template.days;
  let targetNights = template.nights;
  let daysData = JSON.parse(JSON.stringify(template.days_data));
  
  if (startDate && endDate) {
    const duration = calculateTripDuration(startDate, endDate);
    targetDays = duration.days;
    targetNights = duration.nights;
    daysData = adjustTemplateToDays(template.days_data, targetDays, startDate);
  }
  
  const itinerary: UserItinerary = {
    id: generateId(),
    name: customName || `${targetNights}박 ${targetDays}일 달랏 여행`,
    templateId: template.id,
    nights: targetNights,
    days: targetDays,
    startDate: startDate,
    endDate: endDate,
    createdAt: now,
    updatedAt: now,
    days_data: daysData,
  };
  
  const finalItinerary = startDate ? updateItineraryDates(itinerary) : itinerary;
  saveItinerary(finalItinerary);
  return finalItinerary;
}

export function createItineraryFromDates(
  startDate: string,
  endDate: string,
  templates: Array<{ id: string; title: string; nights: number; days: number; days_data: ItineraryDay[] }>,
  customName?: string
): UserItinerary {
  const duration = calculateTripDuration(startDate, endDate);
  const matchingTemplate = findMatchingTemplate(templates, duration.days);
  
  if (matchingTemplate) {
    const fullTemplate = templates.find(t => t.id === matchingTemplate.id)!;
    return createItineraryFromTemplate(fullTemplate, customName, startDate, endDate);
  }
  
  const now = new Date().toISOString();
  const itinerary: UserItinerary = {
    id: generateId(),
    name: customName || `${duration.nights}박 ${duration.days}일 달랏 여행`,
    templateId: "custom",
    nights: duration.nights,
    days: duration.days,
    startDate: startDate,
    endDate: endDate,
    createdAt: now,
    updatedAt: now,
    days_data: createEmptyDaysData(duration.days, startDate),
  };
  
  saveItinerary(itinerary);
  return itinerary;
}

export function updateItineraryStartDate(itineraryId: string, startDate: string): UserItinerary | undefined {
  const itinerary = getItinerary(itineraryId);
  if (!itinerary) return undefined;
  
  itinerary.startDate = startDate;
  const updated = updateItineraryDates(itinerary);
  saveItinerary(updated);
  return updated;
}

export function updateItineraryName(itineraryId: string, name: string): void {
  const itinerary = getItinerary(itineraryId);
  if (!itinerary) return;
  
  itinerary.name = name;
  saveItinerary(itinerary);
}

export function deleteItinerary(id: string): void {
  const all = getAllItineraries().filter(it => it.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function updateItineraryDay(
  itineraryId: string,
  dayIndex: number,
  updatedDay: ItineraryDay
): void {
  const itinerary = getItinerary(itineraryId);
  if (!itinerary) return;
  
  const dayIdx = itinerary.days_data.findIndex(d => d.dayIndex === dayIndex);
  if (dayIdx >= 0) {
    itinerary.days_data[dayIdx] = updatedDay;
    saveItinerary(itinerary);
  }
}

export function addItemToDay(
  itineraryId: string,
  dayIndex: number,
  item: Omit<ItineraryItem, "id">
): void {
  const itinerary = getItinerary(itineraryId);
  if (!itinerary) return;
  
  const day = itinerary.days_data.find(d => d.dayIndex === dayIndex);
  if (day) {
    day.items.push({ ...item, id: generateId() });
    day.items.sort((a, b) => a.time.localeCompare(b.time));
    saveItinerary(itinerary);
  }
}

export function removeItemFromDay(
  itineraryId: string,
  dayIndex: number,
  itemId: string
): void {
  const itinerary = getItinerary(itineraryId);
  if (!itinerary) return;
  
  const day = itinerary.days_data.find(d => d.dayIndex === dayIndex);
  if (day) {
    day.items = day.items.filter(item => item.id !== itemId);
    saveItinerary(itinerary);
  }
}

export function updateItemInDay(
  itineraryId: string,
  dayIndex: number,
  itemId: string,
  updates: Partial<ItineraryItem>
): void {
  const itinerary = getItinerary(itineraryId);
  if (!itinerary) return;
  
  const day = itinerary.days_data.find(d => d.dayIndex === dayIndex);
  if (day) {
    const item = day.items.find(i => i.id === itemId);
    if (item) {
      Object.assign(item, updates);
      day.items.sort((a, b) => a.time.localeCompare(b.time));
      saveItinerary(itinerary);
    }
  }
}

export function getAllItemsSorted(itinerary: UserItinerary): Array<ItineraryItem & { dayIndex: number; date?: string }> {
  const allItems: Array<ItineraryItem & { dayIndex: number; date?: string }> = [];
  
  for (const day of itinerary.days_data) {
    for (const item of day.items) {
      allItems.push({
        ...item,
        dayIndex: day.dayIndex,
        date: day.date,
      });
    }
  }
  
  allItems.sort((a, b) => {
    if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
    return a.time.localeCompare(b.time);
  });
  
  return allItems;
}

export const TIME_SLOTS = [
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
  "18:00", "19:00", "20:00", "21:00", "22:00", "23:00",
  "24:00", "01:00"
];

export function getSlotForTime(time: string): string {
  const hour = parseInt(time.split(":")[0]);
  if (hour < 6) return "06:00";
  if (hour >= 23) return "22:00";
  return `${hour.toString().padStart(2, "0")}:00`;
}

export function getItemsForSlot(items: ItineraryItem[], slot: string): ItineraryItem[] {
  return items.filter(item => getSlotForTime(item.time) === slot);
}
