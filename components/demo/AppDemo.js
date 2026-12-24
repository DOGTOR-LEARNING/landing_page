'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  ArrowLeft, Check, CheckCircle2, Info, MessageCircle, Pencil, Star, TriangleAlert, X, XCircle,
} from 'lucide-react'
import { trackCTAClick, trackEvent } from '@/lib/analytics'
import DemoPhone from './DemoPhone'
import styles from './AppDemo.module.css'

// 括號裡的算式不要從中間斷行
const keepMath = (text) => text.replace(/\([^()\u4e00-\u9fff]{1,9}\)/g, (m) => m.replace(/ /g, '\u00a0'))

const HEARTS = [0, 1, 2, 3, 4]

/**
 * 可以實際操作的迷你版 App：選島 → 答一題 → 結算。
 * 版面對齊 App 的首頁與作答頁；首頁上只有島嶼和寵物窩能點，其他是裝飾。
 */
export default function AppDemo({ ui, subjects, downloadHref, nestHref }) {
  const [subject, setSubject] = useState(null)
  const [picked, setPicked] = useState(null)
  const [confirmed, setConfirmed] = useState(false)
  const [open, setOpen] = useState(false)
  const [asked, setAsked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [done, setDone] = useState(false)
  const headingRef = useRef(null)
  const hintRef = useRef(null)
  const answerRef = useRef(null)
  const interacted = useRef(false)

  const isRight = confirmed && picked === subject?.answer
  const screen = !subject ? 'home' : done ? 'result' : 'quiz'

  // 換畫面時把焦點帶到新標題，鍵盤與報讀器才跟得上。
  // preventScroll 避免整頁跟著跳；第一次載入不搶焦點。
  useEffect(() => {
    if (interacted.current) headingRef.current?.focus({ preventScroll: true })
  }, [screen])

  // 詳解展開後會蓋掉下面的選項，把正確答案捲到看得見的位置（只捲手機裡面）
  useEffect(() => {
    const box = answerRef.current?.closest('[data-scroll]')
    if (!confirmed || !box) return
    const hidden = answerRef.current.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom
    if (hidden > 0) box.scrollBy({ top: hidden + 8, behavior: 'smooth' })
  }, [confirmed, asked])

  // 只捲詳解面板，不動整頁
  useEffect(() => {
    const panel = hintRef.current?.parentElement
    if (asked && panel) panel.scrollTo({ top: panel.scrollHeight, behavior: 'smooth' })
  }, [asked])

  const start = (s) => {
    interacted.current = true
    setSubject(s)
    setPicked(null)
    setConfirmed(false)
    setOpen(false)
    setAsked(false)
    setSaved(false)
    setDone(false)
    trackEvent('app_demo_start', { subject: s.id })
  }

  const confirm = () => {
    setConfirmed(true)
    setOpen(true)
  }

  const finish = () => {
    setDone(true)
    trackEvent('app_demo_complete', { subject: subject.id, correct: isRight ? 1 : 0, total: 1 })
  }

  return (
    <DemoPhone label={ui.regionLabel} dark={screen === 'result'}>
      {screen === 'home' && (
        <div className={styles.home}>
          <Image src="/demo/home-bg.webp" alt="" fill sizes="340px" className={styles.homeBg} />
          <span className={styles.streak} aria-hidden="true">
            <Image src="/demo/fire.webp" alt="" width={15} height={17} />
            <b>5</b>
          </span>
          <span className={styles.arena} aria-hidden="true">
            <Image src="/demo/arena.webp" alt="" width={320} height={320} sizes="130px" />
            <b>{ui.arena}</b>
          </span>
          <div className={styles.rail}>
            <span className={styles.hearts} aria-hidden="true">
              {HEARTS.map((i) => <Image key={i} src="/demo/heart.webp" alt="" width={16} height={16} />)}
            </span>
            <span className={styles.railItem} aria-hidden="true">
              <Image src="/demo/avatar.webp" alt="" width={34} height={34} /><b>{ui.profile}</b>
            </span>
            <span className={styles.railItem} aria-hidden="true">
              <Image src="/demo/icon-friends.webp" alt="" width={34} height={34} /><b>{ui.friends}</b>
            </span>
            <a href={nestHref} className={styles.railItem} onClick={() => trackCTAClick('pet_nest', 'app_demo_home')}>
              <Image src="/demo/icon-nest.webp" alt="" width={34} height={34} /><b>{ui.nest}</b>
            </a>
          </div>
          <h3 ref={headingRef} tabIndex={-1} className="visually-hidden">{ui.title}</h3>
          <div className={styles.islands}>
            {subjects.map((s) => (
              <button key={s.id} type="button" className={styles.island} onClick={() => start(s)}>
                <Image src={s.image} alt="" width={420} height={315} sizes="170px" className={styles.islandImg} />
                <span className={styles.islandName}>{s.name}</span>
              </button>
            ))}
          </div>
          <div className={styles.nav} aria-hidden="true">
            {[['question', ui.mistakes], ['study', ui.stats], ['chat', ui.ask]].map(([art, label]) => (
              <span key={art}>
                <Image src={`/demo/nav-${art}.webp`} alt="" width={260} height={368} sizes="110px" />
                {label}
              </span>
            ))}
          </div>
        </div>
      )}

      {screen === 'quiz' && (
        <div className={styles.quiz}>
          <div className={styles.quizBar}>
            <button type="button" className={styles.iconButton} onClick={() => setSubject(null)} aria-label={ui.back}>
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <span className={styles.chapter}>{subject.chapter}</span>
            <span className={styles.barIcons} aria-hidden="true">
              <Pencil size={17} /><Info size={17} /><TriangleAlert size={17} />
            </span>
          </div>
          <div className={styles.progressMeta}>
            <span>{ui.progress}</span>
            <span className={styles.pointTag}>{subject.point}</span>
          </div>
          <div className={styles.progressTrack} aria-hidden="true" />

          <div className={styles.quizScroll} data-scroll>
            <h3 ref={headingRef} tabIndex={-1} className={styles.question}>{keepMath(subject.question)}</h3>
            <div className={styles.options} role="group" aria-label={ui.choose}>
              {subject.options.map((option, i) => {
                const right = confirmed && i === subject.answer
                const wrong = confirmed && i === picked && !right
                return (
                  <button
                    key={option}
                    ref={i === subject.answer ? answerRef : undefined}
                    type="button"
                    className={[
                      styles.option,
                      picked === i ? styles.optionPicked : '',
                      right ? styles.optionRight : '',
                      wrong ? styles.optionWrong : '',
                    ].join(' ')}
                    style={{ animationDelay: `${i * 70}ms` }}
                    aria-pressed={picked === i}
                    disabled={confirmed}
                    onClick={() => setPicked(picked === i ? null : i)}
                  >
                    <span>{option}</span>
                    {right && <CheckCircle2 size={20} aria-hidden="true" />}
                    {wrong && <XCircle size={20} aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* App 的詳解從按鈕上方展開，不是接在選項下面 */}
          <div aria-live="polite">
            {confirmed && open && (
              <div className={`${styles.sheet} ${isRight ? styles.sheetRight : styles.sheetWrong}`}>
                <p className={styles.verdict}>
                  {isRight ? <CheckCircle2 size={20} aria-hidden="true" /> : <XCircle size={20} aria-hidden="true" />}
                  {isRight ? ui.correct : ui.wrong}
                </p>
                <p><strong>{ui.explanation}</strong>{keepMath(subject.explanation)}</p>
                {asked ? (
                  <p ref={hintRef} className={styles.hint}>
                    <Image src="/demo/avatar.webp" alt="Dogtor" width={28} height={28} />
                    <span>{keepMath(subject.hint)}</span>
                  </p>
                ) : (
                  <button type="button" className={styles.ask} onClick={() => setAsked(true)}>
                    <MessageCircle size={16} aria-hidden="true" />{ui.askDogtor}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={styles.actions}>
            {!confirmed ? (
              <button type="button" className={styles.confirm} disabled={picked === null} onClick={confirm}>
                {picked === null ? ui.choose : ui.confirm}
              </button>
            ) : (
              <>
                <button type="button" aria-expanded={open} className={open ? styles.grey : styles.orange} onClick={() => setOpen(!open)}>
                  {open ? ui.hideExplanation : ui.showExplanation}
                </button>
                <button type="button" className={saved ? styles.grey : styles.orange} disabled={saved} onClick={() => setSaved(true)}>
                  {saved ? ui.added : ui.addMistake}
                </button>
                <button type="button" className={styles.orange} onClick={finish}>{ui.finish}</button>
              </>
            )}
          </div>
          <Image src="/demo/quiz-nav.webp" alt="" width={760} height={229} sizes="340px" className={styles.quizNav} />
        </div>
      )}

      {screen === 'result' && (
        <div className={styles.result}>
          <div className={styles.resultCard}>
            <Image
              src={isRight ? '/demo/corgi-happy.webp' : '/demo/corgi-upset.webp'}
              alt=""
              width={isRight ? 360 : 240}
              height={isRight ? 360 : 339}
              sizes="150px"
              className={styles.resultDog}
            />
            <div className={styles.stars} aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <Star
                  key={i}
                  size={i === 1 ? 40 : 30}
                  className={isRight ? styles.starOn : styles.starOff}
                  style={{ animationDelay: `${250 + i * 160}ms` }}
                />
              ))}
            </div>
            <h3 ref={headingRef} tabIndex={-1} className={styles.resultTitle}>{isRight ? ui.correct : ui.wrong}</h3>
            <p className={styles.resultRow}>
              <span>{subject.point}</span>
              <b className={isRight ? styles.pass : styles.fail}>
                {isRight ? <Check size={15} aria-hidden="true" /> : <X size={15} aria-hidden="true" />}
                {isRight ? ui.pointPass : ui.pointFail}
              </b>
            </p>
            <a href={nestHref} className={styles.food} onClick={() => trackCTAClick('pet_nest', 'app_demo_result')}>
              <Image src="/demo/kibble.webp" alt="" width={34} height={34} />
              <b>{ui.food}</b>
              <span>{ui.feed} ↓</span>
            </a>
            <a href={downloadHref} className={styles.confirm} onClick={() => trackCTAClick('download_app', 'app_demo_result')}>
              {ui.download}
            </a>
            <button type="button" className={styles.again} onClick={() => setSubject(null)}>{ui.again}</button>
          </div>
        </div>
      )}
    </DemoPhone>
  )
}
