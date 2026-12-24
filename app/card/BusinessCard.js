import { CARD_ADDRESS } from '@/lib/teamCards'
import styles from './card.module.css'

export default function BusinessCard({ card }) {
  return (
    <article className={styles.card}>
      <img className={styles.logo} src="/superb-lockup.svg" alt="超棒軟體 SuperB Software" />
      <p className={styles.tagline}>Dogtor 學習軟體<i>·</i>教育科技<i>·</i>補教工具</p>
      <h1 className={styles.name}>{card.nameEn}</h1>
      <p className={styles.role}><span>{card.family}{card.given}</span>{card.title}</p>
      <dl className={styles.details}>
        <dt>EMAIL</dt>
        <dd><a href={`mailto:${card.email}`}>{card.email}</a></dd>
        <dt>ADDRESS</dt>
        <dd>{CARD_ADDRESS.map((part) => <span key={part} className={styles.addressPart}>{part}</span>)}</dd>
      </dl>
      <img className={styles.dog} src="/card/dogtor.webp" alt="" />
    </article>
  )
}
