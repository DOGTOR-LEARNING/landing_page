import styles from './ArticleChart.module.css'

/**
 * 文章裡的圖表。在 markdown 內寫 ```chart 區塊，內容是 JSON：
 *
 * 長條圖：{"type":"bar","title":"","unit":"","max":5,"source":"",
 *          "data":[{"label":"","value":1,"text":"顯示的數字","highlight":true}]}
 * 分段條：{"type":"stack","title":"","unit":"%","source":"",
 *          "keys":["5","4"],"rows":[{"label":"2026","values":[16,34.2]}]}
 *
 * 純 HTML，數字直接寫在圖上，搜尋引擎、AI 和螢幕閱讀器都讀得到。
 */

// 有順序的分段用同一個色相由亮到暗，搭配底色對比足夠的文字。
const STEPS = [
  { background: '#cde2fb', color: '#102031' },
  { background: '#9ec5f4', color: '#102031' },
  { background: '#6da7ec', color: '#102031' },
  { background: '#2a78d6', color: '#ffffff' },
  { background: '#184f95', color: '#ffffff' },
]

const format = (value, unit) => `${value.toLocaleString('en-US')}${unit || ''}`

function Bars({ chart }) {
  const max = chart.max || Math.max(...chart.data.map((d) => d.value)) || 1
  return (
    <ul className={styles.bars}>
      {chart.data.map((d) => (
        <li key={d.label} className={styles.barRow}>
          <span className={styles.label}>{d.label}</span>
          <span className={styles.barLine}>
            <span className={styles.track} aria-hidden="true">
              <span
                className={d.highlight ? styles.fillHighlight : styles.fill}
                style={{ width: `${(d.value / max) * 100}%`, minWidth: d.value ? undefined : 0 }}
              />
            </span>
            <span className={styles.value}>{d.text || format(d.value, chart.unit)}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function Stacks({ chart }) {
  return (
    <>
      <ul className={styles.legend}>
        {chart.keys.map((key, i) => (
          <li key={key}>
            <span className={styles.swatch} style={{ background: STEPS[i].background }} aria-hidden="true" />
            {key}
          </li>
        ))}
      </ul>
      <ul className={styles.bars}>
        {chart.rows.map((row) => {
          const total = row.values.reduce((a, b) => a + b, 0)
          return (
            <li key={row.label} className={styles.barRow}>
              <span className={styles.label}>{row.label}</span>
              <span className={styles.stack}>
                {row.values.map((value, i) => (
                  <span
                    key={chart.keys[i]}
                    className={styles.segment}
                    style={{ width: `${(value / total) * 100}%`, ...STEPS[i] }}
                    title={`${chart.keys[i]}: ${format(value, chart.unit)}`}
                  >
                    <span className={styles.srOnly}>{chart.keys[i]}: </span>
                    {value}
                  </span>
                ))}
              </span>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default function ArticleChart({ source }) {
  let chart
  try {
    chart = JSON.parse(source)
  } catch {
    return null
  }
  return (
    <figure className={styles.figure}>
      <figcaption className={styles.title}>{chart.title}</figcaption>
      {chart.type === 'stack' ? <Stacks chart={chart} /> : <Bars chart={chart} />}
      {chart.source && <p className={styles.source}>{chart.source}</p>}
    </figure>
  )
}
