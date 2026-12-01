import Header from '@/components/Header'
import Footer from '@/components/Footer'
import styles from './page.module.css'

// 廣告合作夥伴操作說明書。公開、可被搜尋引擎與 AI 收錄（列在 sitemap），
// 但刻意不在網站導覽或頁尾放入口，只透過連結提供給合作廣告主。
// 內容以 app/admin/house-ads 的實際行為為準，後台沒寫到的規則參考廣告刊播合約範本。
// 不放任何個別合作夥伴的價格、帳戶或投放明細（合約保密條款）。

const UPDATED = '2026-12-01'
const LOGIN_URL = 'https://dogtor.superb-tutor.com/admin/login'
const CONTACT_EMAIL = 'dogtor@superb-tutor.com'

export const metadata = {
  title: '廣告合作夥伴操作說明書 - 廣告管理後台使用教學 | Dogtor 逗課',
  description:
    'Dogtor 逗課廣告合作夥伴的完整操作說明：如何登入廣告管理後台、上傳獎勵影片與關卡列表 banner、設定投放年級與會考分區、送出審核、暫停投放，以及查看播放、曝光與點擊成效。',
  alternates: { canonical: '/ad-partner-guide' },
  openGraph: {
    title: 'Dogtor 逗課 廣告合作夥伴操作說明書',
    description: '從登入、上傳素材、審核到查看成效，一頁看懂 Dogtor 廣告管理後台。',
    images: ['/ad-partner-guide/my-ads.webp'],
  },
}

const TOC = [
  ['quick-start', '快速開始'],
  ['placements', '廣告版位'],
  ['specs', '素材規格'],
  ['login', '登入後台'],
  ['dashboard', '我的廣告'],
  ['create', '新增廣告申請'],
  ['targeting', '投放對象'],
  ['review', '審核流程'],
  ['status', '廣告狀態'],
  ['manage', '修改與暫停'],
  ['stats', '成效數據'],
  ['traffic', '流量占比與上限'],
  ['account', '帳號設定'],
  ['faq', '常見問題'],
  ['contact', '聯絡我們'],
]

const QUICK_STEPS = [
  ['登入並更改密碼', '用 Dogtor 開給你的帳號登入，第一次登入先到「帳號設定」換掉初始密碼。'],
  ['新增廣告申請', '選版位、上傳影片或 banner、填點擊連結。'],
  ['設定投放對象', '選年級、會考分區或縣市，以及開始／結束時間。'],
  ['送出審核', 'Dogtor 原則上在 24 小時內審核，通過即依排程上線。'],
  ['查看成效', '播放、完整觀看、曝光、點擊數據近即時更新。'],
]

const STATUSES = [
  ['pending', '待審核', '已送出，等待 Dogtor 審核。這段時間不會投放。'],
  ['rejected', '已退回', '素材或設定需要調整，卡片上會寫退回原因。修改後重新送出即可。'],
  ['scheduled', '已排程', '已核准，但還沒到你設定的開始時間，時間一到自動上線。'],
  ['ok', '投放中', '已核准且在投放期間內，符合條件的學生會看到。'],
  ['muted', '已停用', '你自己按了「停用」，不會出現。按「啟用」即可恢復。'],
  ['muted', '已結束', '已經超過你設定的結束時間。'],
  ['danger', '強制暫停', 'Dogtor 因內容、法規或應用程式商店規範暫停了這則廣告，卡片上會寫原因。'],
]

const FAQS = [
  {
    q: '為什麼我自己打開 App 看不到我的廣告？',
    a: '廣告只顯示給 Dogtor 台灣版的非付費會員，而且依流量占比隨機出現，不是每次都會輪到。另外請確認：廣告狀態是「投放中」、你的帳號年級與所在地區符合投放對象、目前時間在投放期間內，以及當月是否已達每月上限。banner 在 App 內約每 10 分鐘更新一次。',
  },
  {
    q: '可以直接貼 YouTube 連結當獎勵影片嗎？',
    a: '不行。YouTube 頁面不是影片檔，播放器也會讓學生跳過。請用「選擇影片檔」上傳 mp4、mov 或 webm，或貼上 https 開頭、可直接下載的 mp4 網址。',
  },
  {
    q: '影片超過 60 秒怎麼辦？',
    a: '上傳時後台會讓你拖動選取要保留的 60 秒，系統會自動截取並壓縮。建議長度是 15～30 秒。',
  },
  {
    q: '修改已核准的廣告會中斷投放嗎？',
    a: '會。送出修改後這則廣告會重新審核，審核期間暫停投放。若不想中斷，可以另外新增一則廣告申請，等新的核准上線後，再把舊的停用。',
  },
  {
    q: '流量比例可以自己設定嗎？',
    a: '不行。流量占比與每月上限依合作合約約定，由 Dogtor 審核人員在核准時設定。如需調整請與 Dogtor 聯絡。',
  },
  {
    q: '可以拿到看過廣告的學生名單或個人資料嗎？',
    a: '不行。後台只提供彙總統計數據，不提供任何使用者個人資料。若你透過點擊連結的網頁自行蒐集資料，須自行遵守《個人資料保護法》，使用者為未成年人時須取得法定代理人同意。',
  },
  {
    q: '可以投放 International（國際版）嗎？',
    a: '後台有「International」市場切換，國際版沒有會考分區與縣市，只能用年級篩選。是否能投放國際版依你的合作約定，請先與 Dogtor 確認。',
  },
  {
    q: '忘記密碼怎麼辦？',
    a: `請聯絡 Dogtor（${CONTACT_EMAIL}）協助重設。登入後也可以在「帳號設定」自行更新密碼。`,
  },
]

function Shot({ src, alt, caption }) {
  return (
    <figure className={styles.shot}>
      <img src={src} alt={alt} width={2000} height={1360} loading="lazy" decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function Section({ id, num, title, children }) {
  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.sectionTitle}>
        {num && <span className={styles.sectionNum}>{num}</span>}
        {title}
      </h2>
      {children}
    </section>
  )
}

function Tip({ kind = 'tip', title, children }) {
  return (
    <div className={`${styles.callout} ${kind === 'warn' ? styles.calloutWarn : ''}`}>
      <strong>{title || (kind === 'warn' ? '注意' : '小提醒')}</strong>
      <div>{children}</div>
    </div>
  )
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'TechArticle',
      headline: 'Dogtor 逗課 廣告合作夥伴操作說明書',
      description: metadata.description,
      inLanguage: 'zh-TW',
      dateModified: UPDATED,
      url: 'https://dogtor.superb-tutor.com/ad-partner-guide',
      publisher: { '@type': 'Organization', name: '超棒軟體科技有限公司', url: 'https://dogtor.superb-tutor.com' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQS.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ],
}

export default function AdPartnerGuide() {
  return (
    <>
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className={styles.main}>
        <div className={styles.glow} aria-hidden="true" />
        <div className="container">
          <header className={styles.hero}>
            <span className={styles.badge}>AD PARTNERS · 操作說明書</span>
            <h1 className={styles.heroTitle}>
              Dogtor 逗課
              <br />
              <span className="gradient-text">廣告合作夥伴操作說明書</span>
            </h1>
            <p className={styles.heroSubtitle}>
              從登入、上傳素材、設定投放對象、送出審核，到查看成效，這份說明帶你一步步用好 Dogtor 廣告管理後台。
            </p>
            <div className={styles.heroCtas}>
              <a href={LOGIN_URL} className={styles.primaryButton} target="_blank" rel="noopener">前往廣告管理後台</a>
              <a href="#quick-start" className={styles.secondaryButton}>從快速開始看起</a>
            </div>
            <p className={styles.updated}>最後更新：{UPDATED}</p>
          </header>

          <div className={styles.layout}>
            <nav className={styles.toc} aria-label="目錄">
              <p className={styles.tocTitle}>目錄</p>
              <ol>
                {TOC.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
              </ol>
            </nav>

            <article className={styles.article}>
              <Section id="quick-start" title="快速開始">
                <p>第一次使用？照著這五步就能讓廣告上線：</p>
                <ol className={styles.steps}>
                  {QUICK_STEPS.map(([title, text], i) => (
                    <li key={title}>
                      <span className={styles.stepNum}>{i + 1}</span>
                      <div><strong>{title}</strong><p>{text}</p></div>
                    </li>
                  ))}
                </ol>
              </Section>

              <Section id="placements" num="01" title="廣告版位">
                <p>Dogtor 逗課是國高中生的 AI 學習 App，廣告只顯示給<strong>台灣版的非付費會員</strong>。目前有兩種版位：</p>
                <div className={styles.cards}>
                  <div className={styles.card}>
                    <h3>獎勵影片</h3>
                    <p>學生作答時體力用完，主動點「看廣告」換體力時，<strong>全螢幕播放的直式影片</strong>。</p>
                    <ul>
                      <li>前 30 秒不能跳過，看滿 30 秒拿到體力並可關閉，也可以繼續看完。</li>
                      <li>影片短於 30 秒時，學生要看完整支才拿到體力。</li>
                      <li>可設定點擊連結：影片下方會出現「了解更多」按鈕，點了用瀏覽器打開，影片暫停、回來後繼續播。</li>
                    </ul>
                  </div>
                  <div className={styles.card}>
                    <h3>關卡列表 banner</h3>
                    <p>以卡片形式穿插在 App <strong>章節列表</strong>之間的 4:1 橫幅圖片。</p>
                    <ul>
                      <li>學生點擊後用瀏覽器打開你指定的網頁。</li>
                      <li>點擊連結留空時 banner 不能點。</li>
                      <li>App 約每 10 分鐘更新一次 banner 內容。</li>
                    </ul>
                  </div>
                </div>
              </Section>

              <Section id="specs" num="02" title="素材規格">
                <h3 className={styles.subTitle}>獎勵影片</h3>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead><tr><th>項目</th><th>建議規格</th><th>後台實際接受</th></tr></thead>
                    <tbody>
                      <tr><td>格式</td><td>MP4（H.264 影像、AAC 音訊）</td><td>mp4、mov、webm</td></tr>
                      <tr><td>尺寸</td><td>1080 × 1920 px（9:16 直式）</td><td>上傳後自動壓縮成長邊 1280 px</td></tr>
                      <tr><td>時長</td><td>15～30 秒</td><td>最長 60 秒；超過時可選取要保留的 60 秒</td></tr>
                      <tr><td>檔案大小</td><td>20 MB 以內</td><td>上傳上限 200 MB，壓縮後約每分鐘 11 MB</td></tr>
                      <tr><td>安全區</td><td colSpan={2}>畫面頂部 150 px 內不要放重要資訊（會被關閉按鈕與倒數遮住）</td></tr>
                    </tbody>
                  </table>
                </div>
                <h3 className={styles.subTitle}>關卡列表 banner</h3>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead><tr><th>項目</th><th>規格</th></tr></thead>
                    <tbody>
                      <tr><td>格式</td><td>JPG、PNG、WebP（上傳時裁切並轉為 JPG）</td></tr>
                      <tr><td>尺寸</td><td>1200 × 300 px（4:1）；裁切後寬度至少 600 px</td></tr>
                      <tr><td>檔案大小</td><td>建議 500 KB 以內</td></tr>
                      <tr><td>安全區</td><td>四角各留 20 px，不放重要內容（App 內是圓角卡片）</td></tr>
                      <tr><td>點擊連結</td><td>必須是 https:// 開頭的網址</td></tr>
                    </tbody>
                  </table>
                </div>
                <Tip>後台上傳的 banner 會轉成靜態圖。若需要動態 GIF，請先聯絡 Dogtor 協助。</Tip>
              </Section>

              <Section id="login" num="03" title="登入後台">
                <ol className={styles.list}>
                  <li>打開 <a href={LOGIN_URL} target="_blank" rel="noopener">dogtor.superb-tutor.com/admin/login</a>。</li>
                  <li>輸入 Dogtor 開給你的 Email 與密碼，按「登入工作台」。</li>
                  <li>登入後會直接進入「我的廣告」。</li>
                </ol>
                <Shot src="/ad-partner-guide/login.webp" alt="Dogtor 團隊工作台登入頁，右側有 Email、密碼欄位與登入工作台按鈕" caption="登入頁：輸入 Email 與密碼" />
                <Tip kind="warn" title="第一次登入，請先更改密碼">Dogtor 開給你的是初始密碼。第一次登入後，建議立刻到左側選單「帳號設定」→「更新登入密碼」換成只有你知道的密碼（至少 8 個字元），詳見<a href="#account">帳號設定</a>。</Tip>
                <Tip>帳號由 Dogtor 建立並開通。還沒有帳號或忘記密碼，請寫信到 <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>。</Tip>
              </Section>

              <Section id="dashboard" num="04" title="我的廣告">
                <p>「我的廣告」只會列出你自己的廣告，每張卡片顯示素材預覽、狀態、流量、投放對象、期間與成效。</p>
                <Shot src="/ad-partner-guide/my-ads.webp" alt="我的廣告頁面，上方有台灣與 International 切換、重新整理與新增廣告申請按鈕，下方有全部、獎勵影片、關卡列表 banner 分頁" caption="我的廣告：市場切換、版位分頁與新增按鈕" />
                <ul className={styles.list}>
                  <li><strong>台灣／International</strong>：切換市場，兩個市場的廣告分開管理。</li>
                  <li><strong>全部／獎勵影片／關卡列表 banner</strong>：依版位篩選。</li>
                  <li><strong>重新整理</strong>：重新載入最新狀態與成效數據。</li>
                  <li><strong>新增廣告申請</strong>：建立新廣告。</li>
                </ul>
              </Section>

              <Section id="create" num="05" title="新增廣告申請">
                <p>按右上角「新增廣告申請」，依序填寫：</p>
                <Shot src="/ad-partner-guide/new-ad-1.webp" alt="新增廣告申請視窗上半部，包含名稱、版位、影片上傳、點擊連結與年級選項" caption="新增廣告申請（上半部）" />
                <dl className={styles.fields}>
                  <div><dt>名稱</dt><dd>方便你自己辨識，例如「高雄國三衝刺班影片」。只有後台看得到，學生看不到。</dd></div>
                  <div><dt>版位</dt><dd>獎勵影片或關卡列表 banner。<strong>建立後不能改</strong>，要換版位請另外新增一則。</dd></div>
                  <div>
                    <dt>影片（獎勵影片）</dt>
                    <dd>
                      按「選擇影片檔」挑選檔案後按「上傳」。超過 60 秒時，拖動選取要保留的 60 秒再上傳。上傳後系統會截取、壓縮，約需 30 秒到 2 分鐘，<strong>請不要關閉視窗</strong>。
                      已經有放在網路上的 mp4，也可以點「改貼網址」並填入秒數。
                    </dd>
                  </div>
                  <div><dt>Banner 圖片（banner）</dt><dd>選圖後拖動框框選擇要顯示的 4:1 範圍，按「裁切並上傳」。</dd></div>
                  <div><dt>點擊連結</dt><dd>https:// 開頭的網址。獎勵影片會顯示「了解更多」按鈕；banner 點擊後開啟。留空就沒有連結。</dd></div>
                </dl>
                <Shot src="/ad-partner-guide/new-ad-2.webp" alt="新增廣告申請視窗下半部，包含會考分區、縣市、開始與結束時間，以及送出審核按鈕" caption="新增廣告申請（下半部）：投放地區、期間與送出" />
                <dl className={styles.fields}>
                  <div><dt>年級、會考分區、縣市</dt><dd>設定誰會看到，詳見下一節「投放對象」。</dd></div>
                  <div><dt>開始時間（台灣時間）</dt><dd>留空＝核准後立刻開始。</dd></div>
                  <div><dt>結束時間（台灣時間）</dt><dd>留空＝不會自動結束。結束時間必須晚於開始時間。</dd></div>
                </dl>
                <p>確認無誤後按「<strong>送出審核</strong>」。流量占比不用填，由 Dogtor 審核人員依合作約定設定。</p>
              </Section>

              <Section id="targeting" num="06" title="投放對象">
                <h3 className={styles.subTitle}>年級</h3>
                <p>可單選或用「＋國小」「＋國中」「＋高中」一次加入整個學段，也可選大學、碩士、老師、家長等身分。</p>
                <ul className={styles.list}>
                  <li><strong>都不選＝所有使用者</strong>。</li>
                  <li>選了年級之後，<strong>沒有填年級的使用者不會看到</strong>，觸及範圍會變小。</li>
                </ul>
                <h3 className={styles.subTitle}>會考分區與縣市（僅台灣市場）</h3>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead><tr><th>選項</th><th>怎麼判定使用者在哪裡</th></tr></thead>
                    <tbody>
                      <tr><td>會考分區（免試就學區）</td><td>以使用者在 App 裡自己選填的分區為準；沒填的，用連線 IP 推估的縣市換算成所屬分區。</td></tr>
                      <tr><td>縣市（IP 推測）</td><td>只依連線 IP 推估的縣市。行動網路常被判定在台北，準確度較低。</td></tr>
                    </tbody>
                  </table>
                </div>
                <ul className={styles.list}>
                  <li>同時選分區與縣市時是「<strong>或</strong>」：符合任一個就會投放。</li>
                  <li>兩者都不選＝全台投放。</li>
                  <li>指定地區時，無法判定所在地的使用者不會看到。</li>
                </ul>
                <Tip>使用者自填的資料可能沒有即時更新，IP 推估也可能因電信網路架構與實際位置不同。如果你的目標是特定地區，<strong>建議以會考分區為主</strong>，縣市作為補充。</Tip>
              </Section>

              <Section id="review" num="07" title="審核流程">
                <p>所有新增或修改的廣告，都要經 Dogtor 審核通過才會上線。Dogtor 原則上在你送出後 <strong>24 小時內</strong>完成審核。</p>
                <p>Dogtor 的主要使用者是國、高中學生，有下列情形時會要求修改或退回：</p>
                <ul className={styles.list}>
                  <li>違反中華民國法令，例如《兒童及少年福利與權益保障法》、《公平交易法》、《消費者保護法》、《個人資料保護法》。</li>
                  <li>涉及色情、暴力、賭博、菸酒、毒品或其他不適合未成年人的內容。</li>
                  <li>內容虛偽不實或引人錯誤。</li>
                  <li>侵害他人的智慧財產權、肖像權或其他權利。</li>
                  <li>不符合素材規格，或可能違反 Apple、Google 應用程式商店規範。</li>
                </ul>
                <p>被退回時，卡片上會顯示退回原因；按「編輯」修改後再次送出即可，編輯視窗頂端也會提示上次的退回原因。</p>
              </Section>

              <Section id="status" num="08" title="廣告狀態">
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead><tr><th>狀態</th><th>意思</th></tr></thead>
                    <tbody>
                      {STATUSES.map(([tone, label, text]) => (
                        <tr key={label}><td><span className={`${styles.pill} ${styles[`pill_${tone}`]}`}>{label}</span></td><td>{text}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>

              <Section id="manage" num="09" title="修改與暫停">
                <h3 className={styles.subTitle}>編輯</h3>
                <p>按卡片上的「編輯」可以更換素材、點擊連結、投放對象與期間（版位不能改）。</p>
                <Tip kind="warn">已核准的廣告送出修改後會<strong>重新審核，審核期間暫停投放</strong>。若不想中斷曝光，建議另外新增一則廣告申請，等新的核准上線後，再把舊的停用。</Tip>
                <h3 className={styles.subTitle}>停用／啟用</h3>
                <p>已核准的廣告可以隨時按「停用」立即暫停投放，按「啟用」恢復，不需重新審核。</p>
                <Tip kind="warn">依合作合約，因自行停用、下架或未提供合格素材而未刊播的期間，仍照常計費，不會補播或退費。</Tip>
              </Section>

              <Section id="stats" num="10" title="成效數據">
                <p>每張廣告卡片的「成效」欄會顯示累計與近 7 天的數據，按「重新整理」取得最新數字。</p>
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead><tr><th>版位</th><th>指標</th><th>說明</th></tr></thead>
                    <tbody>
                      <tr><td rowSpan={3}>獎勵影片</td><td>播放</td><td>影片開始播放的次數</td></tr>
                      <tr><td>領獎</td><td>完整觀看次數：看滿 30 秒（或看完短於 30 秒的影片）拿到體力的次數</td></tr>
                      <tr><td>連結點擊</td><td>點「了解更多」的次數，括號內為點擊率（點擊 ÷ 播放）</td></tr>
                      <tr><td rowSpan={2}>banner</td><td>曝光</td><td>banner 出現在學生畫面上的次數</td></tr>
                      <tr><td>點擊</td><td>點擊 banner 的次數，括號內為點擊率（點擊 ÷ 曝光）</td></tr>
                    </tbody>
                  </table>
                </div>
                <ul className={styles.list}>
                  <li>數據原則上近即時更新，但可能因系統處理或資料同步稍有延遲。</li>
                  <li>每月 5 日前，Dogtor 會在後台或以電子郵件提供上個月的彙總成效。</li>
                  <li>成效以 Dogtor 系統紀錄為準；對數據有疑問，請在收到月報後 14 天內提出。</li>
                  <li>後台只提供彙總統計，不提供任何使用者個人資料。</li>
                </ul>
              </Section>

              <Section id="traffic" num="11" title="流量占比與每月上限">
                <p>Dogtor 廣告採「<strong>流量占比制</strong>」，比例與每月上限依你的合作合約約定，由 Dogtor 在核准時設定：</p>
                <ul className={styles.list}>
                  <li><strong>獎勵影片</strong>：投放地區內的使用者每次選擇看廣告時，播放你的廣告的機率。</li>
                  <li><strong>banner</strong>：投放地區內每一次 banner 曝光，顯示你的廣告的機率。</li>
                  <li>當月刊播量達到上限時（例如完整觀看次數或曝光數），該版位在當月剩餘期間會停止投放，下個月自動恢復。</li>
                  <li>流量占比制不保證特定的曝光數、觀看數或點擊數；預估流量與歷史數據僅供參考。</li>
                </ul>
              </Section>

              <Section id="account" num="12" title="帳號設定">
                <p>左側選單「帳號設定」可以查看帳號資料，並更新登入密碼。<strong>第一次登入時，建議先把 Dogtor 給你的初始密碼換掉</strong>：</p>
                <ol className={styles.list}>
                  <li>點左側選單「帳號設定」，往下捲到「更新登入密碼」。</li>
                  <li>輸入目前密碼（初始密碼），再輸入兩次新密碼（至少 8 個字元）。</li>
                  <li>按「更新密碼」。更新後會登出所有裝置，請用新密碼重新登入。</li>
                </ol>
                <Tip>帳號可能由公司內多位同事共用時，換密碼後請用安全的方式告知同事；人員異動時也建議重新更換密碼。</Tip>
                <p>要登出時，按左下角帳號名稱旁的登出圖示。</p>
              </Section>

              <Section id="faq" num="13" title="常見問題">
                <div className={styles.faq}>
                  {FAQS.map(({ q, a }) => (
                    <details key={q}>
                      <summary>{q}</summary>
                      <p>{a}</p>
                    </details>
                  ))}
                </div>
              </Section>

              <Section id="contact" title="聯絡我們">
                <div className={styles.contact}>
                  <p>操作上遇到問題、需要調整流量或投放地區，或想洽談廣告合作，歡迎聯絡 Dogtor 團隊：</p>
                  <a href={`mailto:${CONTACT_EMAIL}`} className={styles.primaryButton}>{CONTACT_EMAIL}</a>
                  <p className={styles.muted}>超棒軟體科技有限公司 · Dogtor 逗課</p>
                </div>
              </Section>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
