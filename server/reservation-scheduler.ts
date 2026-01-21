import { db } from "./db";
import { reservations, notifications } from "@shared/schema";
import { eq, and, gte, lte, isNull } from "drizzle-orm";
import { log } from "./index";

export async function sendReservationReminders() {
  const now = new Date();
  const fiftyMinutesLater = new Date(now.getTime() + 50 * 60 * 1000);
  const seventyMinutesLater = new Date(now.getTime() + 70 * 60 * 1000);
  
  const today = now.toISOString().split("T")[0];
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  
  const targetStartTime = `${String(fiftyMinutesLater.getHours()).padStart(2, "0")}:${String(fiftyMinutesLater.getMinutes()).padStart(2, "0")}`;
  const targetEndTime = `${String(seventyMinutesLater.getHours()).padStart(2, "0")}:${String(seventyMinutesLater.getMinutes()).padStart(2, "0")}`;
  
  const startDate = fiftyMinutesLater.toISOString().split("T")[0];
  const endDate = seventyMinutesLater.toISOString().split("T")[0];

  try {
    let upcomingReservations;
    
    if (startDate === endDate) {
      upcomingReservations = await db
        .select()
        .from(reservations)
        .where(
          and(
            eq(reservations.status, "confirmed"),
            eq(reservations.reservationDate, startDate),
            gte(reservations.reservationTime, targetStartTime),
            lte(reservations.reservationTime, targetEndTime),
            isNull(reservations.reminderSentAt)
          )
        );
    } else {
      const todayReservations = await db
        .select()
        .from(reservations)
        .where(
          and(
            eq(reservations.status, "confirmed"),
            eq(reservations.reservationDate, startDate),
            gte(reservations.reservationTime, targetStartTime),
            isNull(reservations.reminderSentAt)
          )
        );
      
      const tomorrowReservations = await db
        .select()
        .from(reservations)
        .where(
          and(
            eq(reservations.status, "confirmed"),
            eq(reservations.reservationDate, endDate),
            lte(reservations.reservationTime, targetEndTime),
            isNull(reservations.reminderSentAt)
          )
        );
      
      upcomingReservations = [...todayReservations, ...tomorrowReservations];
    }

    for (const reservation of upcomingReservations) {
      await db.insert(notifications).values({
        userId: reservation.userId,
        type: "reservation_reminder",
        title: "예약 알림",
        message: `오늘 ${reservation.reservationTime}에 예약이 있습니다. 잊지 마세요!`,
        relatedId: reservation.id,
        relatedType: "reservation",
        isRead: false,
      });

      await db.insert(notifications).values({
        userId: reservation.businessOwnerId,
        type: "reservation_reminder",
        title: "예약 알림",
        message: `오늘 ${reservation.reservationTime}에 ${reservation.customerName}님의 예약이 있습니다.`,
        relatedId: reservation.id,
        relatedType: "reservation",
        isRead: false,
      });

      await db
        .update(reservations)
        .set({ reminderSentAt: new Date() })
        .where(eq(reservations.id, reservation.id));
    }

    if (upcomingReservations.length > 0) {
      log(`Sent ${upcomingReservations.length} reservation reminders`, "scheduler");
    }
  } catch (error) {
    log(`Error sending reservation reminders: ${error}`, "scheduler");
  }
}

export function startReservationScheduler() {
  log("Starting reservation reminder scheduler (runs every 5 minutes)", "scheduler");
  
  sendReservationReminders();
  
  setInterval(() => {
    sendReservationReminders();
  }, 5 * 60 * 1000);
}
