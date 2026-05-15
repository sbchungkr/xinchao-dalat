/**
 * capture-guide.ts
 *
 * 가이드 탭에 사용되는 이미지를 실제 앱 화면 스크린샷으로 자동 업데이트합니다.
 *
 * 사용법:
 *   npm run capture-guide
 *
 * 실행 전 조건:
 *   앱이 http://localhost:5000 에서 실행 중이어야 합니다 (npm run dev).
 */

import puppeteer, { Browser, Page } from "puppeteer";
import * as path from "path";
import * as fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const BASE_URL = process.env.APP_URL || "http://localhost:5000";
const OUTPUT_DIR = path.resolve(__dirname, "../client/public/guide-images");

const TABS = [
  { id: "places",   path: "/places",    filename: "places.jpg" },
  { id: "currency", path: "/currency",  filename: "currency.jpg" },
  { id: "checklist",path: "/checklist", filename: "checklist.jpg" },
  { id: "itinerary",path: "/itinerary", filename: "itinerary.jpg" },
  { id: "mylist",   path: "/my-list",   filename: "mylist.jpg" },
  { id: "community",path: "/community", filename: "community.jpg" },
];

const VIEWPORT = {
  width: 390,
  height: 844,
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};

async function waitForPageReady(page: Page): Promise<void> {
  try {
    await page.waitForFunction(
      () => document.readyState === "complete",
      { timeout: 8000 }
    );
  } catch {
    // 타임아웃 시에도 계속 진행 (iframe 등이 포함된 페이지 대응)
  }
  // React 컴포넌트 렌더링 대기
  await new Promise((r) => setTimeout(r, 2000));
}

async function captureScreenshot(
  browser: Browser,
  url: string,
  outputPath: string
): Promise<void> {
  const page = await browser.newPage();
  try {
    await page.setViewport(VIEWPORT);

    await page.setUserAgent(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
    );

    await page.goto(url, { waitUntil: "networkidle2", timeout: 20000 });
    await waitForPageReady(page);

    await page.screenshot({
      path: outputPath as `${string}.jpg`,
      type: "jpeg",
      quality: 92,
      fullPage: false,
    });

    console.log(`  ✓ 저장됨: ${path.basename(outputPath)}`);
  } finally {
    await page.close();
  }
}

async function checkAppRunning(): Promise<boolean> {
  try {
    const response = await fetch(BASE_URL, { signal: AbortSignal.timeout(5000) });
    return response.ok || response.status < 500;
  } catch {
    return false;
  }
}

async function main() {
  console.log("=== 가이드 이미지 캡처 시작 ===");
  console.log(`앱 URL: ${BASE_URL}`);
  console.log(`저장 폴더: ${OUTPUT_DIR}\n`);

  const isRunning = await checkAppRunning();
  if (!isRunning) {
    console.error(
      "❌ 앱이 실행되지 않고 있습니다.\n" +
        "   먼저 다른 터미널에서 `npm run dev` 를 실행한 후 다시 시도하세요.\n" +
        "   커스텀 URL은 APP_URL 환경변수로 지정 가능합니다.\n" +
        "   예) APP_URL=http://localhost:3000 npm run capture-guide"
    );
    process.exit(1);
  }

  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    console.log(`폴더 생성: ${OUTPUT_DIR}`);
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--lang=ko-KR,ko",
    ],
  });

  const failed: string[] = [];

  try {
    console.log("브라우저 실행됨. 캡처 시작...\n");

    for (const tab of TABS) {
      const url = `${BASE_URL}${tab.path}`;
      const outputPath = path.join(OUTPUT_DIR, tab.filename);
      console.log(`[${tab.id}] ${url}`);
      try {
        await captureScreenshot(browser, url, outputPath);
      } catch (err) {
        console.error(`  ✗ 실패: ${tab.filename} — ${(err as Error).message}`);
        failed.push(tab.filename);
      }
    }

    const successCount = TABS.length - failed.length;
    console.log("\n=== 캡처 완료 ===");
    console.log(`성공: ${successCount}개 / 실패: ${failed.length}개 (총 ${TABS.length}개)`);
    if (failed.length > 0) {
      console.error(`실패 목록: ${failed.join(", ")}`);
    } else {
      console.log(`모든 이미지가 ${OUTPUT_DIR} 에 저장되었습니다.`);
    }
  } finally {
    await browser.close();
  }

  if (failed.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("예기치 않은 오류:", err);
  process.exit(1);
});
