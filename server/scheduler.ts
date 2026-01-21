import { updateNewsArticles } from "./news-scraper";

let schedulerInterval: NodeJS.Timeout | null = null;

function getNextSixAM(): Date {
  const now = new Date();
  const vietnamOffset = 7 * 60;
  const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
  const vietnamTime = new Date(utcTime + (vietnamOffset * 60000));
  
  const nextSixAM = new Date(vietnamTime);
  nextSixAM.setHours(6, 0, 0, 0);
  
  if (vietnamTime.getHours() >= 6) {
    nextSixAM.setDate(nextSixAM.getDate() + 1);
  }
  
  const utcNextSixAM = new Date(nextSixAM.getTime() - (vietnamOffset * 60000));
  return utcNextSixAM;
}

function getMillisecondsUntilSixAM(): number {
  const nextSixAM = getNextSixAM();
  const now = new Date();
  return nextSixAM.getTime() - now.getTime();
}

async function scheduledNewsUpdate() {
  console.log(`[Scheduler] Running scheduled news update at ${new Date().toISOString()}`);
  await updateNewsArticles();
  scheduleNextUpdate();
}

function scheduleNextUpdate() {
  if (schedulerInterval) {
    clearTimeout(schedulerInterval);
  }
  
  const msUntilNextRun = getMillisecondsUntilSixAM();
  const hoursUntil = Math.round(msUntilNextRun / (1000 * 60 * 60) * 10) / 10;
  
  console.log(`[Scheduler] Next news update scheduled in ${hoursUntil} hours (at ${getNextSixAM().toISOString()})`);
  
  schedulerInterval = setTimeout(scheduledNewsUpdate, msUntilNextRun);
}

export async function startScheduler() {
  console.log("[Scheduler] Starting news update scheduler...");
  
  console.log("[Scheduler] Running initial news fetch...");
  await updateNewsArticles();
  
  scheduleNextUpdate();
  
  console.log("[Scheduler] Scheduler started successfully");
}

export function stopScheduler() {
  if (schedulerInterval) {
    clearTimeout(schedulerInterval);
    schedulerInterval = null;
    console.log("[Scheduler] Scheduler stopped");
  }
}
