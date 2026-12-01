// 口白版的畫面腳本：每個區塊對應一句或數句口白，動作時間以「第幾句的幾成」表示，直接跟著錄音走。
import N from '../data/narration.json';
import type { Cur, Op, Shot, Tap, View } from '../demo/engine';
import { INBOX_MSGS, PARENT_CHAT } from './custom';

export const FPS = 30;
type Clip = { id: string; from: number; to: number; text: string; cues: { from: number; to: number; text: string }[] };
export const CLIPS = (N as unknown as { clips: Clip[]; duration: number }).clips;
export const DURATION = Math.ceil((N as unknown as { duration: number }).duration * FPS) + 20;
const C = Object.fromEntries(CLIPS.map((c) => [c.id, c]));
export const sec = (id: string, frac = 0) => C[id].from + (C[id].to - C[id].from) * frac;

// 版面可用範圍：上方留給標誌、下方留給字幕；有人像時右側再讓出位置
export const AREA: [number, number, number, number] = [40, 96, 1880, 930];
export const AREA_F: [number, number, number, number] = [40, 96, 1530, 930];

export type Scene = 'termcheck' | 'hub' | 'adflyer' | 'sources' | 'cost' | 'missed' | 'calendar' | 'branchscope' | 'security' | 'import' | 'cta';
// 關鍵字卡：at／out 為區塊內影格
export type KW = { at: number; out?: number; x: number; y: number; w?: number; title: string; sub?: string; icon?: 'clock' | 'bolt' };
// scene：插圖動畫；sceneSpan：只在這段影格顯示插圖，其餘時間顯示 shot（兩者交叉淡化）
export type Extra = { scene?: Scene; sceneSpan?: [number, number]; kw?: KW[]; toast?: { at: number; title: string; sub: string } };
export type Block = { ids: string[]; kind: 'demo' | 'logo' | 'scene'; shot?: Shot; from: number; to: number } & Extra;

const B = '.ph-body > *';
const show = (f: number, sel: string, at: number, i?: number | number[]): Op => ({ f, sel, i, do: 'show', at });
const enter = (f: number, sel: string, at: number, i?: number): Op => ({ f, sel, i, do: 'enter', at });
const gone = (f: number, sel: string, i?: number | number[], at = -1): Op => ({ f, sel, i, do: 'gone', at });
const text = (f: number, sel: string, at: number, v: string, i?: number): Op => ({ f, sel, i, do: 'text', at, v });
const html = (f: number, sel: string, at: number, v: string, i?: number): Op => ({ f, sel, i, do: 'html', at, v });
const cls = (f: number, sel: string, at: number, add: string, rm?: string, i?: number): Op[] => [
  ...(rm ? [{ f, sel, i, do: 'rm', at, v: rm } as Op] : []), ...(add ? [{ f, sel, i, do: 'add', at, v: add } as Op] : [])];
const hl = (f: number, sel: string, at: number, dur = 50, i?: number): Op => ({ f, sel, i, do: 'hl', at, dur });
const press = (f: number, sel: string, at: number, i?: number): Op => ({ f, sel, i, do: 'press', at });
const count = (f: number, sel: string, at: number, i?: number, dur = 22): Op => ({ f, sel, i, do: 'count', at, from: 0, dur });
const type = (f: number, sel: string, at: number, dur: number, v?: string, i?: number): Op => ({ f, sel, i, do: 'type', at, dur, v });
const go = (f: number, sel: string, at: number, i?: number): Cur => ({ f, sel, i, at, ax: 0.97, ay: 1.08 });
const click = (f: number, sel: string, at: number, i?: number): Cur => ({ f, sel, i, at, click: true });
const tap = (f: number, sel: string, at: number, i?: number): Tap => ({ f, sel, i, at });
const range = (a: number, b: number) => Array.from({ length: b - a }, (_, k) => a + k);

const blocks: Block[] = [];
type Made = Omit<Shot, 'dur'> & { x?: Extra };
function add(ids: string[], kind: Block['kind'], make?: (at: (id: string, frac?: number) => number, dur: number) => Made | Extra) {
  const from = sec(ids[0]);
  const next = CLIPS[CLIPS.findIndex((c) => c.id === ids[ids.length - 1]) + 1];
  const to = next ? next.from : C[ids[ids.length - 1]].to + 0.7;
  const at = (id: string, frac = 0) => Math.round((sec(id, frac) - from) * FPS);
  const dur = Math.round((to - from) * FPS);
  const m = make?.(at, dur);
  if (m && 'figs' in m) { const { x, ...shot } = m as Made; blocks.push({ ids, kind, from, to, shot: { ...shot, dur }, ...(x ?? {}) }); }
  else blocks.push({ ids, kind, from, to, ...((m as Extra) ?? {}) });
}

// 收件匣改成陳媽媽問試聽與分期的對話
const inboxSetup = (f: number): Op[] => [
  html(f, '.ib-i:nth-child(1) b', -1, '陳媽媽 <span class="idt nw">新朋友</span>'), text(f, '.ib-i:nth-child(1) .tag', -1, '問班・分期'),
  text(f, '.ib-i:nth-child(1) small', -1, '可以分期付款嗎？'), text(f, '.ib-i:nth-child(1) em', -1, '剛剛'),
  html(f, '.ib-messages', -1, INBOX_MSGS), gone(f, '.draftbox'), gone(f, '.pz-menu'),
  text(f, '.banner', -1, 'AI 已轉真人・等待櫃台接手'), text(f, '.kv.pz .dd', -1, '已暫停 ▾'),
  html(f, '.ib-side .kv:nth-child(6) b', -1, '<span class="tag warn">問班・分期</span>'),
  html(f, '.ib-side .memo', -1, '想試聽國二理化，已預約 11/22（六）14:00<i>AI 摘要</i>'),
];
// 知識庫：只留文件本身，右側 AI 試問改成問試聽
const kbSetup = (f: number): Op[] => [
  gone(f, '.kb-ai .q', 1), gone(f, '.kb-ai .a', 1), gone(f, '.kb-ai .src', 1), gone(f, '.kb-ai .btn'), gone(f, '.doc .caret'),
  gone(f, '.doc .h.new'), gone(f, '.doc .typing'),
  text(f, '.kb-ai .q', -1, '這週六能試聽嗎？', 0),
  text(f, '.kb-ai .a', -1, '可以！週六 14:00–16:00 板橋分校有國二理化試聽，目前還有 2 個名額。', 0),
  text(f, '.kb-ai .src', -1, '引用：國二理化 › 上課時間、試聽', 0),
];

// ── 開場 ──
add(['A1', 'A2'], 'scene', () => ({ scene: 'hub' }));
// ── 問班：家長 22:00 問試聽 → AI 回時段 → 預約 ──
add(['A3', 'A4'], 'demo', (at) => ({
  figs: [PARENT_CHAT], area: [40, 96, 1020, 930], max: 1.42,
  views: [{ at: 0, show: [0] }],
  x: { kw: [
    { at: at('A3', 0.5), out: at('A4', 0), x: 1020, y: 330, w: 700, title: '晚上 10 點', sub: '櫃台下班了，家長還在問', icon: 'clock' },
    { at: at('A4', 0.04), x: 1020, y: 330, w: 700, title: 'AI 馬上回覆', sub: '看到時段，直接約好試聽', icon: 'bolt' },
  ] },
  ops: [enter(0, B, at('A3', 0.55), 0), enter(0, B, at('A4', 0.04), 1), enter(0, B, at('A4', 0.12), 2),
    ...cls(0, '.quick span', at('A4', 0.56), 'on', '', 1), enter(0, B, at('A4', 0.62), 3), enter(0, B, at('A4', 0.78), 4),
    enter(0, B, 99999, 5), enter(0, B, 99999, 6), hl(0, '.fx-b b', at('A4', 0.86), 40)],
  taps: [tap(0, '.quick span', at('A4', 0.55), 1)],
}));
// ── 設定 AI 回覆時段 → 知識庫 → 試問 ──
add(['A5', 'A6'], 'demo', (at) => ({
  figs: [['ai-service', 2], ['ai-service', 1]], area: AREA,
  views: [{ at: 0, show: [0] }, { at: at('A5', 0.55), show: [1] }],
  ops: [
    ...cls(0, '.rad', -1, '', 'on', 1), ...cls(0, '.rad', -1, 'on', '', 0), ...cls(0, '.rad', at('A5', 0.16), '', 'on', 0), ...cls(0, '.rad', at('A5', 0.16), 'on', '', 1),
    hl(0, '.rad', at('A5', 0.18), 40, 1), ...range(0, 6).map((k): Op => ({ f: 0, sel: '.wk-r .hm', i: k, do: 'grow', at: at('A5', 0.2) + k * 2, dur: 14 })),
    ...kbSetup(1), show(1, '.kb-ai .q', at('A6', 0.02), 0), show(1, '.kb-ai .a', at('A6', 0.2), 0), type(1, '.kb-ai .a', at('A6', 0.2), 26, undefined, 0), show(1, '.kb-ai .src', at('A6', 0.75), 0),
    hl(1, '.doc > p', at('A5', 0.66), 22, 1), hl(1, '.doc > p', at('A5', 0.8), 24, 3),
    hl(1, '.doc > p', at('A6', 0.3), 60, 1), hl(1, '.kb-ai .a', at('A6', 0.55), 60, 0),
  ],
  cur: [click(0, '.rad', at('A5', 0.16), 1), go(1, '.doc > p', at('A5', 0.66), 1), go(1, '.doc > p', at('A5', 0.8), 3)],
}));
// ── 家長問分期 → AI 轉真人 → 收件匣 ──
add(['A7', 'A8', 'A9'], 'demo', (at) => ({
  figs: [PARENT_CHAT, ['inbox', 0]], area: AREA, max: 1.42,
  views: [{ at: 0, show: [0] }, { at: at('A8', 0.5), show: [0, 1], focus: 1 }, { at: at('A9', 0), show: [1] }],
  ops: [
    ...range(0, 5).map((k) => enter(0, B, -1, k)), gone(0, '.quick'), enter(0, B, at('A7', 0.55), 5), enter(0, B, at('A8', 0.12), 6),
    ...inboxSetup(1), ...cls(1, '.ib-i', -1, '', 'on', 0), show(1, '.ib-i', at('A8', 0.6), 0), hl(1, '.ib-i', at('A8', 0.66), 30, 0),
    show(1, '.ib-chat', at('A9', 0.1)), ...cls(1, '.ib-i', at('A9', 0.08), 'on', '', 0),
    hl(1, '.k-cls', at('A9', 0.3), 22), hl(1, '.k-trial', at('A9', 0.4), 26), hl(1, '.k-pay', at('A9', 0.6), 26),
  ],
  cur: [click(1, '.ib-i', at('A9', 0.08), 0), go(1, '.k-cls', at('A9', 0.3)), go(1, '.k-trial', at('A9', 0.42)), go(1, '.k-pay', at('A9', 0.62)), click(1, '.composer2 .ph', at('A9', 0.86))],
}));

// ── 招生來源 ──
add(['B1'], 'scene', () => ({ scene: 'adflyer' }));
add(['B2'], 'scene', () => ({ scene: 'sources' }));
add(['B3', 'B4'], 'demo', (at) => ({
  figs: [['links', 0], ['friends', 0]], area: AREA, max: 1.5,
  views: [{ at: 0, show: [0, 1], focus: 0 }, { at: at('B3', 0.5), show: [0, 1], focus: 1 }, { at: at('B4', 0), show: [0, 1], focus: 0 }],
  ops: [
    enter(0, B, at('B3', 0.06), 0), enter(0, B, at('B3', 0.2), 1), enter(0, B, at('B4', 0.12), 2), enter(0, B, at('B4', 0.45), 3), enter(0, B, 99999, 4), enter(0, B, 99999, 5),
    hl(0, '.msg.wel b', at('B4', 0.6), 40), hl(0, '.quick', at('B4', 0.75), 30),
    text(1, '.tb tr:nth-child(2) td', -1, '11/24 19:02', 0), text(1, '.tb tr:nth-child(2) td b', -1, '許媽媽'),
    text(1, '.tb tr:nth-child(2) .srcb', -1, '傳單・小高一試聽班'), ...cls(1, '.tb tr:nth-child(2) .srcb', -1, 'flyer', 'meta'), text(1, '.tb tr:nth-child(2) .stg2', -1, '只加好友'),
    show(1, '.tb tr', at('B3', 0.6), 1), hl(1, '.tb tr:nth-child(2) .srcb', at('B3', 0.7), 40),
  ],
}));
add(['B5'], 'scene', () => ({ scene: 'cost' }));
// ── 招生 CRM ──
add(['B6', 'B7'], 'demo', (at) => ({
  figs: [['followup', 0]], area: AREA, views: [{ at: 0, show: [0] }],
  x: { scene: 'missed', sceneSpan: [0, at('B7', 0)] },
  ops: [...range(0, 6).map((k) => count(0, '.pp b', at('B7', 0) + 4 + k * 3, k)), hl(0, '.fu-h', at('B7', 0.5), 20), hl(0, '.fu-r', at('B7', 0.62), 40, 0)],
  cur: [go(0, '.fu-h', at('B7', 0.48)), click(0, '.fu-r', at('B7', 0.66), 0)],
}));
add(['B8'], 'demo', (at) => ({
  figs: [['pipeline', 1]], area: AREA, views: [{ at: 0, show: [0] }],
  ops: [...range(0, 8).map((k) => show(0, '.ffx b', 4 + k * 2, k)), ...[0, 1, 2].map((k) => show(0, '.cares span', at('B8', 0.35) + k * 4, k)), hl(0, '.cares', at('B8', 0.5), 40), hl(0, '.draft', at('B8', 0.75), 30)],
}));
add(['B9'], 'demo', (at) => ({
  figs: [['pipeline', 0]], area: AREA, views: [{ at: 0, show: [0] }],
  ops: [hl(0, '.kanban', at('B9', 0.05), 40), hl(0, '.col', at('B9', 0.42), 30, 1), hl(0, '.col', at('B9', 0.6), 30, 2), hl(0, '.col', at('B9', 0.8), 40, 3)],
  cur: [go(0, '.col', at('B9', 0.22), 0), go(0, '.col', at('B9', 0.42), 1), go(0, '.col', at('B9', 0.6), 2), go(0, '.col', at('B9', 0.8), 3)],
}));

// ── 學生與家長 ──
add(['B10'], 'demo', (at) => ({
  figs: [['students', 1], ['students', 0]], area: AREA_F, max: 1.45,
  views: [{ at: 0, show: [0, 1], focus: 0 }, { at: at('B10', 0.74), show: [0, 1], focus: 1 }],
  ops: [{ f: 1, sel: '.bind tr', i: 1, do: 'show', at: at('B10', 0.76) }, hl(1, '.bind tr', at('B10', 0.8), 40, 1),...range(0, 6).map((k): Op => ({ f: 0, sel: '.otp i', i: k, do: 'type', at: at('B10', 0.3) + k * 4, dur: 2 })), press(0, '.lf-btn', at('B10', 0.62)),
    show(0, '.ok-card', at('B10', 0.7), 0), gone(0, '.ok-card', 1), gone(0, '.lf-link')],
  taps: [tap(0, '.otp', at('B10', 0.3)), tap(0, '.lf-btn', at('B10', 0.62))],
}));
add(['B11'], 'demo', (at) => ({
  figs: [['students', 0]], area: AREA, views: [{ at: 0, show: [0] }],
  ops: [hl(0, '.bind', at('B11', 0.12), 60), hl(0, '.tabs i', at('B11', 0.46), 30, 1)],
  cur: [go(0, '.bind tr', at('B11', 0.14), 1), go(0, '.bind tr', at('B11', 0.28), 2), click(0, '.tabs i', at('B11', 0.46), 1)],
  x: { scene: 'calendar', sceneSpan: [at('B11', 0.6), 99999] },
}));
add(['B12'], 'demo', (at) => ({
  figs: [['grades', 0], ['grades', 1]], area: AREA, views: [{ at: 0, show: [0, 1], focus: 0 }, { at: at('B12', 0.45), show: [0, 1], focus: 1 }],
  ops: [gone(0, '.rule'), ...([['88', 0], ['93', 1], ['60', 2], ['81', 3]] as const).map(([v, i], n): Op => type(0, '.tb .edit', at('B12', 0.08) + n * 4, 3, v, i)),
    { f: 0, sel: '.tb .edit', do: 'css', at: at('B12', 0.08), v: 'background:#e3f2e8' },
    { f: 1, sel: '.spark circle', do: 'css', at: -1, v: 'visibility:hidden' }, { f: 1, sel: '.spark circle', do: 'css', at: at('B12', 0.6), v: 'visibility:visible' },
    { f: 1, sel: '.spk-l span', i: 3, do: 'show', at: at('B12', 0.6) }, hl(1, '.spark', at('B12', 0.62), 40), hl(1, '.hw', at('B12', 0.8), 30, 0)],
  cur: [click(0, '.pg-h .btn.ghost', at('B12', 0.05), 0)],
}));
add(['B13'], 'demo', (at) => ({
  figs: [['notices', 0], ['notices', 1]], area: AREA, views: [{ at: 0, show: [0, 1], focus: 0 }, { at: at('B13', 0.78), show: [0, 1], focus: 1 }],
  ops: [type(0, '.ailine b', at('B13', 0.05), 20), press(0, '.ailine .btn', at('B13', 0.3)), ...[0, 1, 2, 3, 4].map((k) => show(0, '.fl .in', at('B13', 0.34) + k * 3, k)),
    hl(0, '.fl', at('B13', 0.62), 30, 1), show(1, '.flex', at('B13', 0.82)), gone(1, '.msg')],
  cur: [click(0, '.ailine .btn', at('B13', 0.3)), go(0, '.fl .in', at('B13', 0.62), 1)],
}));

// ── 出缺勤與日常行政 ──
add(['B14'], 'demo', (at) => ({
  figs: [['classes', 0]], area: AREA, views: [{ at: 0, show: [0] }],
  ops: [gone(0, '.exp-menu'), hl(0, '.cls-info > div', at('B14', 0.25), 12, 0), hl(0, '.cls-info > div', at('B14', 0.38), 12, 3), hl(0, '.cls-info > div', at('B14', 0.52), 12, 2), hl(0, '.roster', at('B14', 0.68), 40)],
  cur: [go(0, '.cls-info > div', at('B14', 0.25), 0), go(0, '.cls-info > div', at('B14', 0.38), 3), go(0, '.cls-info > div', at('B14', 0.52), 2), go(0, '.roster tr', at('B14', 0.7), 1)],
}));
add(['B15'], 'demo', (at) => ({
  figs: [['attendance', 1], ['attendance', 0]], area: AREA, views: [{ at: 0, show: [0, 1], focus: 0 }, { at: at('B15', 0.5), show: [0, 1], focus: 1 }],
  ops: [enter(0, B, at('B15', 0.05), 0), enter(0, B, at('B15', 0.2), 1), enter(0, B, 99999, 2), enter(0, B, 99999, 3), enter(0, B, 99999, 4), enter(0, B, 99999, 5),
    text(1, '.attt tr:nth-child(4) .st', -1, '未到應到時間'), ...cls(1, '.attt tr:nth-child(4) .st', -1, '', 'warn'),
    { f: 1, sel: '.attt tr:nth-child(4) .eta, .attt tr:nth-child(4) td:nth-child(2) small', do: 'show', at: at('B15', 0.6) },
    text(1, '.attt tr:nth-child(4) .st', at('B15', 0.6), '晚到中'), ...cls(1, '.attt tr:nth-child(4) .st', at('B15', 0.6), 'warn'), hl(1, '.attt tr:nth-child(4)', at('B15', 0.62), 50)],
}));
add(['B16'], 'demo', (at) => ({
  figs: [['attendance', 2], ['attendance', 3]], area: AREA, views: [{ at: 0, show: [0, 1], focus: 0 }, { at: at('B16', 0.55), show: [0, 1], focus: 1 }],
  ops: [text(0, '.ap-li i', at('B16', 0.3), '已到 19:18', 1), ...cls(0, '.ap-li i', at('B16', 0.3), 'ok', 'lvq', 1), hl(0, '.ap-li', at('B16', 0.32), 26, 1),
    show(1, '.push', at('B16', 0.6)), hl(1, '.push', at('B16', 0.66), 40), gone(1, '.lock-note')],
  taps: [tap(0, '.scan-box', at('B16', 0.22))],
}));
add(['B17'], 'demo', (at) => ({
  figs: [['leave', 1], ['leave', 3], ['leave', 0]], area: AREA,
  views: [{ at: 0, show: [0, 1], focus: 0 }, { at: at('B17', 0.32), show: [0, 1], focus: 1 }, { at: at('B17', 0.68), show: [2] }],
  ops: [enter(0, B, at('B17', 0.04), 0), enter(0, B, at('B17', 0.16), 1), enter(0, B, at('B17', 0.26), 2), gone(0, B, 3),
    show(1, B, at('B17', 0.36), 0), press(1, '.fx-btn', at('B17', 0.5), 0), show(1, B, at('B17', 0.54), 1), show(1, B, at('B17', 0.6), 2),
    text(2, '.tb tr:nth-child(4) .tag', at('B17', 0.74), '已登記出缺勤'), ...cls(2, '.tb tr:nth-child(4) .tag', at('B17', 0.74), 'ok', 'warn'), hl(2, '.tb tr:nth-child(4)', at('B17', 0.76), 40)],
  taps: [tap(1, '.fx-btn', at('B17', 0.5), 0)],
}));
add(['B18'], 'demo', (at) => ({
  figs: [['makeup', 1], ['makeup', 0]], area: AREA, max: 1.45,
  views: [{ at: 0, show: [0, 1], focus: 1 }, { at: at('B18', 0.26), show: [0, 1], focus: 0 }],
  ops: [hl(1, '.mode.on', at('B18', 0.04), 22, 0), hl(1, '.mode.on', at('B18', 0.13), 26, 1),...cls(0, '.mk-opt.on', -1, '', 'on'), ...cls(0, '.mk-opt', at('B18', 0.35), 'on', '', 0), hl(0, '.mk-opt', at('B18', 0.3), 20, 1),
    press(0, '.bk-btn', at('B18', 0.6)), text(0, '.bk-btn', at('B18', 0.63), '✓ 已安排・11/22（六）14:00')],
  taps: [tap(0, '.mk-opt', at('B18', 0.35), 0), tap(0, '.bk-btn', at('B18', 0.6))],
  cur: [go(1, '.mode.on', at('B18', 0.04), 0), go(1, '.mode.on', at('B18', 0.13), 1)],
}));

// ── 續班與經營管理 ──
add(['B19'], 'scene', () => ({ scene: 'termcheck' }));
add(['B20'], 'demo', (at) => ({
  figs: [['renewal', 0], ['renewal', 1]], area: AREA, views: [{ at: 0, show: [0] }, { at: at('B20', 0.22), show: [0, 1], focus: 1 }, { at: at('B20', 0.62), show: [0, 1], focus: 0 }],
  ops: [text(0, '.tb tr:nth-child(2) .tag', -1, '未回覆'), ...cls(0, '.tb tr:nth-child(2) .tag', -1, 'bad', 'ok'), press(0, '.pg-h .btn', at('B20', 0.08)),
    enter(1, B, at('B20', 0.26), 0), enter(1, B, 99999, 1), enter(1, B, 99999, 2), press(1, '.fx-btn', at('B20', 0.48), 0),
    text(0, '.tb tr:nth-child(2) .tag', at('B20', 0.66), '已確認'), ...cls(0, '.tb tr:nth-child(2) .tag', at('B20', 0.66), 'ok', 'bad'), text(0, '.kpis3 b', at('B20', 0.66), '49', 0),
    hl(0, '.tb tr:nth-child(2)', at('B20', 0.68), 40)],
  cur: [click(0, '.pg-h .btn', at('B20', 0.08))],
  taps: [tap(1, '.fx-btn', at('B20', 0.48), 0)],
}));
add(['B21'], 'demo', (at) => ({
  figs: [['retention', 0]], area: AREA, views: [{ at: 0, show: [0] }],
  ops: [hl(0, '.rk-r .sig', at('B21', 0.15), 40, 0), hl(0, '.rk-r .sig', at('B21', 0.35), 30, 3), hl(0, '.rk-r', at('B21', 0.6), 20, 0),
    press(0, '.rk-r .btn', at('B21', 0.78), 0), text(0, '.rk-r .btn', at('B21', 0.8), '林老師 處理中', 0),
    { f: 0, sel: '.rk-r .btn', i: 0, do: 'css', at: at('B21', 0.8), v: 'background:#f8e4ee;color:#a8326e;border-color:transparent' }],
  cur: [click(0, '.rk-r .btn', at('B21', 0.78), 0)],
  x: { toast: { at: at('B21', 0.3), title: '流失預警：林○宇', sub: '近 3 週缺課 2 次・數學小考 −12 分' } },
}));
add(['B22'], 'demo', (at) => ({
  figs: [['branches', 0]], area: AREA,
  views: [{ at: 0, show: [0] }],
  x: { scene: 'branchscope', sceneSpan: [at('B22', 0.56), 99999] },
  ops: [hl(0, '.tb', at('B22', 0.12), 20), press(0, '.pool-r .sel', at('B22', 0.3), 0), html(0, '.pool-r .sel', at('B22', 0.33), '<span class="br-b ty">桃園</span>', 0), text(0, '.pool b', at('B22', 0.33), '待分派 1'),
    hl(0, '.pool', at('B22', 0.4), 30)],
  cur: [click(0, '.pool-r .sel', at('B22', 0.3), 0)],
}));

// ── 資安、導入、結尾 ──
add(['B23'], 'scene', () => ({ scene: 'security' }));
add(['B24'], 'scene', () => ({ scene: 'import' }));
add(['B25'], 'scene', () => ({ scene: 'cta' }));

export const BLOCKS = blocks;

// 人像圓框：small＝右下小圓、big＝左側大圓、off＝隱藏
export type FaceMode = 'off' | 'small' | 'big' | 'center' | 'top';
const FACE: [string, FaceMode][] = [['B1', 'small'], ['B6', 'small'], ['B10', 'small'], ['B19', 'small'], ['B23', 'big'], ['B24', 'big'], ['B25', 'big']];
export const faceAt = (t: number): FaceMode => {
  // 開場兩句：人像從第一格就在上方中央（小圓），同時播多對多動畫；第二句一講完就收掉（錄影裡講完就轉頭了）
  if (t < C['A2'].cues[C['A2'].cues.length - 1].to - 0.45) return 'top';
  for (const [id, m] of FACE) if (t >= C[id].from - 0.2 && t < C[id].to + 0.1) return id === 'B25' && t > sec('B25', 0.5) ? 'small' : m;
  return 'off';
};
