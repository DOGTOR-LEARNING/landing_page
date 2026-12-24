// 首頁「先玩一關」互動 demo 的題目與文案。
// 畫面與流程對齊 App 的作答頁（選答案 → 確認 → 看詳解 → 下一題 → 結算），
// 但完全在瀏覽器裡跑，不打後端、不需要登入。
// answer 是 options 的索引；改題目時請一併確認索引正確（data/demo.test.mjs 會檢查格式）。

const zh = {
  ui: {
    title: '不用下載，先玩一關',
    subtitle: '挑一座島，花 1 分鐘做 3 題，看看答完一題之後能學到什麼。',
    steps: [
      { title: '挑一座島', desc: '每個科目都是一座島，想練什麼自己選。' },
      { title: '答題，馬上看詳解', desc: '答錯也沒關係，觀念當場補起來，還能收進錯題本。' },
      { title: '看見自己的弱點', desc: '每一題都對應一個知識點，結算時就知道該補哪裡。' },
    ],
    regionLabel: 'Dogtor 逗課 App 互動示範',
    pickTitle: '今天想去哪座島？',
    pickHint: '點一座島開始',
    streak: '連續學習 5 天',
    hearts: '體力 5 顆',
    back: '回到島嶼',
    progress: (n, total) => `問題 ${n}/${total}`,
    choose: '請選擇答案',
    confirm: '確認答案',
    correct: '答對了！',
    wrong: '答錯了',
    correctAnswer: '正確答案：',
    explanation: '解釋：',
    addMistake: '加入錯題本',
    added: '已加入錯題本',
    next: '下一題',
    finish: '完成測驗',
    resultLabel: (stars) => `獲得 ${stars} 顆星，滿分 3 顆`,
    score: (right, total) => `答對 ${right} / ${total} 題`,
    messageAll: '三個知識點都過關！換一座島試試看？',
    messageSome: (point) => `「${point}」還不太穩，App 會幫你安排下一題再練一次。`,
    points: '這一關的知識點',
    pointPass: '掌握',
    pointFail: '要加強',
    mistakes: (n) => `${n} 題已收進錯題本`,
    again: '換一座島',
    download: '下載 App 繼續練',
    parentLink: '爸媽會收到什麼？看範例報告',
    note: '題目為示範內容，不會記錄你的作答。',
  },
  subjects: [
    {
      id: 'math',
      name: '國中數學',
      chapter: '二次方程式',
      image: '/demo/island-math.webp',
      questions: [
        {
          point: '因式分解',
          question: '下列何者是 x² − 9 的因式分解？',
          options: ['(x − 3)²', '(x + 9)(x − 1)', '(x + 3)(x − 3)', '(x − 9)(x + 1)'],
          answer: 2,
          explanation: '9 是 3²，所以可以用平方差公式：a² − b² = (a + b)(a − b)，得到 (x + 3)(x − 3)。',
        },
        {
          point: '因式分解解方程式',
          question: '若 (x − 2)(x + 5) = 0，則 x 的值為何？',
          options: ['2 或 −5', '−2 或 5', '2 或 5', '−2 或 −5'],
          answer: 0,
          explanation: '兩數相乘等於 0，代表至少有一個是 0。x − 2 = 0 得 x = 2；x + 5 = 0 得 x = −5。',
        },
        {
          point: '根與係數關係',
          question: 'x² − 7x + 12 = 0 的兩根之和為何？',
          options: ['−7', '7', '12', '−12'],
          answer: 1,
          explanation: '兩根之和 = −b/a = 7。也可以因式分解成 (x − 3)(x − 4) = 0，兩根是 3 和 4，相加就是 7。',
        },
      ],
    },
    {
      id: 'science',
      name: '國中自然',
      chapter: '生活中的科學',
      image: '/demo/island-science.webp',
      questions: [
        {
          point: '光合作用',
          question: '植物行光合作用時，需要從空氣中吸收哪一種氣體？',
          options: ['氧氣', '氮氣', '氫氣', '二氧化碳'],
          answer: 3,
          explanation: '植物利用光能，把二氧化碳和水轉變成葡萄糖，同時釋放氧氣。氧氣是產物，不是原料。',
        },
        {
          point: '細胞的構造',
          question: '細胞主要在哪個構造中進行呼吸作用、產生能量？',
          options: ['細胞膜', '粒線體', '液胞', '細胞壁'],
          answer: 1,
          explanation: '粒線體分解養分、釋放能量，常被稱為「細胞的發電廠」。',
        },
        {
          point: '密度與浮沉',
          question: '某物體質量 20 g、體積 25 cm³，放入水中會如何？（水的密度為 1 g/cm³）',
          options: ['浮在水面', '沉到水底', '停在水中央', '溶解在水中'],
          answer: 0,
          explanation: '密度 = 質量 ÷ 體積 = 20 ÷ 25 = 0.8 g/cm³，比水小，所以會浮在水面。',
        },
      ],
    },
    {
      id: 'history',
      name: '國中歷史',
      chapter: '臺灣史',
      image: '/demo/island-history.webp',
      questions: [
        {
          point: '荷蘭時期',
          question: '荷蘭人在 1624 年來到今日的臺南安平後，興建了哪一座城堡作為統治中心？',
          options: ['聖多明哥城', '聖薩爾瓦多城', '億載金城', '熱蘭遮城'],
          answer: 3,
          explanation: '熱蘭遮城就在今天的安平古堡。聖多明哥城和聖薩爾瓦多城是西班牙人在北臺灣建的，億載金城則是清末的砲臺。',
        },
        {
          point: '清領前期',
          question: '清朝在 1684 年將臺灣納入版圖時，設置了哪一個行政單位？',
          options: ['臺灣省', '臺灣府', '承天府', '臺北府'],
          answer: 1,
          explanation: '1684 年設臺灣府，隸屬福建省。承天府是鄭氏時期設的；臺北府和臺灣省都要到清末才出現。',
        },
        {
          point: '甲午戰爭',
          question: '1895 年，清朝依哪一份條約將臺灣割讓給日本？',
          options: ['馬關條約', '南京條約', '北京條約', '天津條約'],
          answer: 0,
          explanation: '清朝在甲午戰爭戰敗，1895 年與日本簽訂馬關條約，割讓臺灣與澎湖。',
        },
      ],
    },
  ],
}

const en = {
  ui: {
    title: 'Play a level — no download needed',
    subtitle: 'Pick an island, answer 3 questions in about a minute, and see what each one teaches you.',
    steps: [
      { title: 'Pick an island', desc: 'Every subject is an island. Practise whatever you want.' },
      { title: 'Answer, then learn why', desc: 'A wrong answer is fine: the explanation is right there, and you can save it to your mistake book.' },
      { title: 'See your weak spots', desc: 'Every question maps to one concept, so the result shows what to work on.' },
    ],
    regionLabel: 'Interactive Dogtor app demo',
    pickTitle: 'Which island today?',
    pickHint: 'Tap an island to start',
    streak: '5-day streak',
    hearts: '5 hearts',
    back: 'Back to the islands',
    progress: (n, total) => `Question ${n} of ${total}`,
    choose: 'Choose an answer',
    confirm: 'Confirm',
    correct: 'Correct!',
    wrong: 'Not quite',
    correctAnswer: 'Correct answer: ',
    explanation: 'Explanation:',
    addMistake: 'Save mistake',
    added: 'Saved',
    next: 'Next',
    finish: 'Finish',
    resultLabel: (stars) => `${stars} out of 3 stars`,
    score: (right, total) => `${right} of ${total} correct`,
    messageAll: 'All three concepts cleared! Try another island?',
    messageSome: (point) => `“${point}” is still shaky. The app will line up another question for it.`,
    points: 'Concepts in this level',
    pointPass: 'Got it',
    pointFail: 'Review',
    mistakes: (n) => `${n} saved to your mistake book`,
    again: 'Another island',
    download: 'Keep going in the app',
    parentLink: 'What do parents get? See a sample report',
    note: 'Sample questions. Your answers are not recorded.',
  },
  subjects: [
    {
      id: 'math',
      name: 'Math',
      chapter: 'Quadratic equations',
      image: '/demo/island-math.webp',
      questions: [
        {
          point: 'Factoring',
          question: 'Which is the factored form of x² − 9?',
          options: ['(x − 3)²', '(x + 9)(x − 1)', '(x + 3)(x − 3)', '(x − 9)(x + 1)'],
          answer: 2,
          explanation: '9 is 3², so use the difference of squares: a² − b² = (a + b)(a − b), which gives (x + 3)(x − 3).',
        },
        {
          point: 'Solving by factoring',
          question: 'If (x − 2)(x + 5) = 0, what is x?',
          options: ['2 or −5', '−2 or 5', '2 or 5', '−2 or −5'],
          answer: 0,
          explanation: 'If a product is 0, at least one factor is 0. x − 2 = 0 gives x = 2, and x + 5 = 0 gives x = −5.',
        },
        {
          point: 'Sum of roots',
          question: 'What is the sum of the roots of x² − 7x + 12 = 0?',
          options: ['−7', '7', '12', '−12'],
          answer: 1,
          explanation: 'Sum of roots = −b/a = 7. Or factor it: (x − 3)(x − 4) = 0, so the roots are 3 and 4, and 3 + 4 = 7.',
        },
      ],
    },
    {
      id: 'science',
      name: 'Science',
      chapter: 'Everyday science',
      image: '/demo/island-science.webp',
      questions: [
        {
          point: 'Photosynthesis',
          question: 'Which gas do plants take in from the air for photosynthesis?',
          options: ['Oxygen', 'Nitrogen', 'Hydrogen', 'Carbon dioxide'],
          answer: 3,
          explanation: 'Plants use light to turn carbon dioxide and water into glucose, releasing oxygen. Oxygen is a product, not an ingredient.',
        },
        {
          point: 'Cell structure',
          question: 'Where in the cell does most respiration happen, releasing energy?',
          options: ['Cell membrane', 'Mitochondria', 'Vacuole', 'Cell wall'],
          answer: 1,
          explanation: 'Mitochondria break down nutrients to release energy, which is why they are called the powerhouse of the cell.',
        },
        {
          point: 'Density',
          question: 'An object has a mass of 20 g and a volume of 25 cm³. What happens in water (1 g/cm³)?',
          options: ['It floats', 'It sinks', 'It hovers midway', 'It dissolves'],
          answer: 0,
          explanation: 'Density = mass ÷ volume = 20 ÷ 25 = 0.8 g/cm³. That is less than water, so it floats.',
        },
      ],
    },
    {
      id: 'history',
      name: 'History',
      chapter: 'History of Taiwan',
      image: '/demo/island-history.webp',
      questions: [
        {
          point: 'Dutch period',
          question: 'After arriving at today’s Anping, Tainan in 1624, which fort did the Dutch build as their centre of rule?',
          options: ['Fort Santo Domingo', 'Fort San Salvador', 'Eternal Golden Castle', 'Fort Zeelandia'],
          answer: 3,
          explanation: 'Fort Zeelandia is today’s Anping Old Fort. Santo Domingo and San Salvador were Spanish forts in the north; Eternal Golden Castle is a late-Qing battery.',
        },
        {
          point: 'Early Qing rule',
          question: 'When the Qing took over Taiwan in 1684, which administrative unit did they set up?',
          options: ['Taiwan Province', 'Taiwan Prefecture', 'Chengtian Prefecture', 'Taipei Prefecture'],
          answer: 1,
          explanation: 'Taiwan Prefecture was set up in 1684 under Fujian Province. Chengtian dates from the Zheng period; Taipei Prefecture and Taiwan Province came in the late Qing.',
        },
        {
          point: 'First Sino-Japanese War',
          question: 'Under which treaty did the Qing cede Taiwan to Japan in 1895?',
          options: ['Treaty of Shimonoseki', 'Treaty of Nanking', 'Convention of Peking', 'Treaty of Tientsin'],
          answer: 0,
          explanation: 'After losing the First Sino-Japanese War, the Qing signed the Treaty of Shimonoseki in 1895 and ceded Taiwan and Penghu.',
        },
      ],
    },
  ],
}

export function getAppDemo(locale) {
  return locale === 'en' ? en : zh
}

/** 0～3 顆星：全對 3 顆，之後依答對比例遞減。 */
export function demoStars(right, total) {
  return total > 0 ? Math.round((right / total) * 3) : 0
}
