'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ArrowLeft, BookmarkCheck, BookmarkPlus, Check, CheckCircle2, Star, X, XCircle } from 'lucide-react'
import { useLocale } from '@/components/LocaleProvider'
import { getAppDemo, demoStars } from '@/data/appDemo'
import { trackCTAClick, trackEvent } from '@/lib/analytics'
import DemoPhone from './DemoPhone'
import styles from './AppDemo.module.css'

// 括號裡的算式不要從中間斷行
const keepMath = (text) => text.replace(/\([^()\u4e00-\u9fff]{1,9}\)/g, (m) => m.replace(/ /g, '\u00a0'))

/**
 * 可以實際操作的迷你版 App：選島 → 答三題 → 結算。
 * 純前端，題目在 data/appDemo.js。
 */
export default function AppDemo({ parentHref, downloadHref = '/download?from=home_demo' }) {
  const { ui, subjects } = getAppDemo(useLocale())
  const [subjectId, setSubjectId] = useState(null)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(null)
  const [confirmed, setConfirmed] = useState(false)
  const [results, setResults] = useState([])
  const [saved, setSaved] = useState([])
  const screenRef = useRef(null)
  const headingRef = useRef(null)
  const feedbackRef = useRef(null)
  const interacted = useRef(false)

  const subject = subjects.find((s) => s.id === subjectId)
  const total = subject?.questions.length ?? 0
  const done = subject && index >= total
  const question = done ? null : subject?.questions[index]
  const isRight = confirmed && picked === question?.answer
  const screen = !subject ? 'home' : done ? 'result' : 'quiz'

  // 換畫面時把手機內的捲軸拉回頂端，並把焦點帶到新標題，鍵盤與報讀器才跟得上。
  // preventScroll 避免整頁跟著跳；第一次載入不搶焦點。
  useEffect(() => {
    if (!interacted.current) return
    if (screenRef.current) screenRef.current.scrollTop = 0
    headingRef.current?.focus({ preventScroll: true })
  }, [screen, index])

  // 詳解出現在選項下方，直接捲到看得見的位置（只捲手機裡面，不動整頁）。
  useEffect(() => {
    if (!confirmed || !screenRef.current || !feedbackRef.current) return
    const box = screenRef.current
    const offset = feedbackRef.current.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom
    if (offset > 0) box.scrollBy({ top: offset + 12, behavior: 'smooth' })
  }, [confirmed])

  const start = (id) => {
    interacted.current = true
    setSubjectId(id)
    setIndex(0)
    setPicked(null)
    setConfirmed(false)
    setResults([])
    setSaved([])
    trackEvent('app_demo_start', { subject: id })
  }

  const goHome = () => {
    interacted.current = true
    setSubjectId(null)
  }

  const confirm = () => {
    setConfirmed(true)
    setResults((r) => [...r, picked === question.answer])
  }

  const next = () => {
    if (index + 1 === total) {
      trackEvent('app_demo_complete', { subject: subjectId, correct: results.filter(Boolean).length, total })
    }
    setIndex(index + 1)
    setPicked(null)
    setConfirmed(false)
  }

  return (
    <DemoPhone label={ui.regionLabel} screenClassName={styles.app}>
      {screen === 'home' && (
        <div className={styles.home}>
          <Image src="/demo/home-bg.webp" alt="" fill sizes="340px" className={styles.homeBg} />
          <div className={styles.statusRow}>
            <span className={styles.pill} aria-label={ui.streak}>
              <Image src="/demo/fire.webp" alt="" width={18} height={20} /> 5
            </span>
            <span className={styles.pill} aria-label={ui.hearts}>
              <Image src="/demo/heart.webp" alt="" width={18} height={18} /> 5
            </span>
          </div>
          <h3 ref={headingRef} tabIndex={-1} className={styles.homeTitle}>{ui.pickTitle}</h3>
          <div className={styles.islands}>
            {subjects.map((s) => (
              <button key={s.id} type="button" className={styles.island} onClick={() => start(s.id)}>
                <Image src={s.image} alt="" width={420} height={315} sizes="190px" className={styles.islandImg} />
                <span className={styles.islandName}>{s.name}</span>
              </button>
            ))}
          </div>
          <p className={styles.pickHint}>{ui.pickHint}</p>
        </div>
      )}

      {screen === 'quiz' && (
        <div className={styles.quiz}>
          <div className={styles.quizBar}>
            <button type="button" className={styles.iconButton} onClick={goHome} aria-label={ui.back}>
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <span className={styles.chapter}>{subject.chapter}</span>
          </div>
          <div className={styles.progressMeta}>
            <span>{ui.progress(index + 1, total)}</span>
            <span className={styles.pointTag}>{question.point}</span>
          </div>
          <div className={styles.progressTrack} aria-hidden="true">
            <span style={{ transform: `scaleX(${(index + 1) / total})` }} />
          </div>

          <div ref={screenRef} className={styles.quizScroll}>
            <h3 key={index} ref={headingRef} tabIndex={-1} className={styles.question}>{keepMath(question.question)}</h3>
            <div className={styles.options} role="group" aria-label={ui.choose}>
              {question.options.map((option, i) => {
                const right = confirmed && i === question.answer
                const wrong = confirmed && i === picked && !right
                return (
                  <button
                    key={`${index}-${i}`}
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
                    onClick={() => setPicked(i)}
                  >
                    <span>{option}</span>
                    {right && <CheckCircle2 size={20} aria-hidden="true" />}
                    {wrong && <XCircle size={20} aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
            <div ref={feedbackRef} aria-live="polite">
              {confirmed && (
                <div className={styles.feedback}>
                  <p className={isRight ? styles.feedbackRight : styles.feedbackWrong}>
                    {isRight ? <CheckCircle2 size={20} aria-hidden="true" /> : <XCircle size={20} aria-hidden="true" />}
                    {isRight ? ui.correct : ui.wrong}
                  </p>
                  {!isRight && (
                    <p className={styles.answerLine}>{ui.correctAnswer}<strong>{question.options[question.answer]}</strong></p>
                  )}
                  <p className={styles.explanation}><strong>{ui.explanation}</strong>{keepMath(question.explanation)}</p>
                </div>
              )}
            </div>
          </div>

          <div className={styles.actions}>
            {!confirmed ? (
              <button type="button" className={styles.primary} disabled={picked === null} onClick={confirm}>
                {picked === null ? ui.choose : ui.confirm}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className={styles.secondary}
                  disabled={saved.includes(index)}
                  onClick={() => setSaved([...saved, index])}
                >
                  {saved.includes(index) ? <BookmarkCheck size={16} aria-hidden="true" /> : <BookmarkPlus size={16} aria-hidden="true" />}
                  {saved.includes(index) ? ui.added : ui.addMistake}
                </button>
                <button type="button" className={styles.primary} onClick={next}>
                  {index + 1 < total ? ui.next : ui.finish}
                </button>
              </>
            )}
          </div>
          <Image src="/demo/quiz-nav.webp" alt="" width={760} height={229} sizes="340px" className={styles.quizNav} />
        </div>
      )}

      {screen === 'result' && (
        <Result
          ui={ui}
          subject={subject}
          results={results}
          savedCount={saved.length}
          headingRef={headingRef}
          onAgain={goHome}
          parentHref={parentHref}
          downloadHref={downloadHref}
        />
      )}
    </DemoPhone>
  )
}

function Result({ ui, subject, results, savedCount, headingRef, onAgain, parentHref, downloadHref }) {
  const total = results.length
  const right = results.filter(Boolean).length
  const stars = demoStars(right, total)
  const weak = subject.questions.find((_, i) => !results[i])
  // App 裡 70% 以上是開心的狗狗
  const happy = right / total >= 0.7

  return (
    <div className={styles.result}>
      <div className={styles.resultCard}>
        <Image
          src={happy ? '/demo/corgi-happy.webp' : '/demo/corgi-upset.webp'}
          alt=""
          width={happy ? 360 : 240}
          height={happy ? 360 : 339}
          sizes="130px"
          className={styles.resultDog}
        />
        <div className={styles.stars} role="img" aria-label={ui.resultLabel(stars)}>
          {[0, 1, 2].map((i) => (
            <Star
              key={i}
              size={i === 1 ? 36 : 28}
              className={i < stars ? styles.starOn : styles.starOff}
              style={{ animationDelay: `${250 + i * 160}ms` }}
              aria-hidden="true"
            />
          ))}
        </div>
        <h3 ref={headingRef} tabIndex={-1} className={styles.resultTitle}>{ui.score(right, total)}</h3>
        <p className={styles.resultMessage}>{weak ? ui.messageSome(weak.point) : ui.messageAll}</p>
        <p className={styles.pointsTitle}>{ui.points}</p>
        <ul className={styles.points}>
          {subject.questions.map((q, i) => (
            <li key={q.point}>
              <span>{q.point}</span>
              <span className={results[i] ? styles.pass : styles.fail}>
                {results[i] ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                {results[i] ? ui.pointPass : ui.pointFail}
              </span>
            </li>
          ))}
        </ul>
        {savedCount > 0 && <p className={styles.savedNote}>{ui.mistakes(savedCount)}</p>}
        <a href={downloadHref} className={styles.primary} onClick={() => trackCTAClick('download_app', 'app_demo_result')}>
          {ui.download}
        </a>
        <button type="button" className={styles.secondary} onClick={onAgain}>{ui.again}</button>
        {parentHref && (
          <a href={parentHref} className={styles.parentLink} onClick={() => trackCTAClick('parent_demo', 'app_demo_result')}>
            {ui.parentLink}
          </a>
        )}
      </div>
    </div>
  )
}
