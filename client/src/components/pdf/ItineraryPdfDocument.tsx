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

const styles = StyleSheet.create({
  page: {
    padding: 15,
    fontFamily: "NotoSansKR",
    fontSize: 7,
    backgroundColor: "#FFFFFF",
  },
  header: {
    marginBottom: 8,
    borderBottom: `2px solid ${primaryColor}`,
    paddingBottom: 6,
  },
  title: {
    fontSize: 14,
    fontWeight: 700,
    color: primaryColor,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 9,
    color: "#666666",
  },
  dateRange: {
    fontSize: 8,
    color: "#333333",
    marginTop: 2,
  },
  daysContainer: {
    flexDirection: "row",
    gap: 8,
  },
  dayColumn: {
    flex: 1,
  },
  dayHeader: {
    backgroundColor: `${primaryColor}15`,
    padding: 4,
    borderRadius: 3,
    marginBottom: 4,
    alignItems: "center",
  },
  dayHeaderText: {
    fontSize: 9,
    fontWeight: 700,
    color: primaryColor,
  },
  dayDateText: {
    fontSize: 7,
    color: "#666666",
    marginTop: 1,
  },
  dayTitleText: {
    fontSize: 6,
    color: "#999999",
    marginTop: 1,
  },
  hotelText: {
    fontSize: 6,
    color: "#666666",
    marginTop: 2,
  },
  itemsList: {
    gap: 3,
  },
  itemBox: {
    padding: 4,
    borderRadius: 3,
    marginBottom: 2,
  },
  itemTime: {
    fontSize: 6,
    fontWeight: 700,
    marginBottom: 1,
  },
  itemTitle: {
    fontSize: 7,
    color: "#1A1A1A",
    fontWeight: 700,
  },
  itemCategory: {
    fontSize: 5,
    marginTop: 1,
  },
  itemMemo: {
    fontSize: 5,
    color: "#666666",
    marginTop: 1,
  },
  footer: {
    position: "absolute",
    bottom: 12,
    right: 15,
    fontSize: 7,
    color: primaryColor,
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
      <Page size="A4" orientation="landscape" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{itinerary.name}</Text>
          <Text style={styles.subtitle}>
            {itinerary.nights}박 {itinerary.days}일 다낭 여행
          </Text>
          <Text style={styles.dateRange}>{dateRangeText}</Text>
        </View>

        <View style={styles.daysContainer}>
          {itinerary.days_data.map((day) => {
            const sortedItems = [...day.items].sort((a, b) => {
              const timeA = a.time.split(":").map(Number);
              const timeB = b.time.split(":").map(Number);
              return (timeA[0] * 60 + timeA[1]) - (timeB[0] * 60 + timeB[1]);
            });

            return (
              <View key={day.dayIndex} style={styles.dayColumn}>
                <View style={styles.dayHeader}>
                  <Text style={styles.dayHeaderText}>Day {day.dayIndex}</Text>
                  {day.date && (
                    <Text style={styles.dayDateText}>{formatDate(day.date)}</Text>
                  )}
                  <Text style={styles.dayTitleText}>{day.title}</Text>
                  {day.hotelName && (
                    <Text style={styles.hotelText}>[숙소] {day.hotelName}</Text>
                  )}
                </View>

                <View style={styles.itemsList}>
                  {sortedItems.map((item) => {
                    const catColor = CATEGORY_COLORS[item.category] || { bg: "#F3F4F6", text: "#374151" };
                    const timeText = item.endTime 
                      ? `${item.time} - ${item.endTime}`
                      : item.time;

                    return (
                      <View 
                        key={item.id} 
                        style={[styles.itemBox, { backgroundColor: catColor.bg }]}
                      >
                        <Text style={[styles.itemTime, { color: catColor.text }]}>
                          {timeText}
                        </Text>
                        <Text style={styles.itemTitle}>{item.title}</Text>
                        <Text style={[styles.itemCategory, { color: catColor.text }]}>
                          {item.category}
                        </Text>
                        {item.memo && (
                          <Text style={styles.itemMemo}>{item.memo}</Text>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>

        <Text style={styles.footer}>
          다낭여행의 시작 신짜오 다낭 (xinchao.co.kr)
        </Text>
      </Page>
    </Document>
  );
}
