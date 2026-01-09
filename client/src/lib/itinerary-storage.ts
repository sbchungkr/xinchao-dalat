const STORAGE_KEY = "xinchao.itineraries.v1";

export interface ItineraryItem {
  id: string;
  time: string;
  title: string;
  category: string;
  memo: string;
}

export interface ItineraryDay {
  dayIndex: number;
  label: string;
  title: string;
  items: ItineraryItem[];
}

export interface UserItinerary {
  id: string;
  name: string;
  templateId: string;
  nights: number;
  days: number;
  createdAt: string;
  updatedAt: string;
  days_data: ItineraryDay[];
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getAllItineraries(): UserItinerary[] {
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
  if (index >= 0) {
    all[index] = { ...itinerary, updatedAt: new Date().toISOString() };
  } else {
    all.push(itinerary);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

export function createItineraryFromTemplate(
  template: { id: string; title: string; nights: number; days: number; days_data: ItineraryDay[] },
  customName?: string
): UserItinerary {
  const now = new Date().toISOString();
  const itinerary: UserItinerary = {
    id: generateId(),
    name: customName || `내 ${template.title}`,
    templateId: template.id,
    nights: template.nights,
    days: template.days,
    createdAt: now,
    updatedAt: now,
    days_data: JSON.parse(JSON.stringify(template.days_data)),
  };
  saveItinerary(itinerary);
  return itinerary;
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
