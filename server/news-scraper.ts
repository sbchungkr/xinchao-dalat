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

    const rankPattern = /(\d)\s*\n\s*\[\*\*([^*]+)\*\*\]\((https:\/\/www\.insidevina\.com\/news\/articleView\.html\?idxno=\d+)\)/g;
    
    let match;
    while ((match = rankPattern.exec(html)) !== null && articles.length < 5) {
      const rank = parseInt(match[1], 10);
      const title = match[2].trim();
      const url = match[3];
      
      if (rank >= 1 && rank <= 5 && !articles.find(a => a.rank === rank)) {
        const thumbPattern = new RegExp(
          `\\[!\\[${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]\\((https://cdn\\.insidevina\\.com[^)]+)\\)\\]`,
          'i'
        );
        const thumbMatch = html.match(thumbPattern);
        
        articles.push({
          rank,
          title,
          url,
          thumbnailUrl: thumbMatch ? thumbMatch[1] : undefined,
        });
      }
    }

    if (articles.length === 0) {
      const simplePattern = /\n(\d)\s*\n\s*\[\*\*(.+?)\*\*\]/g;
      const urlPattern = /\(https:\/\/www\.insidevina\.com\/news\/articleView\.html\?idxno=(\d+)\)/g;
      
      const lines = html.split('\n');
      for (let i = 0; i < lines.length && articles.length < 5; i++) {
        const line = lines[i].trim();
        if (/^[1-5]$/.test(line)) {
          const rank = parseInt(line, 10);
          for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
            const titleMatch = lines[j].match(/\[\*\*(.+?)\*\*\]/);
            const urlMatch = lines[j].match(/\(https:\/\/www\.insidevina\.com\/news\/articleView\.html\?idxno=(\d+)\)/);
            if (titleMatch && urlMatch) {
              if (!articles.find(a => a.rank === rank)) {
                articles.push({
                  rank,
                  title: titleMatch[1].trim(),
                  url: `https://www.insidevina.com/news/articleView.html?idxno=${urlMatch[1]}`,
                });
              }
              break;
            }
          }
        }
      }
    }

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
    
    return articles;
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
}
