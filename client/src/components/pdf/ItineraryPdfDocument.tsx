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

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: "NotoSansKR",
    fontSize: 10,
    backgroundColor: "#FFFFFF",
  },
  header: {
    marginBottom: 20,
    borderBottom: "2px solid #1E3A5F",
    paddingBottom: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
    color: "#1E3A5F",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: "#666666",
  },
  dateRange: {
    fontSize: 11,
    color: "#333333",
    marginTop: 5,
  },
  daySection: {
    marginBottom: 15,
    breakInside: "avoid",
  },
  dayHeader: {
    backgroundColor: "#1E3A5F",
    padding: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 4,
    marginBottom: 8,
  },
  dayTitle: {
    fontSize: 12,
    fontWeight: 700,
    color: "#FFFFFF",
  },
  dayDate: {
    fontSize: 10,
    color: "#E0E0E0",
  },
  hotelRow: {
    backgroundColor: "#F0F4F8",
    padding: 6,
    marginBottom: 8,
    borderRadius: 3,
  },
  hotelText: {
    fontSize: 9,
    color: "#666666",
  },
  table: {
    width: "100%",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
    borderBottom: "1px solid #E0E0E0",
    padding: 6,
  },
  tableHeaderText: {
    fontWeight: 700,
    fontSize: 9,
    color: "#333333",
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #F0F0F0",
    padding: 6,
    minHeight: 28,
  },
  timeCol: {
    width: "15%",
  },
  categoryCol: {
    width: "12%",
  },
  titleCol: {
    width: "35%",
  },
  memoCol: {
    width: "38%",
  },
  timeText: {
    fontSize: 9,
    color: "#1E3A5F",
    fontWeight: 700,
  },
  categoryBadge: {
    fontSize: 8,
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderRadius: 3,
    backgroundColor: "#E8F4FD",
    color: "#1E3A5F",
  },
  titleText: {
    fontSize: 10,
    color: "#1A1A1A",
  },
  memoText: {
    fontSize: 9,
    color: "#666666",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 30,
    right: 30,
    textAlign: "right",
    fontSize: 9,
    color: "#1E3A5F",
    borderTop: "1px solid #E0E0E0",
    paddingTop: 10,
  },
});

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

interface ItineraryPdfDocumentProps {
  itinerary: UserItinerary;
}

export function ItineraryPdfDocument({ itinerary }: ItineraryPdfDocumentProps) {
  const dateRangeText = itinerary.startDate && itinerary.endDate
    ? `${formatFullDate(itinerary.startDate)} ~ ${formatFullDate(itinerary.endDate)}`
    : `${itinerary.nights}박 ${itinerary.days}일`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{itinerary.name}</Text>
          <Text style={styles.subtitle}>
            {itinerary.nights}박 {itinerary.days}일 다낭 여행
          </Text>
          <Text style={styles.dateRange}>{dateRangeText}</Text>
        </View>

        {itinerary.days_data.map((day) => (
          <View key={day.dayIndex} style={styles.daySection} wrap={false}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayTitle}>
                Day {day.dayIndex} - {day.title}
              </Text>
              {day.date && (
                <Text style={styles.dayDate}>{formatDate(day.date)}</Text>
              )}
            </View>

            {day.hotelName && (
              <View style={styles.hotelRow}>
                <Text style={styles.hotelText}>[숙소] {day.hotelName}</Text>
              </View>
            )}

            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <View style={styles.timeCol}>
                  <Text style={styles.tableHeaderText}>시간</Text>
                </View>
                <View style={styles.categoryCol}>
                  <Text style={styles.tableHeaderText}>구분</Text>
                </View>
                <View style={styles.titleCol}>
                  <Text style={styles.tableHeaderText}>일정</Text>
                </View>
                <View style={styles.memoCol}>
                  <Text style={styles.tableHeaderText}>메모</Text>
                </View>
              </View>

              {day.items.map((item: ItineraryItem) => {
                const catColor = CATEGORY_COLORS[item.category] || { bg: "#F3F4F6", text: "#374151" };
                return (
                  <View key={item.id} style={styles.tableRow}>
                    <View style={styles.timeCol}>
                      <Text style={styles.timeText}>
                        {item.time}
                        {item.endTime && ` - ${item.endTime}`}
                      </Text>
                    </View>
                    <View style={styles.categoryCol}>
                      <Text style={[styles.categoryBadge, { backgroundColor: catColor.bg, color: catColor.text }]}>
                        {item.category}
                      </Text>
                    </View>
                    <View style={styles.titleCol}>
                      <Text style={styles.titleText}>{item.title}</Text>
                    </View>
                    <View style={styles.memoCol}>
                      <Text style={styles.memoText}>{item.memo || "-"}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ))}

        <Text style={styles.footer}>
          다낭여행의 시작 신짜오 다낭 (xinchao.co.kr)
        </Text>
      </Page>
    </Document>
  );
}
