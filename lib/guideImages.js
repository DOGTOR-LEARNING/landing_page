/** A single canonical, crawler-accessible image for each guide across HTML,
 * social metadata, Article JSON-LD and image sitemaps. Older guides keep the
 * site's shared artwork until they receive their own cover. */
export function getGuideImage(article, baseUrl) {
  const cover = article.coverImage
  if (!cover) return { url: `${baseUrl}/dogtor_cover.png` }

  return {
    url: new URL(cover.src, baseUrl).href,
    width: cover.width,
    height: cover.height,
    alt: cover.alt,
  }
}
