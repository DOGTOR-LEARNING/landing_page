// 頁面本身是 client component，不能輸出 metadata；沒有這個 layout 會沿用首頁的標題和描述。
const TITLE = 'Parent Pro 家長方案｜每天用 LINE 看孩子的學習報告 - Dogtor 逗課'
const DESCRIPTION =
  '孩子今天練了什麼、哪個觀念卡住了？Dogtor 逗課 Parent Pro 每天把學習狀況與錯題分析送到家長的 LINE，不用另外下載 App。先看範例報告，可免費試用 3 天，試用期間取消不收費。'

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/parent-pro',
    images: ['/dogtor_cover.png'],
    type: 'website',
    locale: 'zh_TW',
    siteName: 'Dogtor 逗課',
  },
}

export default function ParentProLayout({ children }) {
  return children
}
