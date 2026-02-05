import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import type { NewsArticle } from '@/types';

// 建築業界のニュースソース
const NEWS_SOURCES = [
  {
    name: 'Google News - 建設業界',
    url: 'https://news.google.com/rss/search?q=%E5%BB%BA%E8%A8%AD%E6%A5%AD%E7%95%8C&hl=ja&gl=JP&ceid=JP:ja',
    type: 'rss' as const,
  },
  {
    name: 'Google News - 建築ニュース',
    url: 'https://news.google.com/rss/search?q=%E5%BB%BA%E7%AF%89%E3%83%8B%E3%83%A5%E3%83%BC%E3%82%B9&hl=ja&gl=JP&ceid=JP:ja',
    type: 'rss' as const,
  },
  {
    name: 'Google News - ゼネコン',
    url: 'https://news.google.com/rss/search?q=%E3%82%BC%E3%83%8D%E3%82%B3%E3%83%B3&hl=ja&gl=JP&ceid=JP:ja',
    type: 'rss' as const,
  },
];

// RSSフィードからニュースを取得
async function fetchRSSNews(sourceUrl: string, sourceName: string): Promise<NewsArticle[]> {
  try {
    const response = await fetch(sourceUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      console.error(`Failed to fetch RSS from ${sourceName}: ${response.status}`);
      return [];
    }

    const xmlText = await response.text();
    const $ = cheerio.load(xmlText, { xmlMode: true });

    const articles: NewsArticle[] = [];

    $('item').each((index, element) => {
      if (index >= 10) return false; // 各ソースから最大10件

      const $item = $(element);
      const title = $item.find('title').text().trim();
      const link = $item.find('link').text().trim();
      const pubDate = $item.find('pubDate').text().trim();
      const description = $item.find('description').text().trim();

      // Google Newsの説明文からソース名を抽出
      const $desc = cheerio.load(description);
      const sourceText = $desc('font').last().text().trim();
      const editor = sourceText || sourceName;

      // 説明文からHTMLタグを除去
      const cleanDescription = $desc.text()
        .replace(sourceText, '')
        .trim()
        .substring(0, 200);

      if (title && link) {
        articles.push({
          id: `${sourceName}-${index}-${Date.now()}`,
          title,
          description: cleanDescription || '詳細はリンク先をご確認ください。',
          url: link,
          source: sourceName,
          editor,
          publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
          imageUrl: null,
        });
      }
    });

    return articles;
  } catch (error) {
    console.error(`Error fetching RSS from ${sourceName}:`, error);
    return [];
  }
}

// 重複記事を除去
function deduplicateArticles(articles: NewsArticle[]): NewsArticle[] {
  const seen = new Set<string>();
  return articles.filter((article) => {
    const key = article.title.toLowerCase().substring(0, 50);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export async function GET() {
  try {
    // すべてのソースから並行してニュースを取得
    const allArticlesPromises = NEWS_SOURCES.map((source) =>
      fetchRSSNews(source.url, source.name)
    );

    const allArticlesArrays = await Promise.all(allArticlesPromises);
    const allArticles = allArticlesArrays.flat();

    // 重複を除去
    const uniqueArticles = deduplicateArticles(allArticles);

    // 日付順にソート（新しい順）
    uniqueArticles.sort((a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    // 最大30件を返す
    const limitedArticles = uniqueArticles.slice(0, 30);

    return NextResponse.json({
      success: true,
      articles: limitedArticles,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'ニュースの取得に失敗しました',
        articles: [],
      },
      { status: 500 }
    );
  }
}
