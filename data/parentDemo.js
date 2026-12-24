// 家長方案的互動範例報告。
// 內容取自 LINE 官方帳號「範例報告」指令的虛構學生 DOGTOR，不是任何真實學生的資料；
// 那邊改了內容或版型，這裡也要跟著改。
//
// card.type 對應 components/demo/ParentDemo.js 的卡片版型：
//   summary 總覽、week 一週亮燈、bars 各科長條、tips 建議、question 錯題、points 知識點

const zh = {
  ui: {
    regionLabel: 'LINE 學習報告互動範例',
    accountName: 'DOGTOR 逗課',
    sampleTag: '範例',
    greeting: '這是虛構學生「DOGTOR」的範例報告 🐶 點下面的按鈕，看看您每天會收到什麼。',
    typing: '正在輸入',
    prev: '上一張',
    next: '下一張',
    swipe: '左右滑動看更多',
    showHelp: '看解析，以及可以怎麼幫他',
    hideHelp: '收起',
    explanation: '解析',
    actions: '家長可以這樣做',
    outOfTen: '滿分 10',
    levels: (n) => `${n} 關`,
    accuracy: (n) => `正確率 ${n}%`,
    menuLabel: '選擇報告',
    note: '示範內容為虛構學生，實際報告會依孩子當天的學習狀況產生。',
  },
  section: {
    badge: '每天傳到 LINE',
    title: '點點看，這就是您每天會收到的報告',
    desc: '不用另外下載 App，也不用追著孩子問。三個按鈕，三個家長最想知道的答案：',
    points: [
      { title: '今天有沒有念？', desc: '完成幾關、正確率多少、連續念了幾天。' },
      { title: '這週有沒有進步？', desc: '每週五整理一次，跟上週比給您看。' },
      { title: '到底卡在哪個觀念？', desc: '錯題附上解析，還有您今晚就能陪他做的一件事。' },
    ],
  },
  reports: [
    {
      id: 'daily',
      command: '今日報告',
      alt: '今日學習報告',
      cards: [
        {
          type: 'summary',
          color: '#1e374b',
          title: 'DOGTOR 今日學習報告',
          headline: 'DOGTOR 今天完成 8 關，正確率 84%，是本週最好的一天！',
          stats: [
            { value: '8', label: '完成關卡', color: '#1e374b' },
            { value: '84%', label: '正確率', color: '#1E8449' },
            { value: '5 天', label: '連續學習', color: '#C8501F' },
          ],
          foot: '連續學習 5 天，數學的手感明顯回來了 🔥',
        },
        {
          type: 'bars',
          color: '#476269',
          title: '📚 今日各科表現',
          rows: [
            { name: '數學', levels: 3, accuracy: 88, color: '#2F74BD' },
            { name: '理化', levels: 3, accuracy: 83, color: '#8E44AD' },
            { name: '英文', levels: 2, accuracy: 75, color: '#1E8449' },
          ],
        },
        {
          type: 'tips',
          color: '#B45F06',
          title: '💡 今日學習建議',
          tips: [
            '數學「因式分解」掌握度來到 9.1 分，今天 3 關全部一次通過',
            '英文「現在完成式」近 7 天錯了 3 次，是目前最值得補的一個觀念',
            '已連續 5 天上線，明天再完成 1 關就更接近一週全勤',
          ],
        },
        {
          type: 'points',
          color: '#1e374b',
          title: '🧠 今日練習的知識點',
          rows: [
            { subject: '數學', name: '因式分解', score: 9.1 },
            { subject: '數學', name: '一元二次方程式', score: 8.4 },
            { subject: '理化', name: '莫耳數計算', score: 7.2 },
            { subject: '理化', name: '化學反應平衡', score: 6.5 },
            { subject: '英文', name: '現在完成式', score: 4.2 },
          ],
        },
      ],
    },
    {
      id: 'weekly',
      command: '週報',
      alt: '本週學習報告',
      cards: [
        {
          type: 'week',
          color: '#1e374b',
          title: 'DOGTOR 本週學習報告',
          headline: '這週完成了 33 關，共學習 6 天',
          foot: '比上週多練了 7 關，正確率也往上走 📈',
          days: [
            { day: '六', levels: 5 },
            { day: '日', levels: 7 },
            { day: '一', levels: 4 },
            { day: '二', levels: 0 },
            { day: '三', levels: 6 },
            { day: '四', levels: 3 },
            { day: '五', levels: 8 },
          ],
          stats: [
            { value: '33', label: '完成關卡', delta: '↑ 7 關', color: '#1e374b' },
            { value: '6/7', label: '活躍天數', delta: '↑ 1 天', color: '#1E8449' },
            { value: '81%', label: '正確率', delta: '↑ 4%', color: '#B45F06' },
          ],
        },
        {
          type: 'bars',
          color: '#476269',
          title: '📚 本週各科表現',
          rows: [
            { name: '數學', levels: 14, accuracy: 87, color: '#2F74BD' },
            { name: '理化', levels: 11, accuracy: 80, color: '#8E44AD' },
            { name: '英文', levels: 8, accuracy: 72, color: '#1E8449' },
          ],
        },
        {
          type: 'tips',
          color: '#B45F06',
          title: '🎯 下週學習建議',
          tips: [
            '本週 6 天有練習，只有週二沒上線，學習節奏已經很穩定',
            '英文練得比上週少，下週可以固定安排 2 關英文練習',
            '數學連續兩週正確率 85% 以上，可以開始挑戰段考歷屆題',
          ],
        },
      ],
    },
    {
      id: 'mistakes',
      command: '錯題',
      alt: '錯題分析',
      cards: [
        {
          type: 'question',
          color: '#0B6E99',
          title: '❌ 錯題參考（1/2）',
          subject: '英文',
          point: '現在完成式',
          question: 'She ___ English for three years.',
          explanation: '答案是 has learned。for 加一段時間，表示從過去持續到現在，要用現在完成式。',
          actions: ['問孩子：for three years 前面的動詞要用什麼時態？', '請他用 since 2020 改寫同一句話'],
        },
        {
          type: 'question',
          color: '#0B6E99',
          title: '❌ 錯題參考（2/2）',
          subject: '數學',
          point: '一元二次方程式',
          question: 'x² − 7x + 12 = 0 的兩根之和為何？',
          explanation: '兩根之和 = −b/a = 7。也可以因式分解成 (x − 3)(x − 4) = 0，再把 3 和 4 相加。',
          actions: ['請孩子把 x² − 7x + 12 分解，說出兩個根', '換一題 x² − 5x + 6，看他能不能自己算出兩根之和'],
        },
      ],
    },
  ],
}

const en = {
  ui: {
    regionLabel: 'Interactive sample of the LINE learning reports',
    accountName: 'DOGTOR',
    sampleTag: 'Sample',
    greeting: 'These are sample reports for a made-up student called DOGTOR 🐶 Tap a button below to see what you would get.',
    typing: 'Typing',
    prev: 'Previous card',
    next: 'Next card',
    swipe: 'Swipe for more',
    showHelp: 'Explanation, and how you can help',
    hideHelp: 'Hide',
    explanation: 'Explanation',
    actions: 'What you can do',
    outOfTen: 'out of 10',
    levels: (n) => `${n} levels`,
    accuracy: (n) => `${n}% correct`,
    menuLabel: 'Choose a report',
    note: 'Made-up student, translated for this page. Real reports are in Chinese and reflect your child’s own day.',
  },
  section: {
    badge: 'On LINE, every day',
    title: 'Tap around: this is the report you get every day',
    desc: 'No extra app and no nagging. Three buttons answer the three things parents ask most:',
    points: [
      { title: 'Did they study today?', desc: 'Levels finished, accuracy and current streak.' },
      { title: 'Are they improving?', desc: 'A Friday round-up compared with the week before.' },
      { title: 'Which concept is the problem?', desc: 'Mistakes with explanations, plus one thing you can do together tonight.' },
    ],
  },
  reports: [
    {
      id: 'daily',
      command: 'Today',
      alt: 'Today’s report',
      cards: [
        {
          type: 'summary',
          color: '#1e374b',
          title: 'DOGTOR’s day',
          headline: 'DOGTOR finished 8 levels with 84% accuracy, the best day this week!',
          stats: [
            { value: '8', label: 'Levels', color: '#1e374b' },
            { value: '84%', label: 'Accuracy', color: '#1E8449' },
            { value: '5 days', label: 'Streak', color: '#C8501F' },
          ],
          foot: 'Five days in a row, and math is clearly clicking again 🔥',
        },
        {
          type: 'bars',
          color: '#476269',
          title: '📚 By subject today',
          rows: [
            { name: 'Math', levels: 3, accuracy: 88, color: '#2F74BD' },
            { name: 'Science', levels: 3, accuracy: 83, color: '#8E44AD' },
            { name: 'English', levels: 2, accuracy: 75, color: '#1E8449' },
          ],
        },
        {
          type: 'tips',
          color: '#B45F06',
          title: '💡 Suggestions',
          tips: [
            'Factoring is up to 9.1: all 3 math levels passed on the first try',
            'Present perfect was missed 3 times in 7 days, so it is the one to fix first',
            'Five days in a row. One level tomorrow keeps a perfect week in reach',
          ],
        },
        {
          type: 'points',
          color: '#1e374b',
          title: '🧠 Concepts practised',
          rows: [
            { subject: 'Math', name: 'Factoring', score: 9.1 },
            { subject: 'Math', name: 'Quadratic equations', score: 8.4 },
            { subject: 'Science', name: 'Moles', score: 7.2 },
            { subject: 'Science', name: 'Chemical equilibrium', score: 6.5 },
            { subject: 'English', name: 'Present perfect', score: 4.2 },
          ],
        },
      ],
    },
    {
      id: 'weekly',
      command: 'This week',
      alt: 'Weekly report',
      cards: [
        {
          type: 'week',
          color: '#1e374b',
          title: 'DOGTOR’s week',
          headline: '33 levels across 6 days this week',
          foot: '7 more levels than last week, and accuracy is up too 📈',
          days: [
            { day: 'Sa', levels: 5 },
            { day: 'Su', levels: 7 },
            { day: 'Mo', levels: 4 },
            { day: 'Tu', levels: 0 },
            { day: 'We', levels: 6 },
            { day: 'Th', levels: 3 },
            { day: 'Fr', levels: 8 },
          ],
          stats: [
            { value: '33', label: 'Levels', delta: '↑ 7', color: '#1e374b' },
            { value: '6/7', label: 'Active days', delta: '↑ 1', color: '#1E8449' },
            { value: '81%', label: 'Accuracy', delta: '↑ 4%', color: '#B45F06' },
          ],
        },
        {
          type: 'bars',
          color: '#476269',
          title: '📚 By subject this week',
          rows: [
            { name: 'Math', levels: 14, accuracy: 87, color: '#2F74BD' },
            { name: 'Science', levels: 11, accuracy: 80, color: '#8E44AD' },
            { name: 'English', levels: 8, accuracy: 72, color: '#1E8449' },
          ],
        },
        {
          type: 'tips',
          color: '#B45F06',
          title: '🎯 For next week',
          tips: [
            'Practised on 6 days and only missed Tuesday: a steady rhythm',
            'Less English than last week. Try setting aside 2 English levels',
            'Math has stayed above 85% for two weeks. Time to try past exam papers',
          ],
        },
      ],
    },
    {
      id: 'mistakes',
      command: 'Mistakes',
      alt: 'Mistake analysis',
      cards: [
        {
          type: 'question',
          color: '#0B6E99',
          title: '❌ Mistakes (1/2)',
          subject: 'English',
          point: 'Present perfect',
          question: 'She ___ English for three years.',
          explanation: 'The answer is “has learned”. “For” plus a length of time means it started in the past and continues now, so use the present perfect.',
          actions: ['Ask: which tense goes with “for three years”?', 'Have them rewrite the sentence with “since 2020”'],
        },
        {
          type: 'question',
          color: '#0B6E99',
          title: '❌ Mistakes (2/2)',
          subject: 'Math',
          point: 'Quadratic equations',
          question: 'What is the sum of the roots of x² − 7x + 12 = 0?',
          explanation: 'Sum of roots = −b/a = 7. Or factor into (x − 3)(x − 4) = 0 and add 3 and 4.',
          actions: ['Ask them to factor x² − 7x + 12 and name both roots', 'Try x² − 5x + 6 and see if they can find the sum alone'],
        },
      ],
    },
  ],
}

export function getParentDemo(locale) {
  return locale === 'en' ? en : zh
}
