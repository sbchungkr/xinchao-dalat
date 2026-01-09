const STORAGE_KEY = "xinchao.itineraries.v2";
const OLD_STORAGE_KEY = "xinchao.itineraries.v1";

export interface ItineraryItem {
  id: string;
  time: string;
  endTime?: string;
  title: string;
  category: string;
  memo: string;
}

export interface ItineraryDay {
  dayIndex: number;
  label: string;
  title: string;
  date?: string;
  items: ItineraryItem[];
}

export interface UserItinerary {
  id: string;
  name: string;
  templateId: string;
  nights: number;
  days: number;
  startDate?: string;
  createdAt: string;
  updatedAt: string;
  days_data: ItineraryDay[];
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
  startDate?: string
): UserItinerary {
  const now = new Date().toISOString();
  const itinerary: UserItinerary = {
    id: generateId(),
    name: customName || `내 ${template.title}`,
    templateId: template.id,
    nights: template.nights,
    days: template.days,
    startDate: startDate,
    createdAt: now,
    updatedAt: now,
    days_data: JSON.parse(JSON.stringify(template.days_data)),
  };
  
  const finalItinerary = startDate ? updateItineraryDates(itinerary) : itinerary;
  saveItinerary(finalItinerary);
  return finalItinerary;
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
  "18:00", "19:00", "20:00", "21:00", "22:00", "23:00"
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
