import { db } from "./db";
import { analyticsEvents } from "@shared/schema";

interface PendingEvent {
  eventType: string;
  userId: string | null;
  sessionId: string | null;
  placeId: string | null;
  metadata: Record<string, any> | null;
  ipAddress: string | null;
  country: string | null;
  userAgent: string | null;
  createdAt: Date;
}

const buffer: PendingEvent[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
const FLUSH_INTERVAL_MS = 5000;
const MAX_BUFFER_SIZE = 100;

async function flushBuffer(): Promise<void> {
  if (buffer.length === 0) return;
  const batch = buffer.splice(0, buffer.length);
  try {
    await db.insert(analyticsEvents).values(
      batch.map((e) => ({
        eventType: e.eventType,
        userId: e.userId,
        sessionId: e.sessionId,
        placeId: e.placeId,
        metadata: e.metadata,
        ipAddress: e.ipAddress,
        country: e.country,
        userAgent: e.userAgent,
        createdAt: e.createdAt,
      }))
    );
  } catch (err) {
    console.error("[analytics-buffer] flush failed:", err);
  }
}

function scheduleFlush(): void {
  if (flushTimer) return;
  flushTimer = setTimeout(async () => {
    flushTimer = null;
    await flushBuffer();
  }, FLUSH_INTERVAL_MS);
}

export function bufferAnalyticsEvent(event: PendingEvent): void {
  buffer.push(event);
  if (buffer.length >= MAX_BUFFER_SIZE) {
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
    flushBuffer().catch(() => {});
  } else {
    scheduleFlush();
  }
}

process.on("SIGTERM", () => flushBuffer().finally(() => process.exit(0)));
process.on("SIGINT",  () => flushBuffer().finally(() => process.exit(0)));
