import { updateNewsArticles } from "./news-scraper";

let schedulerInterval: NodeJS.Timeout | null = null;

// Update news every 30 minutes (30 min = 1800000 ms)
const NEWS_UPDATE_INTERVAL = 30 * 60 * 1000; // 30 minutes in milliseconds

async function scheduledNewsUpdate() {
  console.log(`[Scheduler] Running scheduled news update at ${new Date().toISOString()}`);
  try {
    const result = await updateNewsArticles();
    if (result.success) {
      console.log(`[Scheduler] Successfully updated ${result.count} news articles`);
    } else {
      console.log(`[Scheduler] News update returned no new articles, keeping existing data`);
    }
  } catch (error) {
    console.error("[Scheduler] Error during news update:", error);
  }
}

export async function startScheduler() {
  console.log("[Scheduler] Starting news update scheduler...");
  
  // Run initial news fetch
  console.log("[Scheduler] Running initial news fetch...");
  await scheduledNewsUpdate();
  
  // Schedule hourly updates
  console.log(`[Scheduler] Scheduling news updates every ${NEWS_UPDATE_INTERVAL / 60000} minutes`);
  schedulerInterval = setInterval(scheduledNewsUpdate, NEWS_UPDATE_INTERVAL);
  
  console.log("[Scheduler] Scheduler started successfully");
}

export function stopScheduler() {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("[Scheduler] Scheduler stopped");
  }
}
