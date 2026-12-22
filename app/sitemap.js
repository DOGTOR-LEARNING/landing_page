import { getAllArticles, getArticleUrl } from '@/lib/articles'
import { getGuideImage } from '@/lib/guideImages'
import { MARKET_TW, siteUrl } from '@/lib/market'

export default function sitemap() {
  const baseUrl = siteUrl(MARKET_TW)

  const articles = getAllArticles()
  const guideUrls = articles.map((article) => ({
    url: getArticleUrl(article.slug),
    lastModified: article.updateDate || article.publishDate,
    changeFrequency: 'monthly',
    priority: 0.7,
    ...(article.coverImage ? { images: [getGuideImage(article, baseUrl).url] } : {}),
  }))

  return [
    {
      url: `${baseUrl}/`,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/guide`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/parent-pro`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/learning-support`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/gift`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    ...guideUrls,
    {
      url: `${baseUrl}/faq`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/technology`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/reviews`,
      lastModified: '2026-12-22',
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/news`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/support`,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      // 廣告合作夥伴操作說明書：可被收錄，但網站上不放入口
      url: `${baseUrl}/ad-partner-guide`,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]
}
