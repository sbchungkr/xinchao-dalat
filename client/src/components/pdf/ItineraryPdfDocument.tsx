import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import type { UserItinerary, ItineraryItem } from "@/lib/itinerary-storage";

Font.register({
  family: "NotoSansKR",
  fonts: [
    {
      src: "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-kr@5.0.1/files/noto-sans-kr-korean-400-normal.woff",
      fontWeight: 400,
    },
    {
      src: "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-kr@5.0.1/files/noto-sans-kr-korean-700-normal.woff",
      fontWeight: 700,
    },
  ],
});

const primaryColor = "#1E3A5F";

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
  "이동": { bg: "#DBEAFE", text: "#1E40AF" },
  "숙박": { bg: "#EDE9FE", text: "#6D28D9" },
  "관광": { bg: "#FEF3C7", text: "#B45309" },
  "식사": { bg: "#FEE2E2", text: "#DC2626" },
  "쇼핑": { bg: "#FCE7F3", text: "#BE185D" },
  "마사지": { bg: "#CCFBF1", text: "#0D9488" },
  "카페": { bg: "#E0E7FF", text: "#4338CA" },
  "휴양": { bg: "#D1FAE5", text: "#059669" },
};

const TIME_SLOTS = [
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00", "16:00", "17:00",
  "18:00", "19:00", "20:00", "21:00", "22:00", "23:00",
];

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const weekday = weekdays[date.getDay()];
  return `${month}/${day}(${weekday})`;
}

function formatFullDate(dateStr: string): string {
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}.${month}.${day}`;
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
}

function getSlotIndex(time: string): number {
  const hour = parseInt(time.split(":")[0]);
  return Math.max(0, Math.min(TIME_SLOTS.length - 1, hour - 6));
}

function getSlotSpan(startTime: string, endTime?: string): number {
  if (!endTime) return 1;
  const startMins = timeToMinutes(startTime);
  const endMins = timeToMinutes(endTime);
  const slots = Math.ceil((endMins - startMins) / 60);
  return Math.max(1, Math.min(slots, TIME_SLOTS.length));
}

function getItemAtSlot(
  items: ItineraryItem[], 
  slotIndex: number
): { item: ItineraryItem; isStart: boolean; span: number } | null {
  for (const item of items) {
    const itemStartIndex = getSlotIndex(item.time);
    const itemSpan = getSlotSpan(item.time, item.endTime);
    if (slotIndex >= itemStartIndex && slotIndex < itemStartIndex + itemSpan) {
      return { item, isStart: slotIndex === itemStartIndex, span: itemSpan };
    }
  }
  return null;
}

interface ItineraryPdfDocumentProps {
  itinerary: UserItinerary;
}

export function ItineraryPdfDocument({ itinerary }: ItineraryPdfDocumentProps) {
  const numDays = itinerary.days_data.length;
  const dayColumnWidth = `${Math.floor(85 / numDays)}%`;
  const baseSlotHeight = numDays <= 4 ? 24 : numDays <= 6 ? 20 : 16;
  const fontSize = numDays <= 4 ? 7 : numDays <= 6 ? 6 : 5;
  
  const styles = StyleSheet.create({
    page: {
      padding: 12,
      fontFamily: "NotoSansKR",
      fontSize: fontSize,
      backgroundColor: "#FFFFFF",
    },
    header: {
      marginBottom: 6,
      borderBottom: `2px solid ${primaryColor}`,
      paddingBottom: 4,
    },
    title: {
      fontSize: fontSize + 6,
      fontWeight: 700,
      color: primaryColor,
      marginBottom: 1,
    },
    subtitle: {
      fontSize: fontSize + 2,
      color: "#666666",
    },
    dateRange: {
      fontSize: fontSize + 1,
      color: "#333333",
      marginTop: 1,
    },
    table: {
      width: "100%",
      borderWidth: 1,
      borderColor: "#E0E0E0",
      flexGrow: 1,
    },
    headerRow: {
      flexDirection: "row",
      backgroundColor: "#F8F9FA",
      borderBottomWidth: 1,
      borderColor: "#E0E0E0",
      minHeight: baseSlotHeight + 4,
    },
    timeHeaderCell: {
      width: "8%",
      padding: 2,
      borderRightWidth: 1,
      borderColor: "#E0E0E0",
      justifyContent: "center",
      alignItems: "center",
    },
    dayHeaderCell: {
      width: dayColumnWidth,
      padding: 2,
      borderRightWidth: 1,
      borderColor: "#E0E0E0",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: `${primaryColor}10`,
    },
    dayHeaderText: {
      fontSize: fontSize + 1,
      fontWeight: 700,
      color: primaryColor,
    },
    dayDateText: {
      fontSize: fontSize - 1,
      color: "#666666",
    },
    hotelText: {
      fontSize: fontSize - 1,
      color: "#666666",
    },
    slotRow: {
      flexDirection: "row",
      borderBottomWidth: 1,
      borderColor: "#F0F0F0",
      height: baseSlotHeight,
    },
    timeCell: {
      width: "8%",
      padding: 1,
      borderRightWidth: 1,
      borderColor: "#F0F0F0",
      backgroundColor: "#F8F9FA",
      justifyContent: "flex-start",
      alignItems: "center",
    },
    timeCellText: {
      fontSize: fontSize - 1,
      color: "#666666",
    },
    dayCell: {
      width: dayColumnWidth,
      borderRightWidth: 1,
      borderColor: "#F0F0F0",
      padding: 1,
    },
    itemBox: {
      padding: 2,
      borderRadius: 2,
      height: "100%",
    },
    continuationBox: {
      height: "100%",
      borderRadius: 0,
    },
    itemTime: {
      fontSize: fontSize - 1,
      fontWeight: 700,
    },
    itemTitle: {
      fontSize: fontSize,
      color: "#1A1A1A",
      fontWeight: 700,
    },
    footer: {
      position: "absolute",
      bottom: 10,
      right: 12,
      fontSize: fontSize,
      color: primaryColor,
    },
  });

  const dateRangeText = itinerary.startDate && itinerary.endDate
    ? `${formatFullDate(itinerary.startDate)} ~ ${formatFullDate(itinerary.endDate)}`
    : `${itinerary.nights}박 ${itinerary.days}일`;

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{itinerary.name}</Text>
          <Text style={styles.subtitle}>
            {itinerary.nights}박 {itinerary.days}일 다낭 여행
          </Text>
          <Text style={styles.dateRange}>{dateRangeText}</Text>
        </View>

        <View style={styles.table}>
          <View style={styles.headerRow}>
            <View style={styles.timeHeaderCell}>
              <Text style={{ fontSize: fontSize, fontWeight: 700, color: "#666666" }}>시간</Text>
            </View>
            {itinerary.days_data.map((day) => (
              <View key={day.dayIndex} style={styles.dayHeaderCell}>
                <Text style={styles.dayHeaderText}>Day {day.dayIndex}</Text>
                {day.date && (
                  <Text style={styles.dayDateText}>{formatDate(day.date)}</Text>
                )}
                {day.hotelName && (
                  <Text style={styles.hotelText}>[숙소] {day.hotelName}</Text>
                )}
              </View>
            ))}
          </View>

          {TIME_SLOTS.map((slot, slotIdx) => (
            <View key={slot} style={styles.slotRow}>
              <View style={styles.timeCell}>
                <Text style={styles.timeCellText}>{slot}</Text>
              </View>
              {itinerary.days_data.map((day, dayIdx) => {
                const result = getItemAtSlot(day.items, slotIdx);
                
                if (result) {
                  const { item, isStart } = result;
                  const catColor = CATEGORY_COLORS[item.category] || { bg: "#F3F4F6", text: "#374151" };
                  
                  if (isStart) {
                    const timeText = item.endTime 
                      ? `${item.time}-${item.endTime}` 
                      : item.time;
                    return (
                      <View key={dayIdx} style={styles.dayCell}>
                        <View style={[styles.itemBox, { backgroundColor: catColor.bg }]}>
                          <Text style={[styles.itemTime, { color: catColor.text }]}>{timeText} [{item.category}]</Text>
                          <Text style={styles.itemTitle}>{item.title}</Text>
                        </View>
                      </View>
                    );
                  }
                  
                  return (
                    <View key={dayIdx} style={styles.dayCell}>
                      <View style={[styles.continuationBox, { backgroundColor: catColor.bg }]} />
                    </View>
                  );
                }
                
                return <View key={dayIdx} style={styles.dayCell} />;
              })}
            </View>
          ))}
        </View>

        <Text style={styles.footer}>
          다낭여행의 시작 신짜오 다낭 (xinchao.co.kr)
        </Text>
      </Page>
    </Document>
  );
}
