import { db } from "./db";
import { newsArticles } from "@shared/schema";
import { sql } from "drizzle-orm";

interface ScrapedArticle {
  rank: number;
  title: string;
  url: string;
  thumbnailUrl?: string;
}

export async function scrapeTopNews(): Promise<ScrapedArticle[]> {
  try {
    const response = await fetch("https://www.insidevina.com/", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`);
    }

    const html = await response.text();
    const articles: ScrapedArticle[] = [];

    // Find "많이 본 뉴스" section and extract articles
    // Pattern: <div class="auto-number">1</div> followed by <a href="..."><H2 class="auto-titles">Title</H2></a>
    
    // Extract the "많이 본 뉴스" section
    const mostViewedMatch = html.match(/많이\s*본\s*뉴스[\s\S]*?<div\s+id="skin-2"[\s\S]*?<\/section>/i);
    
    if (mostViewedMatch) {
      const sectionHtml = mostViewedMatch[0];
      
      // Pattern: auto-number with rank, followed by link with H2 title
      const itemPattern = /<div\s+class="auto-number">(\d)<\/div>[\s\S]*?<a\s+href="([^"]+)"[^>]*>[\s\S]*?<H2[^>]*>([^<]+)<\/H2>/gi;
      
      let match;
      while ((match = itemPattern.exec(sectionHtml)) !== null && articles.length < 5) {
        const rank = parseInt(match[1], 10);
        let url = match[2];
        if (!url.startsWith('http')) {
          url = `https://www.insidevina.com${url}`;
        }
        const title = match[3].trim();
        
        if (rank >= 1 && rank <= 5 && !articles.find(a => a.rank === rank)) {
          articles.push({ rank, title, url });
        }
      }
    }

    // Fallback: Try to find auto-number pattern directly
    if (articles.length === 0) {
      const directPattern = /<div\s+class="auto-number">(\d)<\/div>[\s\S]*?<a\s+href="(https?:\/\/[^"]+articleView[^"]+)"[^>]*>[\s\S]*?<H2[^>]*class="auto-titles[^"]*"[^>]*>([^<]+)<\/H2>/gi;
      
      let match;
      while ((match = directPattern.exec(html)) !== null && articles.length < 5) {
        const rank = parseInt(match[1], 10);
        const url = match[2];
        const title = match[3].trim();
        
        if (rank >= 1 && rank <= 5 && !articles.find(a => a.rank === rank)) {
          articles.push({ rank, title, url });
        }
      }
    }

    console.log(`[News Scraper] Found ${articles.length} articles`);
    return articles.sort((a, b) => a.rank - b.rank);
  } catch (error) {
    console.error("Error scraping news:", error);
    return [];
  }
}

export async function updateNewsArticles(): Promise<{ success: boolean; count: number }> {
  try {
    const articles = await scrapeTopNews();
    
    if (articles.length === 0) {
      console.log("No articles scraped, keeping existing data");
      return { success: false, count: 0 };
    }

    await db.delete(newsArticles);

    const now = new Date();
    for (const article of articles) {
      await db.insert(newsArticles).values({
        rank: article.rank,
        title: article.title,
        url: article.url,
        thumbnailUrl: article.thumbnailUrl,
        source: "insidevina.com",
        fetchedAt: now,
      });
    }

    console.log(`Successfully updated ${articles.length} news articles at ${now.toISOString()}`);
    return { success: true, count: articles.length };
  } catch (error) {
    console.error("Error updating news articles:", error);
    return { success: false, count: 0 };
  }
}

export async function getLatestNews() {
  try {
    const articles = await db
      .select()
      .from(newsArticles)
      .orderBy(newsArticles.rank);

    // Deduplicate by rank — keep only the first occurrence of each rank
    const seen = new Set<number>();
    const deduped = articles.filter((a) => {
      if (seen.has(a.rank)) return false;
      seen.add(a.rank);
      return true;
    });

    return deduped;
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
}
