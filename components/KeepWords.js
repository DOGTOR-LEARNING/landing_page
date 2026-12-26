// 中文標題會在任何字中間換行（例如「今／天」）。把常見的詞包成不換行，文字內容不變。
const WORDS = /(今天|孩子|學了|什麼|怎麼(?:選|辦|準備|安排)?|如何|為什麼|創造了|推薦|更新|學習|循環|樣子|準備|讀書|複習|弱點|觀念|差在哪|知識|地圖|家教|流程|逗課|自己|開始|昨天|每天|看得懂|的話)/

export default function KeepWords({ children }) {
  if (typeof children !== 'string') return children
  return children.split(WORDS).map((part, i) =>
    i % 2 ? <span key={i} style={{ whiteSpace: 'nowrap' }}>{part}</span> : part
  )
}
