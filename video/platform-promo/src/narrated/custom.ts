// 口白版需要、但網頁上沒有的示意畫面：沿用 /platform 頁面的手機與元件樣式組出來
import type { FigData } from '../demo/engine';

const phone = (who: string, whoCls: string, top: string, body: string, bodyCls = 'chatbg', w = 300): FigData => ({
  w, h: 590,
  html: `<figure class="shot ph" style="width:${w}px"><figcaption><span class="who ${whoCls}">${who}</span></figcaption><div class="phone" style="width:${w}px;height:556px"><div class="notch"></div>${top}<div class="ph-body ${bodyCls}" style="justify-content:flex-end">${body}</div></div></figure>`,
});
const lineTop = (time: string) => `<div class="ph-top"><span class="av">示</span>示範教育<span style="margin-left:auto;font-size:11px;opacity:.75;font-weight:500">${time}</span></div>`;

// 家長晚上 22:00 問試聽 → AI 回時段 → 預約；之後接著問分期
export const PARENT_CHAT = phone('家長・手機', 'parent', lineTop('22:00'), [
  '<div class="msg p" data-k="q1">這週六能試聽嗎？</div>',
  '<div class="msg b" data-k="a1">可以的！這週六 11/22 國二理化有試聽，請選一個時段 👇</div>',
  '<div class="quick" data-k="slots"><span>10:00</span><span>14:00</span><span>16:00</span></div>',
  '<div class="msg p" data-k="pick">週六 14:00</div>',
  '<div class="flex" data-k="booked"><div class="fx-h">試聽預約</div><div class="fx-b"><b>已預約・11/22（六）14:00</b><p>國二理化・板橋分校 2 樓<br>試聽前一天會在 LINE 提醒您</p><span>示範教育・板橋</span></div></div>',
  '<div class="msg p" data-k="q2">可以分期付款嗎？</div>',
  '<div class="msg b" data-k="a2">這部分我請櫃台同仁跟您確認，稍後回覆您 🙏</div>',
].join(''));

// 開場：手機裡一排還沒回的 LINE
const row = (name: string, msg: string, time: string, n: number, c: string) =>
  `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:#fff;border-bottom:1px solid #edf1f0"><span style="width:38px;height:38px;border-radius:50%;background:${c};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;flex:none">${name[0]}</span><div style="flex:1;min-width:0"><b style="font-size:13px;display:block">${name}</b><span style="font-size:12px;color:#58686d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">${msg}</span></div><div style="text-align:right;flex:none"><em style="font-size:10px;color:#9aa7aa;font-style:normal;display:block">${time}</em><span style="display:inline-block;margin-top:3px;background:#06c755;color:#fff;border-radius:999px;font-size:11px;font-weight:700;padding:0 7px">${n}</span></div></div>`;
export const UNREAD = phone('補習班・LINE 官方帳號', 'staff', `<div class="ph-top" style="justify-content:space-between"><b>聊天</b><span style="font-size:11px;opacity:.75">22:04</span></div>`, [
  row('陳媽媽', '這週六能試聽嗎？', '22:00', 1, '#e58ab8'),
  row('王小明爸爸', '段考退步很多分，可以知道為什麼嗎', '21:47', 2, '#2769a9'),
  row('林小姐', '孩子明天想請假', '21:30', 1, '#0e7c86'),
  row('Annie', '國一英文學費多少？', '21:12', 3, '#b26a00'),
  row('張先生', '發票抬頭可以改嗎', '20:58', 1, '#5b4fc9'),
  row('吳爸爸', '補課時間還有嗎？', '20:31', 2, '#2e7d4f'),
].join(''), 'liffbg" style="justify-content:flex-start;padding:0;gap:0', 300);

// 開場：桌上的紙本點名表
const names = ['陳小安', '李小華', '林○宇', '王小明', '黃○恩', '張○廷', '周○晴', '吳○傑'];
const marks = ['✓', '✓', '✗', '✓', '?', '✓', '請假', '✓'];
export const PAPER_SHEET: FigData = {
  w: 720, h: 520,
  html: `<figure class="shot" style="width:720px;margin:0"><div style="width:720px;height:520px;background:#fbf7ea;border-radius:6px;box-shadow:0 18px 40px -18px rgba(0,0,0,.45);transform:rotate(-2deg);padding:30px 40px;box-sizing:border-box;font-family:'Noto Serif TC',serif;color:#2b2b2b">
  <div style="font-size:26px;font-weight:700;margin-bottom:14px">國二理化 A　點名表　<span style="font-size:18px">11 / 18（三）</span></div>
  <table style="width:100%;border-collapse:collapse;font-size:19px">${names.map((n, i) => `<tr style="border-bottom:1px solid #d8d1bd"><td style="padding:7px 6px;width:40px;color:#888">${String(i + 1).padStart(2, '0')}</td><td style="padding:7px 6px">${n}</td><td style="padding:7px 6px;color:#6b6b6b">19:00</td><td style="padding:7px 6px;color:${marks[i] === '✗' ? '#b33' : '#2a5a8a'};font-size:22px;font-style:italic">${marks[i]}</td><td style="padding:7px 6px;color:#999;font-size:15px">${i === 4 ? '晚到？要打電話' : i === 6 ? '媽媽 LINE 說的' : ''}</td></tr>`).join('')}</table></div></figure>`,
};

// 收件匣：陳媽媽的對話（問試聽 → 已預約 → 問分期，AI 轉真人）
export const INBOX_MSGS = [
  '<div class="cm p">這週六能試聽嗎？</div>',
  '<div class="cm b">可以的！這週六 11/22 <span class="k-cls">國二理化</span>有試聽，請選一個時段 👇<i>AI</i></div>',
  '<div class="cm p">週六 14:00</div>',
  '<div class="cm b">已幫您預約 <span class="k-trial">11/22（六）14:00 試聽</span> ✓<i>AI</i></div>',
  '<div class="cm p"><span class="k-pay">可以分期付款嗎？</span></div>',
  '<div class="cm b">這部分我請櫃台同仁跟您確認，稍後回覆您 🙏<i>AI・已轉真人</i></div>',
].join('');
