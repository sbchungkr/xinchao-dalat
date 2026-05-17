// Business Hours Utility - Parse, cache, and evaluate business status

export type BusinessStatus = 'open' | 'break' | 'closed' | 'emergency' | 'holiday';

export interface BusinessHoursData {
  weekday?: string;
  weekend?: string;
  breakTime?: string;
  holiday?: string;
  emergencyClosure?: string;
}

export interface ParsedTimeRange {
  start: number; // minutes from midnight (e.g., 9:00 = 540)
  end: number;
}

export interface ParsedBusinessHours {
  weekday: ParsedTimeRange | null;
  weekend: { [key: string]: ParsedTimeRange }; // 토, 일 separately
  breakTime: ParsedTimeRange | null;
  emergencyClosure: ParsedTimeRange | null;
  emergencyText: string;
  holidayText: string;
}

export interface BusinessStatusResult {
  status: BusinessStatus;
  message: string;
  nextTransitionAt: Date | null;
}

// Cache for parsed business hours
const parseCache = new Map<string, ParsedBusinessHours>();

// Parse time string like "09:00" or "오전 09:00" or "오후 08:00" or "AM 9:00" or "PM 9:00" to minutes from midnight
// Supports 24:00 as end of day (equivalent to midnight next day = 1440 minutes)
function parseTime(timeStr: string): number | null {
  // Check for 오전/오후 format first
  const koAmpmMatch = timeStr.match(/(오전|오후)\s*(\d{1,2}):(\d{2})/);
  if (koAmpmMatch) {
    const isPM = koAmpmMatch[1] === '오후';
    let hours = parseInt(koAmpmMatch[2], 10);
    const minutes = parseInt(koAmpmMatch[3], 10);
    if (isPM && hours !== 12) hours += 12;
    if (!isPM && hours === 12) hours = 0;
    if (hours < 0 || hours > 24 || minutes < 0 || minutes > 59) return null;
    return hours * 60 + minutes;
  }

  // Check for English AM/PM format: "AM 9:00" or "PM 9:00"
  const enAmpmMatch = timeStr.match(/\b(AM|PM)\s*(\d{1,2}):(\d{2})/i);
  if (enAmpmMatch) {
    const isPM = enAmpmMatch[1].toUpperCase() === 'PM';
    let hours = parseInt(enAmpmMatch[2], 10);
    const minutes = parseInt(enAmpmMatch[3], 10);
    // Only convert if hours <= 12 (12-hour format). If hours > 12, already 24-hour format (e.g. "PM 20:00")
    if (hours <= 12) {
      if (isPM && hours !== 12) hours += 12;
      if (!isPM && hours === 12) hours = 0;
    }
    if (hours < 0 || hours > 24 || minutes < 0 || minutes > 59) return null;
    return hours * 60 + minutes;
  }
  
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  // Allow 24:00 as a valid end time (midnight)
  if (hours < 0 || hours > 24 || minutes < 0 || minutes > 59) return null;
  // 24:00 is treated as 1440 minutes (end of day)
  if (hours === 24 && minutes === 0) return 1440;
  if (hours === 24) return null; // 24:xx (except 24:00) is invalid
  return hours * 60 + minutes;
}

// Check if string indicates 24-hour operation
function is24Hours(str: string): boolean {
  if (!str) return false;
  const normalized = str.trim().toLowerCase();
  // Check for patterns like "24시간", "00:00-24:00", "24시", "24h", "항시", "상시"
  if (/24시간|24시|24h|항시|상시/.test(normalized)) return true;
  if (/00:00\s*[-~]\s*24:00/.test(normalized)) return true;
  if (/0:00\s*[-~]\s*24:00/.test(normalized)) return true;
  return false;
}

// Parse time range like "09:00-18:00", "09:00~18:00", "오전 09:00 ~ 오후 08:00", or "AM 9:00~PM 9:00"
function parseTimeRange(str: string): ParsedTimeRange | null {
  if (!str) return null;
  // Check for 24-hour operation first
  if (is24Hours(str)) {
    return { start: 0, end: 1440 }; // 00:00 to 24:00
  }
  
  // Check for Korean 오전/오후 format: "오전 09:00 ~ 오후 08:00"
  const koAmpmMatch = str.match(/((?:오전|오후)\s*\d{1,2}:\d{2})\s*[-~]\s*((?:오전|오후)\s*\d{1,2}:\d{2})/);
  if (koAmpmMatch) {
    const start = parseTime(koAmpmMatch[1]);
    const end = parseTime(koAmpmMatch[2]);
    if (start !== null && end !== null) return { start, end };
  }

  // Check for English AM/PM format: "AM 9:00~PM 9:00" or "AM 9:00 - PM 9:00"
  const enAmpmMatch = str.match(/((?:AM|PM)\s*\d{1,2}:\d{2})\s*[-~]\s*((?:AM|PM)\s*\d{1,2}:\d{2})/i);
  if (enAmpmMatch) {
    const start = parseTime(enAmpmMatch[1]);
    const end = parseTime(enAmpmMatch[2]);
    if (start !== null && end !== null) return { start, end };
  }
  
  const match = str.match(/(\d{1,2}:\d{2})\s*[-~]\s*(\d{1,2}:\d{2})/);
  if (!match) return null;
  const start = parseTime(match[1]);
  const end = parseTime(match[2]);
  if (start === null || end === null) return null;
  return { start, end };
}

// Parse weekend string like "토: 10:00-20:00, 일: 13:00-20:00"
function parseWeekend(str: string): { [key: string]: ParsedTimeRange } {
  const result: { [key: string]: ParsedTimeRange } = {};
  if (!str) return result;
  
  const dayPatterns = [
    { day: '토', pattern: /토[요일]*\s*:?\s*(\d{1,2}:\d{2}\s*[-~]\s*\d{1,2}:\d{2})/ },
    { day: '일', pattern: /일[요일]*\s*:?\s*(\d{1,2}:\d{2}\s*[-~]\s*\d{1,2}:\d{2})/ }
  ];
  
  for (const { day, pattern } of dayPatterns) {
    const match = str.match(pattern);
    if (match) {
      const range = parseTimeRange(match[1]);
      if (range) result[day] = range;
    }
  }
  
  // If no day-specific pattern, try to parse as single range for both days
  if (Object.keys(result).length === 0) {
    const range = parseTimeRange(str);
    if (range) {
      result['토'] = range;
      result['일'] = range;
    }
  }
  
  return result;
}

// Parse emergency closure text to extract time range
function parseEmergencyClosure(str: string): { range: ParsedTimeRange | null; text: string } {
  if (!str) return { range: null, text: '' };
  
  // Try to extract time range like "13:00~16:00"
  const range = parseTimeRange(str);
  return { range, text: str };
}

// Get cache key from business hours data
function getCacheKey(hours: BusinessHoursData): string {
  return JSON.stringify(hours);
}

// Parse and cache business hours
export function parseBusinessHours(hours: BusinessHoursData): ParsedBusinessHours {
  const cacheKey = getCacheKey(hours);
  const cached = parseCache.get(cacheKey);
  if (cached) return cached;
  
  const emergency = parseEmergencyClosure(hours.emergencyClosure || '');
  
  const parsed: ParsedBusinessHours = {
    weekday: parseTimeRange(hours.weekday || ''),
    weekend: parseWeekend(hours.weekend || ''),
    breakTime: parseTimeRange(hours.breakTime || ''),
    emergencyClosure: emergency.range,
    emergencyText: emergency.text,
    holidayText: hours.holiday || ''
  };
  
  parseCache.set(cacheKey, parsed);
  return parsed;
}

// Clear cache for specific business hours (call on owner edit)
export function clearBusinessHoursCache(hours?: BusinessHoursData): void {
  if (hours) {
    parseCache.delete(getCacheKey(hours));
  } else {
    parseCache.clear();
  }
}

// Get current day of week in Korean
function getDayOfWeek(date: Date): string {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return days[date.getDay()];
}

// Check if current time is within a time range
function isWithinRange(currentMinutes: number, range: ParsedTimeRange): boolean {
  if (range.end > range.start) {
    // Normal range (e.g., 09:00-18:00)
    return currentMinutes >= range.start && currentMinutes < range.end;
  } else {
    // Overnight range (e.g., 22:00-06:00)
    return currentMinutes >= range.start || currentMinutes < range.end;
  }
}

// Calculate minutes until a specific time
function minutesUntil(currentMinutes: number, targetMinutes: number): number {
  if (targetMinutes > currentMinutes) {
    return targetMinutes - currentMinutes;
  }
  // Next day
  return (24 * 60 - currentMinutes) + targetMinutes;
}

// Get the next transition time
function getNextTransition(
  now: Date,
  currentMinutes: number,
  parsed: ParsedBusinessHours,
  dayOfWeek: string
): Date | null {
  const transitions: number[] = [];
  
  // Get operating hours for today
  let todayHours: ParsedTimeRange | null = null;
  if (dayOfWeek === '토' || dayOfWeek === '일') {
    todayHours = parsed.weekend[dayOfWeek] || null;
  } else {
    todayHours = parsed.weekday;
  }
  
  if (todayHours) {
    transitions.push(todayHours.start, todayHours.end);
  }
  
  if (parsed.breakTime) {
    transitions.push(parsed.breakTime.start, parsed.breakTime.end);
  }
  
  if (parsed.emergencyClosure) {
    transitions.push(parsed.emergencyClosure.start, parsed.emergencyClosure.end);
  }
  
  // Find the next transition
  let minMinutes = Infinity;
  for (const t of transitions) {
    const diff = minutesUntil(currentMinutes, t);
    if (diff > 0 && diff < minMinutes) {
      minMinutes = diff;
    }
  }
  
  if (minMinutes === Infinity || minMinutes > 24 * 60) {
    return null;
  }
  
  const nextTime = new Date(now.getTime() + minMinutes * 60 * 1000);
  return nextTime;
}

// Check if today matches holiday text (e.g., "매주 월요일", "첫째 주 월요일", "1, 15일")
// If text has no day/date pattern and is not an "always open" note (연중무휴 etc.),
// treat it as an immediate closure notice (e.g. "임시휴무", "공사중 휴무") → always show.
function isTodayHoliday(holidayText: string, now: Date): boolean {
  if (!holidayText) return false;

  // "연중무휴", "상시영업", "매일 영업" etc. are "always open" notes — not a closure
  const alwaysOpenPattern = /연중무휴|상시영업|매일\s*영업|365일/;
  if (alwaysOpenPattern.test(holidayText)) return false;

  const dayOfWeek = getDayOfWeek(now);
  const dayOfMonth = now.getDate();
  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];

  let hasScheduledPattern = false;

  // Check for specific day patterns like "매주 월요일", "월요일"
  for (const dayName of dayNames) {
    if (holidayText.includes(dayName)) {
      hasScheduledPattern = true;
      if (dayOfWeek === dayName) return true;
    }
  }

  // Check for specific dates like "1일", "15일", "1, 15일"
  const dateMatches = holidayText.match(/(\d{1,2})일/g);
  if (dateMatches) {
    hasScheduledPattern = true;
    for (const match of dateMatches) {
      const date = parseInt(match.replace('일', ''), 10);
      if (date === dayOfMonth) return true;
    }
  }

  // No day/date pattern found → treat as immediate/temporary closure (임시휴무 etc.) → always show
  if (!hasScheduledPattern) return true;

  return false;
}

// Check if business hours data has any meaningful time information
function hasValidHoursData(hours: BusinessHoursData): boolean {
  if (!hours) return false;
  const hasWeekday = !!(hours.weekday && hours.weekday.trim() && /\d{1,2}:\d{2}/.test(hours.weekday));
  const hasWeekend = !!(hours.weekend && hours.weekend.trim() && /\d{1,2}:\d{2}/.test(hours.weekend));
  const hasEmergency = !!(hours.emergencyClosure && hours.emergencyClosure.trim());
  return hasWeekday || hasWeekend || hasEmergency;
}

// Main function: Get current business status
export function getBusinessStatus(
  hours: BusinessHoursData,
  now: Date = new Date()
): BusinessStatusResult {
  if (!hasValidHoursData(hours)) {
    return {
      status: 'open',
      message: '',
      nextTransitionAt: null
    };
  }

  const parsed = parseBusinessHours(hours);
  const dayOfWeek = getDayOfWeek(now);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  // Default result
  let result: BusinessStatusResult = {
    status: 'closed',
    message: '',
    nextTransitionAt: null
  };
  
  // 1. Check emergency closure first (highest priority) - show immediately if text exists
  if (parsed.emergencyText) {
    // If time range exists, check if within range; otherwise always show
    if (!parsed.emergencyClosure || isWithinRange(currentMinutes, parsed.emergencyClosure)) {
      result.status = 'emergency';
      result.message = `긴급휴무\n${parsed.emergencyText}`;
      result.nextTransitionAt = getNextTransition(now, currentMinutes, parsed, dayOfWeek);
      return result;
    }
  }

  // 2. Check holiday (second priority — show regardless of current time)
  if (parsed.holidayText && isTodayHoliday(parsed.holidayText, now)) {
    const ht = parsed.holidayText.trim();
    let formattedHoliday = '';
    if (ht.includes('휴무')) {
      formattedHoliday = ht;
    } else {
      const lastChar = ht.slice(-1);
      const hasJongseong = lastChar >= '가' && lastChar <= '힣' && ((lastChar.charCodeAt(0) - 0xAC00) % 28) !== 0;
      const particle = hasJongseong ? '은' : '는';
      formattedHoliday = `${ht}${particle} 휴무입니다`;
    }
    result.status = 'closed';
    result.message = formattedHoliday;
    result.nextTransitionAt = null;
    return result;
  }
  
  // 3. Get operating hours for today
  let todayHours: ParsedTimeRange | null = null;
  let hoursText = '';
  
  if (dayOfWeek === '토' || dayOfWeek === '일') {
    todayHours = parsed.weekend[dayOfWeek] || null;
    if (todayHours) {
      hoursText = `${dayOfWeek}요일 ${formatMinutes(todayHours.start)}-${formatMinutes(todayHours.end)}`;
    } else if (parsed.weekday) {
      todayHours = parsed.weekday;
      hoursText = `평일 ${formatMinutes(parsed.weekday.start)}-${formatMinutes(parsed.weekday.end)}`;
    }
  } else {
    todayHours = parsed.weekday;
    if (parsed.weekday) {
      hoursText = `평일 ${formatMinutes(parsed.weekday.start)}-${formatMinutes(parsed.weekday.end)}`;
    }
  }
  
  // 4. Check if within operating hours
  if (!todayHours || !isWithinRange(currentMinutes, todayHours)) {
    result.status = 'closed';
    // Format: "영업 종료\n(영업시간 : 평일 hh:mm-hh:mm)"
    result.message = hoursText ? `영업 종료\n(영업시간 : ${hoursText})` : '영업시간 정보 없음';
    result.nextTransitionAt = getNextTransition(now, currentMinutes, parsed, dayOfWeek);
    return result;
  }
  
  // 4. Check break time
  if (parsed.breakTime && isWithinRange(currentMinutes, parsed.breakTime)) {
    result.status = 'break';
    result.message = `브레이크 타임\n(${formatMinutes(parsed.breakTime.end)} 영업 재개 예정)`;
    result.nextTransitionAt = getNextTransition(now, currentMinutes, parsed, dayOfWeek);
    return result;
  }
  
  // 5. Business is open
  result.status = 'open';
  result.message = '';
  result.nextTransitionAt = getNextTransition(now, currentMinutes, parsed, dayOfWeek);
  return result;
}

// Format minutes to HH:MM
function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

