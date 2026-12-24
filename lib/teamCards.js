/**
 * 團隊電子名片資料（單一來源），內容同 2026-11 印製的紙本名片。
 * 改了資料要重跑 scripts/generate-card-qr.mjs，「直接存聯絡人」的 QR Code 內含這些資料。
 */
export const CARD_BASE_URL = 'https://dogtor.superb-tutor.com/card'

const ORG = '超棒軟體科技有限公司'
export const WEBSITE = 'https://official.superb-tutor.com/zh-TW'

// 分兩段，名片頁只在段落之間換行
export const CARD_ADDRESS = ['臺北市中正區', '金山北路 1 號 5 樓之 6']

export const TEAM_CARDS = [
  { slug: 'pierre', nameEn: 'Pierre Chen', family: '陳', given: '冠宇', title: 'CEO', email: 'pierre@superb-tutor.com' },
  { slug: 'bowen', nameEn: 'Bowen Chen', family: '陳', given: '泊華', title: 'CTO', email: 'bowen@superb-tutor.com' },
  { slug: 'dino', nameEn: 'Dino Ting', family: '丁', given: '崇耘', title: 'CPO', email: 'dino@superb-tutor.com' },
  { slug: 'ikea', nameEn: 'Ikea Lee', family: '李', given: '宜嘉', title: 'CMO', email: 'ikea@superb-tutor.com' },
]

export function getTeamCard(slug) {
  return TEAM_CARDS.find((card) => card.slug === slug)
}

export function cardVcf(card) {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${card.family};${card.given};;;`,
    `FN:${card.family}${card.given} ${card.nameEn}`,
    `ORG:${ORG}`,
    `TITLE:${card.title}`,
    `EMAIL;TYPE=WORK:${card.email}`,
    'ADR;TYPE=WORK:;;金山北路 1 號 5 樓之 6;中正區;臺北市;;台灣',
    `URL:${WEBSITE}`,
    'END:VCARD',
    '',
  ].join('\r\n')
}
