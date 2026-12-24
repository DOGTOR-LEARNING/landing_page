// 產生 /card 的 QR Code（public/card/*.svg）。qrcode 不列入專案相依，先裝再跑：
//   npm i --no-save qrcode && node scripts/generate-card-qr.mjs
import { writeFile } from 'node:fs/promises'
import QRCode from 'qrcode'
import { CARD_BASE_URL, TEAM_CARDS, cardVcf } from '../lib/teamCards.js'

const options = { type: 'svg', margin: 4, color: { dark: '#12304a', light: '#ffffff' } }

for (const card of TEAM_CARDS) {
  // openExternalBrowser=1：用 LINE 掃描時改開系統瀏覽器，內建瀏覽器常無法存聯絡人
  const link = `${CARD_BASE_URL}/${card.slug}?openExternalBrowser=1`
  const dir = new URL('../public/card/', import.meta.url)
  await writeFile(new URL(`${card.slug}-link.svg`, dir), await QRCode.toString(link, { ...options, errorCorrectionLevel: 'M' }))
  await writeFile(new URL(`${card.slug}-contact.svg`, dir), await QRCode.toString(cardVcf(card), { ...options, errorCorrectionLevel: 'L' }))
}
