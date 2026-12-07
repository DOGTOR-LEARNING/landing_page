/**
 * Copy for the international site (global.superb-tutor.com).
 *
 * Merged over `messages.en` by getMessages(), so only what differs from the
 * Taiwan site's English translation lives here. That translation describes
 * the Taiwan app (Basic Competency Test, LINE, Parent Pro); the international
 * app prepares students for AP exams, the SAT and the GRE and has no parent
 * plan, so every section that mentions those is rewritten here.
 *
 * Facts about the app (subjects, limits, prices) must match the en product
 * document in the app repo: backend/app/prompts/product_info/en.md.
 */
const globalMessages = {
  common: {
    // The international site has one language; the switch leads to the
    // Taiwan site instead.
    langSwitch: '繁體中文（台灣）',
    langShort: '台灣',
    // Mobile download bar (components/GetAppBar.js), shown on every page.
    getAppBar: {
      title: 'Dogtor',
      subtitle: 'AP & SAT battles · Free',
      button: 'Get it free',
    },
  },
  header: {
    about: 'About',
    aboutTeam: 'Our Team',
  },
  company: {
    intro: 'The Dogtor app is developed and operated by:',
  },
  footer: {
    operatedBy: 'This website and the Dogtor app are developed and operated by',
    links: {
      otherSite: 'Dogtor 逗課 (Taiwan, Traditional Chinese)',
    },
  },
  home: {
    badge: 'AP · SAT · GRE',
    // Lead with the one thing no other prep app has: playing against friends.
    heroTitle1: 'Battle your friends,',
    heroTitle2: 'not your textbook.',
    heroTagline: 'The fun, multiplayer way to study for AP, SAT & GRE.',
    heroSubtitle:
      'Real-time quiz battles, 10-minute levels and an AI tutor that explains every miss — so studying finally feels like a game.',
    heroNote: 'Free on iPhone and Android',
    heroImgAlt: 'Dogtor, the study-whiz corgi mascot, reading a book',
    floatTitle: 'Live AP Bio battle',
    floatDesc: 'Faster right answers score more',
    floatImgAlt: 'Dogtor the corgi mascot',
    battleImgAlt: 'Dogtor app screenshot: a real-time AP Biology quiz battle between two players',
    petNestImgAlt: 'Dogtor app screenshot: the Pet Nest, with a corgi, penguin and red panda in a cozy room',
    splashImgAlt: 'Dogtor app loading screen with the corgi mascot reading a book',
    showcaseTitle: 'More game than question bank',
    showcaseSubtitle: 'The two things students open Dogtor for — and neither looks like homework.',
    showcase: [
      {
        image: '/global/screen-battle.webp',
        imageAlt: 'Dogtor app screenshot: a real-time AP Biology quiz battle between two players',
        badge: 'Quiz battles',
        title: 'Battle your friends in real time',
        desc: 'Same 10 questions, same clock, one winner. Review stops being a chore when your friend is on the other side.',
        points: [
          'Challenge a friend with an invite code, or jump into ranked matchmaking',
          'Score for every right answer, more for answering fast, and a bonus for being first',
          'Win ranked battles to earn points and climb the tiers',
        ],
      },
      {
        image: '/global/screen-pet-nest.webp',
        imageAlt: 'Dogtor app screenshot: the Pet Nest, with a corgi, penguin and red panda in a cozy room',
        badge: 'Pet Nest',
        title: 'Raise your own study pets',
        desc: 'Adopt cute pets, keep them happy and fed, and make their room your own — a little reason to come back every day.',
        points: [
          'Check on each pet’s mood and fullness, and feed them',
          'Decorate the nest and collect memories in the album',
          'Invite friends to unlock new pets',
        ],
      },
    ],
    // Ranking is the Taiwan app (Dogtor 逗課): #1 in the free Education charts
    // of both stores in Taiwan. Keep the wording to exactly that claim.
    rankBadge: '#1 Education app in Taiwan',
    proofItems: [
      {
        icon: 'Trophy',
        value: '#1',
        label: 'Free Education app in Taiwan on both the App Store and Google Play',
      },
      {
        icon: 'Swords',
        value: 'Real-time',
        label: 'Quiz battles with friends, plus ranked matches against students like you',
      },
      {
        icon: 'Clock',
        value: '10 min',
        label: 'A day is all it takes — bite-sized levels that fit between classes',
      },
      {
        icon: 'BadgeDollarSign',
        value: 'Free',
        label: 'To download, with practice, battles and the AI tutor included',
      },
    ],
    stepsTitle: 'How Dogtor works',
    stepsSubtitle: 'From download to your first win in under five minutes.',
    steps: [
      {
        title: 'Pick your exam',
        desc: 'Choose an AP subject, the SAT or the GRE — or turn your own notes into a level.',
      },
      {
        title: 'Play a 10-minute level',
        desc: 'Short rounds, one concept at a time. Every miss is explained right away and saved to your mistake book.',
      },
      {
        title: 'Battle and level up',
        desc: 'Challenge friends in real time, keep your streak alive, and let AI line up the concepts you need next.',
      },
    ],
    storyBadge: 'Proven in Taiwan',
    storyTitle: "Taiwan's #1 study app, now for AP & SAT",
    storyP1:
      'Dogtor started in Taiwan as Dogtor 逗課, where it climbed to #1 in the free Education charts on both the App Store and Google Play. Students picked it for one reason: it felt like a game, not homework.',
    storyP2:
      'We kept what they loved — the cute corgi, the short levels, the battles with classmates — and rebuilt the question banks around AP, SAT and GRE frameworks.',
    storyPoints: [
      'Built by a National Taiwan University (NTU) team and experienced exam-prep teachers',
      'Learning design advised by NTU professors in AI and human-computer interaction',
      'Every question cross-checked by several AI models and reviewed by the team',
    ],
    storyLink: 'Meet the team →',
    calcBadge: 'Free tool',
    calcTitle: 'What will you get on your AP exam?',
    calcDesc:
      'Plug in your multiple-choice and free-response results and see your estimated 1–5 score for APES, AP Biology, AP Psychology or AP U.S. Government.',
    calcButton: 'Try the AP Score Calculator',
    guidesTitle: 'Free AP & SAT study guides',
    guidesSubtitle: 'Plans, exam formats and honest app comparisons — written for students, not for search engines.',
    guidesAll: 'Browse all guides',
    // Picked from data/articles-global.json; keep slugs in sync with it.
    guides: [
      {
        slug: 'ap-quiz-battles-with-friends',
        category: 'Study Tips',
        title: 'Battle Your Friends in AP and SAT',
        excerpt: 'Studying alone for AP is lonely and easy to skip. Studying against your friends is a different story.',
      },
      {
        slug: 'how-to-make-studying-for-ap-and-sat-fun',
        category: 'Study Tips',
        title: 'AP Studying Is Boring? How to Make It Fun',
        excerpt: "The hardest part of AP and SAT prep isn't the content. It's opening the book.",
      },
      {
        slug: 'how-to-prepare-for-ap-exams',
        category: 'AP Exams',
        title: 'How to Prepare for AP Exams: A Full-Year Plan',
        excerpt: 'AP scores are decided long before May. Here is what to do from the first week of class to exam day.',
      },
      {
        slug: 'how-to-prepare-for-the-sat',
        category: 'SAT',
        title: 'How to Prepare for the SAT, by Grade and Time Left',
        excerpt: 'What to do in each grade, with any amount of time left, at any score level.',
      },
    ],
    subjectsTitle: 'What you can practice',
    subjectsSubtitle:
      'Question banks built around the College Board course frameworks, with more subjects on the way.',
    subjects: [
      'AP Biology',
      'AP Psychology',
      'AP Environmental Science',
      'AP U.S. Government and Politics',
      'SAT Reading and Writing',
      'GRE Vocabulary',
    ],
    subjectsCustom:
      "Your subject isn't here yet? Snap a photo of your notes or upload a PDF and Dogtor turns it into a practice level.",
    featuresSectionTitle: 'Why students use Dogtor',
    featuresSectionSubtitle:
      'Battle your friends, not your textbook. Short, fun practice that finds and fixes your weak spots while you play.',
    featuresTechLink: 'See the AI behind Dogtor →',
    // Keep each desc to about 20 words: the cards are square on desktop.
    features: [
      {
        image: '/home-background-sky.png',
        imageAlt: 'Dogtor friend battles and ranked leaderboard',
        title: 'Battle your friends',
        desc: 'Real-time quiz battles with friends, ranked matches and streaks. Test prep finally feels like a game.',
      },
      {
        image: '/feature_1.png',
        imageAlt: 'A Dogtor learning island — gamified levels that master one concept per question',
        title: 'Fix your weak spots',
        desc: 'Every miss is explained on the spot and saved. Dogtor finds the concepts you keep missing and practices those next.',
      },
      {
        image: '/feature_2.png',
        imageAlt: 'Dogtor the corgi tutor reading a book',
        title: 'Ask Dogtor anything',
        desc: 'Stuck? Type it or snap a photo and the AI tutor walks you through it, or turns your notes into a level.',
      },
    ],
    ctaTitle: 'Ten minutes a day. Walk in ready.',
    ctaSubtitle:
      'Download Dogtor for free on iPhone or Android and let AI pinpoint the concepts holding your score back.',
  },
  faq: {
    pageSubtitle: 'Answers to common questions about Dogtor.',
    downloadCta: 'The quickest answer is to play one 10-minute level. Dogtor is free on iPhone and Android.',
    studentSectionTitle: 'Frequently asked questions',
    items: [
      {
        question: 'What is Dogtor? Is it related to veterinarians?',
        answer:
          'Dogtor is an AI study app for students preparing for AP exams, the SAT and the GRE. It has nothing to do with veterinarians or pet care — the name comes from our mascot, a study-whiz corgi.',
      },
      {
        question: 'Is the app free?',
        answer:
          'Yes. Dogtor is free to download, and the core practice, battles and AI tutor are free to use. Dogtor Pro is an optional subscription with unlimited hearts, more AI questions a day, more custom levels and no ads.',
      },
      {
        question: 'What subjects are covered?',
        answer:
          'Right now: AP Biology, AP Psychology, AP Environmental Science, AP U.S. Government and Politics, SAT Reading and Writing, and GRE Vocabulary. The question bank is still growing. For anything else, the Custom island turns your own notes, handouts or PDFs into practice levels, and you can ask Dogtor about any subject.',
      },
      {
        question: 'Is Dogtor affiliated with the College Board?',
        answer:
          'No. Dogtor is an independent study app. AP and SAT are trademarks of the College Board, and GRE is a trademark of ETS; neither organization is affiliated with or endorses Dogtor.',
      },
      {
        question: 'Can I turn my own notes into practice questions?',
        answer:
          'Yes. On the Custom island, snap a photo or upload notes, a handout, a past paper or a PDF, and Dogtor writes a practice level from it. The free plan includes 1 custom level; Pro includes 30 a month.',
      },
      {
        question: 'What is Ask Dogtor?',
        answer:
          'Ask Dogtor is the AI tutor inside the app. Type a question or attach a photo and it explains step by step. It can also write practice questions on a topic or on the questions you recently got wrong. The free plan includes 3 questions a day; Pro includes 20.',
      },
      {
        question: 'Where do the questions come from?',
        answer:
          'We map each course into units and concepts based on its published framework, generate questions for each concept with large language models, cross-check them with several models, and have the team review and refine them. If you spot a wrong question or answer, tap "Report a problem" on the question screen.',
      },
      {
        question: 'How do hearts work?',
        answer:
          'Entering a level or a battle uses 1 heart, and you can hold up to 5. Hearts refill on their own (1 every 12 hours), and you can get more by watching a short video, using a recovery potion or inviting friends. Dogtor Pro has unlimited hearts.',
      },
      {
        question: 'Can I learn with friends?',
        answer:
          'Yes. Add friends with an invite code to battle them in real time, or use ranked matchmaking for a random opponent. When a friend signs up with your invite code, you each get a recovery potion.',
      },
      {
        question: 'How do I subscribe to Dogtor Pro, cancel or get a refund?',
        answer:
          'Dogtor Pro is purchased in the app and billed through the App Store or Google Play, which show the price in your local currency. Manage or cancel it in your phone\'s subscription settings — deleting the app does not cancel it. Refunds are handled by Apple or Google under their refund policies.',
      },
      {
        question: 'Is Dogtor available on Android?',
        answer: 'Yes. Dogtor is available on both the App Store and Google Play.',
      },
      {
        question: 'Will my progress sync across devices?',
        answer:
          'Yes. Sign in with the same Google or Apple account and your progress, mistake book and achievements follow you to any device.',
      },
      {
        question: 'Is my data safe?',
        answer:
          'Yes. Your data is encrypted in transit and we never sell your personal information. See our Privacy Policy for the details.',
      },
      {
        question: 'How do I delete my account?',
        answer:
          'Email us from the Support Center with the account you want deleted and we will process it within 1–3 business days.',
      },
      {
        question: 'Who is Dogtor for?',
        answer:
          'High school students preparing for AP exams and the SAT, and college students preparing for the GRE. Dogtor is intended for users aged 13 and over.',
      },
      {
        question: 'How do I report a problem or suggest a feature?',
        answer:
          'Tell Dogtor in the app chat (a screenshot helps), use "Report a problem" on your profile, or email us at dogtor@superb-tutor.com. Feature ideas are always welcome.',
      },
    ],
    parentSections: [],
  },
  about: {
    pageSubtitle: 'Our mission is to make studying something students look forward to.',
    whyTitle: 'Why we built Dogtor',
    whyP1:
      'Test prep often feels isolating: dry materials, little feedback and hours spent on questions you already know. Dogtor is built on a simple belief — studying should not be boring.',
    whyP2:
      'We combine the pull of games with the power of social learning, so prep becomes a short daily habit instead of a chore. Levels, streaks and battles keep you coming back; AI makes sure the time goes to what you actually need.',
    whyP3:
      'We started Dogtor for students in Taiwan as Dogtor 逗課, where it helps junior and senior high school students prepare for their national exams and reached #1 in the free Education charts on both the App Store and Google Play. Now we are bringing the same approach to AP, SAT and GRE prep, so students everywhere can study smarter in ten minutes a day.',
    beliefsTitle: 'What we believe',
    beliefs: [
      {
        emoji: '🎮',
        title: 'Fun comes first',
        text: 'If studying feels like a chore, it gets skipped. Levels, streaks and a cute corgi make it something you open on your own.',
      },
      {
        emoji: '⚔️',
        title: 'Better with friends',
        text: 'A friendly rivalry beats studying alone. Real-time battles turn review into something you do together.',
      },
      {
        emoji: '🎯',
        title: 'Every minute should count',
        text: 'AI tracks which concepts you miss and lines those up next, so ten minutes a day actually moves your score.',
      },
    ],
    teamP1:
      'Dogtor is built by a team of National Taiwan University (NTU) students and experienced exam-prep teachers, advised by NTU professors in AI, software engineering, human-computer interaction and learning design.',
    teamP2:
      'Our engineers lead AI research and product development, our teachers bring years of frontline tutoring experience, and our advisors keep the learning design grounded in research.',
    editions: {
      title: 'Dogtor in Taiwan',
      before:
        'Dogtor started in Taiwan, where the same team runs ',
      linkText: 'Dogtor 逗課, the Traditional Chinese edition',
      after:
        ' for junior and senior high school students preparing for Taiwan’s CAP and GSAT exams. The international edition you are reading about grew out of it, carrying over the quiz battles, AI tutor and study-with-friends design to AP, SAT and GRE prep.',
    },
    ctaText: 'Ready to try a new way to prep? Download Dogtor and start your first island today.',
  },
  support: {
    actions: {
      billing: { title: 'Purchases & Pro', desc: 'Questions about Dogtor Pro or in-app purchases' },
    },
    emailSubjects: {
      billing: 'Purchase or Dogtor Pro question',
    },
    tipItems: [
      'A detailed description of the issue',
      'When the issue occurred',
      'Your phone model, operating system and app version',
      'Relevant screenshots (if possible)',
    ],
  },
}

export default globalMessages
