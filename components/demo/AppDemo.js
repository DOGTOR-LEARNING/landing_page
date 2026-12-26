'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  ArrowLeft, CheckCircle2, Info, MessageCircle, Pencil, Play, Star, TriangleAlert, X, XCircle,
} from 'lucide-react'
import { trackCTAClick, trackEvent } from '@/lib/analytics'
import DemoPhone from './DemoPhone'
import styles from './AppDemo.module.css'

// 括號裡的算式不要從中間斷行
const keepMath = (text) => text.replace(/\([^()\u4e00-\u9fff]{1,9}\)/g, (m) => m.replace(/ /g, '\u00a0'))

const HEARTS = [0, 1, 2, 3, 4]
const FINDING_MS = 900

const fill = (text, s) => text.replace('{subject}', s.name).replace('{point}', s.point)

/**
 * 可以實際操作的迷你版 App：Dogtor 推薦（或直接跟它說想練什麼）→ 答一題 → 結算 → 再推薦下一個。
 * 版面對齊 App 的首頁、汪汪題與作答頁；首頁能點的是推薦卡、島嶼、寵物窩和汪汪題，其他是裝飾。
 */
export default function AppDemo({ ui, subjects, downloadHref, nestHref }) {
  const [subject, setSubject] = useState(null)
  const [picked, setPicked] = useState(null)
  const [confirmed, setConfirmed] = useState(false)
  const [open, setOpen] = useState(false)
  const [asked, setAsked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [done, setDone] = useState(false)
  const [planOpen, setPlanOpen] = useState(true)
  const [chatting, setChatting] = useState(false)
  const [request, setRequest] = useState(null) // 對 Dogtor 說的那句話，對應 subjects 的索引
  const [finding, setFinding] = useState(false)
  const [played, setPlayed] = useState([])
  const timer = useRef(null)
  const headingRef = useRef(null)
  const interacted = useRef(false)

  const isRight = confirmed && picked === subject?.answer
  const screen = subject ? (done ? 'result' : 'quiz') : chatting ? 'chat' : 'home'
  const next = subject && subjects.find((s) => !played.includes(s.id))

  useEffect(() => () => clearTimeout(timer.current), [])

  // 換畫面時把焦點帶到新標題，鍵盤與報讀器才跟得上。
  // preventScroll 避免整頁跟著跳；第一次載入不搶焦點。
  useEffect(() => {
    if (interacted.current) headingRef.current?.focus({ preventScroll: true })
  }, [screen])

  const start = (s, source) => {
    interacted.current = true
    setSubject(s)
    setPicked(null)
    setConfirmed(false)
    setOpen(false)
    setAsked(false)
    setSaved(false)
    setDone(false)
    trackEvent('app_demo_start', { subject: s.id, source })
  }

  const openChat = () => {
    interacted.current = true
    setChatting(true)
    trackEvent('app_demo_chat_open')
  }

  const goHome = () => {
    clearTimeout(timer.current)
    setSubject(null)
    setChatting(false)
    setRequest(null)
    setFinding(false)
  }

  const say = (i) => {
    clearTimeout(timer.current)
    setRequest(i)
    setFinding(true)
    timer.current = setTimeout(() => setFinding(false), FINDING_MS)
    trackEvent('app_demo_ask', { request: i + 1, subject: subjects[i].id })
  }

  const confirm = () => {
    setConfirmed(true)
    setOpen(true)
  }

  const finish = () => {
    setDone(true)
    setPlayed([...played, subject.id])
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
          <div className={styles.islands} inert={planOpen}>
            {subjects.map((s) => (
              <button key={s.id} type="button" className={styles.island} onClick={() => start(s, 'island')}>
                <Image src={s.image} alt="" width={420} height={315} sizes="170px" className={styles.islandImg} />
                <span className={styles.islandName}>{s.name}</span>
              </button>
            ))}
          </div>
          <div className={styles.nav} inert={planOpen}>
            {[['question', ui.mistakes], ['study', ui.stats]].map(([art, label]) => (
              <span key={art} aria-hidden="true">
                <Image src={`/demo/nav-${art}.webp`} alt="" width={260} height={368} sizes="110px" />
                {label}
              </span>
            ))}
            <button type="button" onClick={openChat}>
              <Image src="/demo/nav-chat.webp" alt="" width={260} height={368} sizes="110px" />
              {ui.ask}
            </button>
          </div>
          {planOpen && (
            <div className={styles.plan}>
              <Image src="/demo/corgi-happy.webp" alt="" width={360} height={360} sizes="90px" className={styles.planDog} />
              <button type="button" className={styles.planClose} onClick={() => setPlanOpen(false)} aria-label={ui.close}>
                <X size={18} aria-hidden="true" />
              </button>
              <p className={styles.planTitle}>{ui.planTitle}</p>
              <p className={styles.planIntro}>{ui.planIntro}</p>
              {subjects.slice(0, 2).map((s, i) => (
                <Pick key={s.id} subject={s} reason={ui.reasons[i]} onClick={() => start(s, 'plan')} />
              ))}
              <button type="button" className={styles.talk} onClick={openChat}>
                <MessageCircle size={16} aria-hidden="true" />{ui.talk}
              </button>
            </div>
          )}
        </div>
      )}

      {screen === 'chat' && (
        <div className={styles.chat}>
          <div className={styles.quizBar}>
            <button type="button" className={styles.iconButton} onClick={goHome} aria-label={ui.back}>
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <h3 ref={headingRef} tabIndex={-1} className={styles.chapter}>{ui.ask}</h3>
          </div>
          <div className={styles.thread} aria-live="polite">
            <p className={styles.hint}>
              <Image src="/demo/avatar.webp" alt="Dogtor" width={28} height={28} />
              <span>{ui.chatHello}</span>
            </p>
            {request !== null && (
              <p key={request} className={styles.mine}>{fill(ui.asks[request], subjects[request])}</p>
            )}
            {finding && (
              <p className={styles.finding}>
                <Image src="/demo/corgi-reading.webp" alt="" width={240} height={199} sizes="60px" />
                {ui.typing}…
              </p>
            )}
            {request !== null && !finding && (
              <>
                <p className={styles.hint}>
                  <Image src="/demo/avatar.webp" alt="Dogtor" width={28} height={28} />
                  <span>{fill(ui.replies[request], subjects[request])}</span>
                </p>
                <Pick subject={subjects[request]} onClick={() => start(subjects[request], 'chat')} />
              </>
            )}
          </div>
          <div className={styles.asks}>
            {ui.asks.map((text, i) => i !== request && (
              <button key={text} type="button" disabled={finding} onClick={() => say(i)}>{fill(text, subjects[i])}</button>
            ))}
          </div>
        </div>
      )}

      {screen === 'quiz' && (
        <div className={styles.quiz}>
          <div className={styles.quizBar}>
            <button type="button" className={styles.iconButton} onClick={goHome} aria-label={ui.back}>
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

          <div className={styles.quizBody}>
            <h3 ref={headingRef} tabIndex={-1} className={styles.question}>{keepMath(subject.question)}</h3>
            <div className={styles.options} role="group" aria-label={ui.choose}>
              {subject.options.map((option, i) => {
                const right = confirmed && i === subject.answer
                const wrong = confirmed && i === picked && !right
                return (
                  <button
                    key={option}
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
                  <p className={styles.hint}>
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
            {isRight && (
              <div className={styles.stars} aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <Star
                    key={i}
                    size={i === 1 ? 40 : 30}
                    className={styles.starOn}
                    style={{ animationDelay: `${250 + i * 160}ms` }}
                  />
                ))}
              </div>
            )}
            <h3 ref={headingRef} tabIndex={-1} className={styles.resultTitle}>{isRight ? ui.correct : ui.wrong}</h3>
            {next && (
              <div className={styles.next}>
                <p>{fill(isRight ? ui.nextPass : ui.nextFail, subject)}</p>
                <Pick subject={next} reason={ui.reasons[subjects.indexOf(next)]} onClick={() => start(next, 'next')} />
              </div>
            )}
            <a href={nestHref} className={styles.food} onClick={() => trackCTAClick('pet_nest', 'app_demo_result')}>
              <Image src="/demo/kibble.webp" alt="" width={34} height={34} />
              <b>{ui.food}</b>
              <span>{ui.feed} ↓</span>
            </a>
            <a href={downloadHref} className={styles.confirm} onClick={() => trackCTAClick('download_app', 'app_demo_result')}>
              {ui.download}
            </a>
            {!next && (
              <button type="button" className={styles.again} onClick={() => { setPlayed([]); setPlanOpen(true); goHome() }}>{ui.again}</button>
            )}
          </div>
        </div>
      )}
    </DemoPhone>
  )
}

/** Dogtor 挑的一個觀念：樣子對齊 App 的推薦卡（觀念＋分數、為什麼挑它、科目、播放鍵）。 */
function Pick({ subject, reason, onClick }) {
  return (
    <button type="button" className={styles.pick} onClick={onClick}>
      <Image src={subject.image} alt="" width={420} height={315} sizes="60px" />
      <span className={styles.pickText}>
        <b>{subject.point}<i>{subject.score.toFixed(1)}</i></b>
        {reason && <span>{reason}</span>}
        <small>{subject.name}</small>
      </span>
      <span className={styles.play}><Play size={16} fill="currentColor" aria-hidden="true" /></span>
    </button>
  )
}
