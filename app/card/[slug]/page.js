import { notFound } from 'next/navigation'
import { getTeamCard } from '@/lib/teamCards'
import BusinessCard from '../BusinessCard'
import styles from '../card.module.css'

export async function generateMetadata({ params }) {
  const card = getTeamCard((await params).slug)
  if (!card) return {}
  const title = `${card.family}${card.given} ${card.nameEn}｜超棒軟體 ${card.title}`
  const description = '超棒軟體 SuperB Software 電子名片'
  return { title, description, openGraph: { title, description }, robots: { index: false, follow: false } }
}

export default async function CardPage({ params }) {
  const card = getTeamCard((await params).slug)
  if (!card) notFound()

  return (
    <main className={styles.page}>
      <BusinessCard card={card} />
      <a className={styles.save} href={`/card/${card.slug}/contact.vcf`}>儲存到手機聯絡人</a>
      <a className={styles.secondary} href="https://dogtor.superb-tutor.com">認識 Dogtor 逗課</a>
    </main>
  )
}
