import { notFound, permanentRedirect } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ArticleCTA from '@/components/ArticleCTA'
import RelatedArticles from '@/components/RelatedArticles'
import {
  getArticleBySlug,
  getAllArticles,
  getRelatedArticles,
  getArticleUrl,
} from '@/lib/articles'
import MarkdownContent from '@/components/MarkdownContent'
import GuideCover from '@/components/GuideCover'
import GuideTableOfContents, { guideSectionId } from '@/components/GuideTableOfContents'
import { getGuideImage } from '@/lib/guideImages'
import { closestSlug } from '@/lib/slugMatch'
import styles from './page.module.css'
import KeepWords from '@/components/KeepWords'

const BASE_URL = 'https://dogtor.superb-tutor.com'

// 找不到文章時，若網址只是拼錯（見 lib/slugMatch.js），308 轉到正確的文章。
function redirectIfTypo(slug) {
  const target = closestSlug(slug, getAllArticles().map((a) => a.slug))
  if (target) permanentRedirect(`/guide/${target}`)
}

export async function generateStaticParams() {
  const articles = getAllArticles()
  return articles.map((a) => ({ slug: a.slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) {
    redirectIfTypo(slug)
    return { title: '文章不存在' }
  }

  const image = getGuideImage(article, BASE_URL)
  return {
    // 後綴盡量短：Google 約只顯示 30 個中文字，文章標題本身才是點擊關鍵
    title: `${article.title}｜Dogtor 逗課`,
    description: article.description,
    keywords: [
      ...(article.tags || []),
      '會考',
      '學測',
      '108課綱',
      '歷屆試題',
      '錯題本',
      '讀書計畫',
      'Dogtor 逗課',
    ],
    alternates: {
      canonical: getArticleUrl(article.slug),
    },
    openGraph: {
      title: article.title,
      description: article.description,
      url: getArticleUrl(article.slug),
      type: 'article',
      publishedTime: article.publishDate,
      modifiedTime: article.updateDate || article.publishDate,
      authors: ['Dogtor 逗課'],
      section: article.category,
      tags: article.tags,
      locale: 'zh_TW',
      siteName: 'Dogtor 逗課',
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.description,
      images: [image],
    },
    ...(article.coverImage ? { robots: { 'max-image-preview': 'large' } } : {}),
  }
}

export default async function GuideArticlePage({ params }) {
  const { slug } = await params
  const article = getArticleBySlug(slug)
  if (!article) {
    redirectIfTypo(slug)
    notFound()
  }

  const related = getRelatedArticles(article.slug, 3)

  const fullText = [
    article.content?.intro || '',
    ...(article.content?.sections?.map((s) => s.body) || []),
  ]
    .join(' ')
    .replace(/```chart[\s\S]*?```/g, '')

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    datePublished: article.publishDate,
    dateModified: article.updateDate || article.publishDate,
    image: [getGuideImage(article, BASE_URL).url],
    inLanguage: 'zh-TW',
    articleSection: article.category,
    keywords: (article.tags || []).join(', '),
    wordCount: fullText.length,
    author: {
      '@type': 'Organization',
      name: 'Dogtor 逗課',
      url: BASE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Dogtor 逗課',
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/dogtor_logo.svg`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': getArticleUrl(article.slug),
    },
  }

  const itemListJsonLd = article.itemList?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: article.title,
        description: article.description,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        numberOfItems: article.itemList.length,
        itemListElement: article.itemList.map((app, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'SoftwareApplication',
            name: app.name,
            applicationCategory: app.applicationCategory || 'EducationalApplication',
            operatingSystem: app.operatingSystem || 'iOS, Android',
            description: app.description,
            ...(app.free
              ? { offers: { '@type': 'Offer', price: '0', priceCurrency: 'TWD' } }
              : {}),
          },
        })),
      }
    : null

  const faqJsonLd = article.faq?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: article.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      }
    : null

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: '首頁', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: '學習指南', item: `${BASE_URL}/guide` },
      { '@type': 'ListItem', position: 3, name: article.title, item: getArticleUrl(article.slug) },
    ],
  }

  // 中文約每分鐘 400 字；舊算法每節固定 2 分鐘，長文會被高估成 20 幾分鐘
  const readingTime = Math.max(3, Math.ceil(fullText.length / 400))

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />
      <main className={styles.main}>
        <article className={styles.article}>
          <div className="container">
            <nav className={styles.breadcrumb} aria-label="麵包屑">
              <Link href="/">首頁</Link>
              <span className={styles.breadcrumbSep}>/</span>
              <Link href="/guide">學習指南</Link>
              <span className={styles.breadcrumbSep}>/</span>
              <span className={styles.breadcrumbCurrent}>{article.title}</span>
            </nav>

            <header className={styles.articleHeader}>
              <span className={styles.articleCategory}>{article.category}</span>
              <h1 className={styles.articleTitle}><KeepWords>{article.title}</KeepWords></h1>
              <div className={styles.articleMeta}>
                {article.coverImage && <><span>Dogtor 逗課團隊</span><span>·</span></>}
                <time dateTime={article.publishDate}>
                  {new Date(article.publishDate).toLocaleDateString('zh-TW', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
                {article.updateDate && article.updateDate !== article.publishDate && (
                  <>
                    <span>·</span>
                    <span>
                      更新於{' '}
                      <time dateTime={article.updateDate}>
                        {new Date(article.updateDate).toLocaleDateString('zh-TW', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </time>
                    </span>
                  </>
                )}
                <span>·</span>
                <span>約 {readingTime} 分鐘閱讀</span>
              </div>
            </header>

            <GuideCover cover={article.coverImage} className={styles.articleCover} />

            <div className={styles.articleBody}>
              <div className={styles.articleIntro}>
                <MarkdownContent>{article.content.intro}</MarkdownContent>
              </div>

              {article.showTableOfContents && (
                <GuideTableOfContents
                  sections={article.content.sections}
                  faq={article.faq}
                  heading="文章目錄"
                  faqLabel="常見問題"
                  className={styles.tableOfContents}
                />
              )}

              {article.content.sections?.map((section, i) => (
                <section id={article.showTableOfContents ? guideSectionId(i) : undefined} key={i} className={styles.articleSection}>
                  <h2><KeepWords>{section.h2}</KeepWords></h2>
                  <MarkdownContent>{section.body}</MarkdownContent>
                </section>
              ))}

              <article className={styles.ctaBlock}>
                <ArticleCTA
                  painPoint={article.ctaPainPoint}
                  scene={article.ctaScene}
                />
              </article>

              {article.faq?.length > 0 && (
                <section id={article.showTableOfContents ? 'faq' : undefined} className={styles.faqSection}>
                  <h2>常見問題</h2>
                  <dl className={styles.faqList}>
                    {article.faq.map((item, i) => (
                      <div key={i} className={styles.faqItem}>
                        <dt>{item.question}</dt>
                        <dd>
                          <MarkdownContent>{item.answer}</MarkdownContent>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {related.length > 0 && (
                <section className={styles.relatedSection}>
                  <RelatedArticles articles={related} />
                </section>
              )}
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  )
}
