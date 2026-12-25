'use client'

import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import remarkCjkFriendly from 'remark-cjk-friendly'
import ArticleChart from './ArticleChart'
import styles from './MarkdownContent.module.css'

function MarkdownLink({ node, href, children, ...props }) {
  // public/downloads 裡的檔案要直接下載，不能走 Next 的頁面切換。
  if (href?.startsWith('/downloads/')) {
    return <a href={href} download {...props}>{children}</a>
  }
  const isInternal = href && (href.startsWith('/') || href.startsWith('#'))
  if (isInternal) {
    return <Link href={href} {...props}>{children}</Link>
  }
  return <a href={href} target="_blank" rel="noopener noreferrer" {...props}>{children}</a>
}

// ```chart 區塊畫成圖表（格式見 ArticleChart.js），其他程式碼區塊照常顯示。
function MarkdownPre({ node, children, ...props }) {
  const code = node?.children?.[0]
  if (code?.properties?.className?.includes('language-chart')) {
    return <ArticleChart source={code.children?.[0]?.value || ''} />
  }
  return <pre {...props}>{children}</pre>
}

export default function MarkdownContent({ children, className }) {
  if (!children) return null

  const wrapperClass = className
    ? `${styles.markdown} ${className}`
    : styles.markdown

  return (
    <div className={wrapperClass}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkCjkFriendly, remarkBreaks]}
        components={{
          a: MarkdownLink,
          pre: MarkdownPre,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
