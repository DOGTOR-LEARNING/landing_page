// 口白版的插圖動畫與關鍵字卡：沒有對應平台畫面、或只是要講一個概念時，用動畫說明，不拿頁面湊。
// 全部以影格決定（確定性），停住時位置取整數像素，避免文字抖動。
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';
import { INK, MUTED, Pillar } from '../data/story';
import { LOGO_COLORS, logoPaths } from '../brand/logo-paths';

export const SANS = '"Noto Sans TC","PingFang TC",sans-serif';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.25, 0.8, 0.25, 1);
const back = Easing.bezier(0.34, 1.45, 0.64, 1);
const inOut = Easing.bezier(0.45, 0, 0.2, 1);
export const k = (f: number, a: number, d = 14) => ease(interpolate(f, [a, a + d], [0, 1], clamp));
const kb = (f: number, a: number, d = 16) => back(interpolate(f, [a, a + d], [0, 1], clamp));
const lin = (f: number, a: number, d: number) => interpolate(f, [a, a + d], [0, 1], clamp);
const px = (v: number) => Math.round(v);
// 進場：淡入＋位移；完成後不留 transform（避免次像素抖動）
export const rise = (t: number, dy = 30, dx = 0): React.CSSProperties => ({ opacity: Math.min(1, t * 1.4), transform: t >= 1 ? undefined : `translate(${px((1 - t) * dx)}px, ${px((1 - t) * dy)}px)` });
const pop = (t: number): React.CSSProperties => ({ opacity: Math.min(1, t * 2), transform: t >= 1 ? undefined : `scale(${0.6 + 0.4 * t})` });
const card: React.CSSProperties = { background: '#fff', borderRadius: 22, boxShadow: '0 24px 50px -30px rgba(20,40,60,.45)' };

export type SceneProps = { f: number; dur: number; p: Pillar; at: (frac: number) => number };

// ── 關鍵字卡：一句大字＋一行小字，從側邊滑入 ──
export const KeyCard: React.FC<{ f: number; a: number; x: number; y: number; w?: number; p: Pillar; title: string; sub?: string; icon?: React.ReactNode; out?: number }> = ({ f, a, x, y, w = 560, p, title, sub, icon, out }) => {
  const t = k(f, a, 16);
  const o = out !== undefined ? 1 - lin(f, out, 8) : 1;
  if (t <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontFamily: SANS, ...rise(t, 0, 50), opacity: Math.min(1, t * 1.4) * o }}>
      <div style={{ ...card, padding: '30px 36px', borderLeft: `10px solid ${p.pc}`, display: 'flex', gap: 24, alignItems: 'center' }}>
        {icon && <div style={{ flex: 'none' }}>{icon}</div>}
        <div>
          <div style={{ fontSize: 50, fontWeight: 800, color: INK, lineHeight: 1.22 }}>{title}</div>
          {sub && <div style={{ fontSize: 27, color: MUTED, marginTop: 10, lineHeight: 1.4 }}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};

// 時鐘圖示：指針轉到 22:00
export const Clock: React.FC<{ f: number; a: number; c: string; size?: number }> = ({ f, a, c, size = 110 }) => {
  const t = inOut(lin(f, a, 26));
  const hr = (180 + (300 - 180) * t) * (Math.PI / 180) - Math.PI / 2; // 18:00 → 22:00
  const mn = (t * 4 * 360) * (Math.PI / 180) - Math.PI / 2;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="44" fill="#fff" stroke={c} strokeWidth="7" />
      {[...Array(12)].map((_, i) => { const r = (i * 30 * Math.PI) / 180; return <line key={i} x1={50 + 34 * Math.cos(r)} y1={50 + 34 * Math.sin(r)} x2={50 + 38 * Math.cos(r)} y2={50 + 38 * Math.sin(r)} stroke="#c3cdd2" strokeWidth="3" />; })}
      <line x1="50" y1="50" x2={50 + 21 * Math.cos(hr)} y2={50 + 21 * Math.sin(hr)} stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <line x1="50" y1="50" x2={50 + 31 * Math.cos(mn)} y2={50 + 31 * Math.sin(mn)} stroke={c} strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="5" fill={INK} />
    </svg>
  );
};
export const Bolt: React.FC<{ c: string }> = ({ c }) => (
  <svg width="104" height="104" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill={c} /><path d="M56 16 L28 56 H48 L42 84 L72 42 H52 Z" fill="#fff" /></svg>
);


// 線條圖示（不用 emoji，避免字型差異）
const GLYPH: Record<string, string> = {
  doc: 'M30 18 H58 L72 32 V82 H30 Z M58 18 V32 H72 M40 48 H62 M40 60 H62 M40 72 H54',
  mega: 'M24 44 V60 H36 L66 76 V28 L36 44 Z M36 60 L42 78 H50 L46 62 M74 42 Q82 52 74 62',
  globe: 'M50 20 A30 30 0 1 0 50.1 20 Z M20 50 H80 M50 20 Q34 50 50 80 M50 20 Q66 50 50 80',
  db: 'M26 30 Q50 18 74 30 V70 Q50 82 26 70 Z M26 30 Q50 42 74 30 M26 50 Q50 62 74 50',
  sheet: 'M26 22 H74 V78 H26 Z M26 40 H74 M26 59 H74 M44 22 V78',
  photo: 'M22 34 H36 L42 26 H58 L64 34 H78 V76 H22 Z M50 42 A12 12 0 1 0 50.1 42 Z',
};
export const Icon: React.FC<{ name: string; c: string; s?: number; bg?: string }> = ({ name, c, s = 96, bg }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill={bg ?? c + '1f'} />
    <path d={GLYPH[name]} fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

// 簡單的 LINE 綠色泡泡圖示
const LineIcon: React.FC<{ s?: number }> = ({ s = 84 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="#06C755" />
    <path d="M50 22 C28 22 14 35 14 50 C14 63 25 74 41 77 C43 78 43 80 43 82 L42 88 C42 90 44 91 46 90 C58 83 72 74 80 64 C84 59 86 55 86 50 C86 35 72 22 50 22 Z" fill="#fff" />
    <text x="50" y="57" textAnchor="middle" fontSize="20" fontWeight="800" fill="#06C755" fontFamily="Arial">LINE</text></svg>
);

// 假 QR Code：依格子順序長出來
const QR: React.FC<{ f: number; a: number; size: number; seed: number; c?: string }> = ({ f, a, size, seed, c = INK }) => {
  const n = 17, cell = size / n;
  const cells: React.ReactNode[] = [];
  let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const finder = (x: number, y: number) => x < 7 && y < 7 || x >= n - 7 && y < 7 || x < 7 && y >= n - 7;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let on: boolean;
    if (finder(x, y)) { const lx = x >= n - 7 ? x - (n - 7) : x, ly = y >= n - 7 ? y - (n - 7) : y; on = lx === 0 || ly === 0 || lx === 6 || ly === 6 || (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4); }
    else on = rnd() > 0.52;
    if (!on) continue;
    const d = (x + y) / (2 * n);
    const o = lin(f, a + d * 16, 4);
    if (o > 0) cells.push(<rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell + 0.4} height={cell + 0.4} fill={c} opacity={o} />);
  }
  return <svg width={size} height={size}>{cells}</svg>;
};

// ═════════ B1：家長是看到廣告，還是拿到傳單？ ═════════
export const AdOrFlyer: React.FC<SceneProps> = ({ f, p, at }) => {
  const tF = kb(f, 2, 20), tA = kb(f, 8, 20), tQ = kb(f, at(0.42), 14);
  const sway = (ph: number) => (tF >= 1 ? 0 : 0) + ph * 0; // 停住後不晃動
  const conv = inOut(lin(f, at(0.6), 22));
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      {/* 傳單 */}
      <div style={{ position: 'absolute', left: 250, top: 190, width: 420, height: 560, ...card, borderRadius: 10, background: '#fffaf0',
        transform: `translate(${px((1 - tF) * -260)}px, ${px((1 - tF) * 40)}px) rotate(${(-7 + sway(0)) * Math.min(1, tF) + (1 - tF) * -20}deg)`, opacity: Math.min(1, tF * 2), padding: 34, boxSizing: 'border-box' }}>
        <div style={{ background: '#e9573f', color: '#fff', fontSize: 30, fontWeight: 800, padding: '10px 18px', borderRadius: 8, display: 'inline-block' }}>免費試聽</div>
        <div style={{ fontSize: 58, fontWeight: 900, color: INK, marginTop: 20, lineHeight: 1.15 }}>小高一<br />試聽班</div>
        <div style={{ fontSize: 24, color: MUTED, marginTop: 14 }}>數學・英文・物理・化學</div>
        <div style={{ position: 'absolute', left: 34, bottom: 34, display: 'flex', gap: 18, alignItems: 'flex-end' }}>
          <div style={{ background: '#fff', padding: 8, borderRadius: 8 }}><QR f={f} a={10} size={130} seed={3} /></div>
          <div style={{ fontSize: 22, color: MUTED, lineHeight: 1.4 }}>掃描<br />加入 LINE</div>
        </div>
      </div>
      {/* 手機裡的廣告 */}
      <div style={{ position: 'absolute', left: 1080, top: 150, width: 330, height: 640, background: '#1b2a30', borderRadius: 46, padding: 14, boxSizing: 'border-box',
        transform: `translate(${px((1 - tA) * 260)}px, ${px((1 - tA) * 40)}px) rotate(${6 * Math.min(1, tA) + (1 - tA) * 18}deg)`, opacity: Math.min(1, tA * 2), boxShadow: '0 30px 60px -30px rgba(0,0,0,.55)' }}>
        <div style={{ width: '100%', height: '100%', background: '#fff', borderRadius: 34, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '30px 16px 12px' }}>
            <span style={{ width: 36, height: 36, borderRadius: 18, background: p.pc, color: '#fff', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>示</span>
            <div><div style={{ fontSize: 18, fontWeight: 700, color: INK }}>示範教育</div><div style={{ fontSize: 14, color: MUTED }}>贊助</div></div>
          </div>
          <div style={{ height: 300, background: 'linear-gradient(135deg,#4f7fd0,#7a5bd0)', color: '#fff', padding: 24, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
            <div style={{ fontSize: 22, opacity: 0.85 }}>12 月開課</div>
            <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.15 }}>國二<br />冬季班</div>
          </div>
          <div style={{ margin: 16, background: '#eef2f7', borderRadius: 10, padding: '14px 16px', fontSize: 20, fontWeight: 700, color: INK, display: 'flex', justifyContent: 'space-between' }}>加入 LINE 了解<span style={{ color: p.pc }}>›</span></div>
          {[0, 1].map((i) => <div key={i} style={{ margin: '12px 16px', height: 14, borderRadius: 7, background: '#eef2f4', width: i ? '60%' : '85%' }} />)}
        </div>
      </div>
      {/* 問號 */}
      <div style={{ position: 'absolute', left: 790, top: 300, width: 160, height: 160, borderRadius: 80, background: p.pc, color: '#fff', fontSize: 110, fontWeight: 900,
        display: 'flex', alignItems: 'center', justifyContent: 'center', ...pop(tQ), boxShadow: `0 20px 40px -18px ${p.pc}` }}>?</div>
      {/* 匯流到 LINE 好友 */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width="1920" height="1080">
        {[[560, 760], [1250, 790]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} Q ${(x + 870) / 2} ${y + 110} 870 ${835}`} fill="none" stroke={p.pc} strokeWidth="6" strokeDasharray="14 12" pathLength={1}
            style={{ strokeDasharray: `${conv} 1`, opacity: conv > 0 ? 1 : 0 }} />
        ))}
      </svg>
      <div style={{ position: 'absolute', left: 770, top: 800, display: 'flex', alignItems: 'center', gap: 16, ...card, padding: '14px 26px 14px 16px', ...rise(k(f, at(0.72), 14), 20) }}>
        <LineIcon s={62} /><div><div style={{ fontSize: 30, fontWeight: 800, color: INK }}>陳媽媽 加入好友</div><div style={{ fontSize: 21, color: MUTED }}>從哪裡來的？</div></div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════ B2：每個招生來源，各自的連結或 QR Code ═════════
const SOURCES = [
  { icon: 'doc', name: '傳單・國中校門', link: 'go.補教平台.tw/c/flyer-hq-sci', qr: true },
  { icon: 'mega', name: 'Meta 廣告・國二冬季班', link: 'go.補教平台.tw/c/meta-bq-math', qr: false },
  { icon: 'globe', name: '官網「加入 LINE」', link: 'go.補教平台.tw/c/website', qr: false },
];
export const SourcesQR: React.FC<SceneProps> = ({ f, p, at }) => (
  <AbsoluteFill style={{ fontFamily: SANS }}>
    <div style={{ position: 'absolute', left: 130, top: 150, display: 'flex', gap: 40 }}>
      {SOURCES.map((s, i) => {
        const a = 2 + i * 7;
        const tl = lin(f, at(0.28) + i * 8, 18);
        const shown = Math.round(s.link.length * tl);
        return (
          <div key={i} style={{ width: 500, height: 560, ...card, padding: 34, boxSizing: 'border-box', ...rise(k(f, a, 16), 40), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Icon name={s.icon} c={p.pc} s={110} />
            <div style={{ fontSize: 34, fontWeight: 800, color: INK, marginTop: 10 }}>{s.name}</div>
            <div style={{ marginTop: 26, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {s.qr ? <QR f={f} a={at(0.5) + i * 4} size={210} seed={i + 7} /> : (
                <div style={{ width: 300, height: 74, borderRadius: 37, background: p.pc, color: '#fff', fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', ...pop(kb(f, at(0.5) + i * 4, 14)) }}>加入 LINE</div>
              )}
            </div>
            <div style={{ marginTop: 26, width: '100%', background: p.ps, color: p.pc, borderRadius: 12, padding: '14px 16px', fontSize: 22, fontWeight: 700, boxSizing: 'border-box', minHeight: 58, fontFamily: '"Noto Sans TC",monospace', opacity: tl > 0 ? 1 : 0 }}>
              {s.link.slice(0, shown)}
            </div>
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);

// ═════════ B5：哪個管道真的有人報名、招到一位學生要花多少錢 ═════════
const ROI = [
  { name: 'Meta 廣告・國二冬季', spend: 100000, enroll: 12, cpa: 8333 },
  { name: '傳單・國中校門', spend: 12000, enroll: 6, cpa: 2000 },
  { name: '同學介紹', spend: 0, enroll: 9, cpa: 0 },
  { name: '官網', spend: 0, enroll: 3, cpa: 0 },
];
export const CostChart: React.FC<SceneProps> = ({ f, p, at }) => {
  const maxE = 12;
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <div style={{ position: 'absolute', left: 150, top: 130, width: 1620, height: 760, ...card, padding: '44px 56px', boxSizing: 'border-box', ...rise(k(f, 0, 14), 30) }}>
        <div style={{ display: 'flex', fontSize: 26, color: MUTED, fontWeight: 700, paddingBottom: 18, borderBottom: '2px solid #eef2f1' }}>
          <div style={{ width: 380 }}>招生來源</div><div style={{ flex: 1 }}>報名人數</div><div style={{ width: 330, textAlign: 'right' }}>招到一位學生花費</div>
        </div>
        {ROI.map((r, i) => {
          const a = 6 + i * 5;
          const tb = inOut(lin(f, a, 22));
          const tc = inOut(lin(f, at(0.45) + i * 5, 18));
          const best = i === 1;
          const hl = best ? k(f, at(0.7), 12) : 0;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', height: 132, borderBottom: '1px solid #f0f3f2', ...rise(k(f, a, 12), 16),
              background: hl ? `rgba(14,124,134,${0.08 * hl})` : undefined, borderRadius: 14, margin: '0 -16px', padding: '0 16px' }}>
              <div style={{ width: 380, fontSize: 34, fontWeight: 800, color: INK }}>{r.name}</div>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 18 }}>
                <div style={{ height: 40, borderRadius: 20, background: best ? p.pc : '#9fc7cb', width: px((r.enroll / maxE) * 560 * tb) }} />
                <div style={{ fontSize: 34, fontWeight: 800, color: INK, opacity: tb > 0.1 ? 1 : 0 }}>{Math.round(r.enroll * tb)} 位</div>
              </div>
              <div style={{ width: 330, textAlign: 'right', fontSize: 44, fontWeight: 900, color: best ? p.pc : INK, fontVariantNumeric: 'tabular-nums', opacity: tc > 0 ? 1 : 0.15 }}>
                {r.cpa ? `NT$${Math.round(r.cpa * tc).toLocaleString('en-US')}` : '免費'}
              </div>
              {best && <div style={{ marginLeft: 20, background: p.pc, color: '#fff', fontSize: 26, fontWeight: 800, borderRadius: 999, padding: '8px 18px', ...pop(kb(f, at(0.72), 14)) }}>最划算</div>}
            </div>
          );
        })}
        <div style={{ marginTop: 18, fontSize: 21, color: MUTED }}>數字為情境範例</div>
      </div>
    </AbsoluteFill>
  );
};

// ═════════ B6：有時候真的會漏掉後續那一次聯絡 ═════════
const STEPS6 = ['加 LINE 問班', '約好試聽', '來試聽了', '後續聯絡'];
export const MissedFollowup: React.FC<SceneProps> = ({ f, p, at }) => {
  const x0 = 170, gap = 400;
  const miss = at(0.55);
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <div style={{ position: 'absolute', left: x0 + 60, top: 470, height: 10, borderRadius: 5, background: '#d9dfe6', width: px(gap * 3 * inOut(lin(f, 2, at(0.5)))) }} />
      <div style={{ position: 'absolute', left: x0 + 60, top: 470, height: 10, borderRadius: 5, background: p.pc, width: px(gap * 2 * inOut(lin(f, 2, at(0.4)))) }} />
      {STEPS6.map((s, i) => {
        const a = 2 + (i * at(0.4)) / 2.2;
        const last = i === 3;
        const t = kb(f, a, 14);
        const shake = last && f > miss && f < miss + 14 ? Math.round(Math.sin((f - miss) * 1.6) * 8 * (1 - (f - miss) / 14)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + gap * i, top: 405, width: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', ...pop(t) }}>
            <div style={{ width: 140, height: 140, borderRadius: 70, background: last ? '#fff' : p.pc, border: last ? `8px dashed ${f > miss ? '#d64545' : '#b7c2cc'}` : 'none', boxSizing: 'border-box',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: last ? '#d64545' : '#fff', fontSize: 70, fontWeight: 900, transform: shake ? `translateX(${shake}px)` : undefined }}>
              {last ? (f > miss ? '✕' : '') : '✓'}
            </div>
            <div style={{ marginTop: 26, fontSize: 36, fontWeight: 800, color: last && f > miss ? '#d64545' : INK, whiteSpace: 'nowrap' }}>{s}</div>
          </div>
        );
      })}
      {/* 便利貼掉下去 */}
      {(() => {
        const a = at(0.55); const t = lin(f, a, 26);
        const fall = Easing.in(Easing.quad)(t);
        return (
          <div style={{ position: 'absolute', left: x0 + gap * 3 - 40, top: 150 + px(fall * 620), width: 230, height: 190, background: '#ffe680', boxShadow: '0 14px 26px -16px rgba(0,0,0,.4)', padding: 22, boxSizing: 'border-box',
            fontSize: 27, fontWeight: 700, color: '#5c4a00', lineHeight: 1.4, transform: `rotate(${4 + fall * 38}deg)`, opacity: (1 - lin(f, a + 18, 8)) * k(f, 6, 10) }}>記得回電<br />陳媽媽</div>
        );
      })()}
    </AbsoluteFill>
  );
};

// ═════════ B11 後半：出席履歷月曆 ═════════
// 11/1 是週六；週三、週五上課：5、7、12、14、19、21、26、28 號
const ABS: Record<number, 'leave' | 'miss' | 'ok'> = { 12: 'leave', 21: 'miss' };
export const AttendanceCal: React.FC<{ f: number; a: number; p: Pillar; x?: number; y?: number }> = ({ f, a, p, x = 150, y = 110 }) => {
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const first = 6;
  const classDay = (d: number) => [3, 5].includes((first + d - 1) % 7);
  const cls = days.filter(classDay);
  const tip = kb(f, a + 40, 12);
  const sweep = (d: number) => lin(f, a + 10 + cls.indexOf(d) * 3, 8);
  const stats = [{ n: '到班', v: 6, c: p.pc }, { n: '請假', v: 1, c: '#d08a1c' }, { n: '缺課', v: 1, c: '#d64545' }];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1620, fontFamily: SANS, display: 'flex', gap: 30 }}>
      <div style={{ width: 1150, ...card, padding: '30px 40px 26px', boxSizing: 'border-box', position: 'relative', ...rise(k(f, a, 12), 30) }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: INK }}>王小明・出席履歷</div><div style={{ fontSize: 28, color: MUTED }}>11 月</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 9, marginTop: 20 }}>
          {['日', '一', '二', '三', '四', '五', '六'].map((d) => <div key={d} style={{ textAlign: 'center', fontSize: 22, color: MUTED, fontWeight: 700 }}>{d}</div>)}
          {Array.from({ length: first }).map((_, i) => <div key={'e' + i} />)}
          {days.map((d) => {
            const st = ABS[d] ?? (classDay(d) ? 'ok' : null);
            const t = st ? kb(f, a + 10 + cls.indexOf(d) * 3, 10) : 0;
            const col = st === 'ok' ? p.pc : st === 'leave' ? '#d08a1c' : '#d64545';
            const on = st && sweep(d) > 0 && sweep(d) < 1;
            return (
              <div key={d} style={{ height: 76, borderRadius: 14, background: on ? p.ps : '#f5f7f8', position: 'relative', fontSize: 22, color: '#8a979c', padding: '6px 10px', boxSizing: 'border-box',
                boxShadow: d === 12 && tip > 0 ? `0 0 0 4px #d08a1c` : undefined }}>
                {d}
                {st && t > 0 && (
                  <div style={{ position: 'absolute', right: 10, bottom: 8, minWidth: 46, height: 46, borderRadius: 23, background: col, color: '#fff', fontSize: st === 'ok' ? 26 : 21, fontWeight: 800,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 8px', ...pop(t) }}>{st === 'ok' ? '✓' : st === 'leave' ? '請假' : '缺'}</div>
                )}
              </div>
            );
          })}
        </div>
        {/* 點開請假那天：來源與確認紀錄 */}
        {tip > 0 && (
          <div style={{ position: 'absolute', left: 300, top: 445, width: 420, background: INK, color: '#fff', borderRadius: 16, padding: '18px 22px', fontSize: 23, lineHeight: 1.5, boxShadow: '0 20px 40px -20px rgba(0,0,0,.5)', ...pop(tip) }}>
            <b style={{ fontSize: 26 }}>11/12（三）請假</b><br />學生在 LINE 提出・媽媽已確認<br /><span style={{ color: '#9fd6b4' }}>✓ 已自動登記出缺勤</span>
          </div>
        )}
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {stats.map((s, i) => (
          <div key={i} style={{ ...card, padding: '22px 28px', ...rise(k(f, a + 16 + i * 5, 12), 0, 40) }}>
            <div style={{ fontSize: 26, color: MUTED, fontWeight: 700 }}>{s.n}</div>
            <div style={{ fontSize: 66, fontWeight: 900, color: s.c, fontVariantNumeric: 'tabular-nums' }}>{Math.round(s.v * inOut(lin(f, a + 18 + i * 5, 24)))}<span style={{ fontSize: 30, color: MUTED, marginLeft: 6 }}>堂</span></div>
          </div>
        ))}
        <div style={{ ...card, padding: '20px 28px', background: p.pc, color: '#fff', ...rise(k(f, a + 34, 12), 0, 40) }}>
          <div style={{ fontSize: 24, opacity: 0.85 }}>本月出席率</div><div style={{ fontSize: 60, fontWeight: 900 }}>{Math.round(75 * inOut(lin(f, a + 34, 24)))}%</div>
        </div>
      </div>
    </div>
  );
};

// ═════════ B22 後半：各分校依權限只看自己的資料 ═════════
export const BranchScope: React.FC<{ f: number; a: number; p: Pillar }> = ({ f, a, p }) => {
  const br = [{ n: '板橋分校', x: 330 }, { n: '本部', x: 810 }, { n: '桃園分校', x: 1290 }];
  const hq = { x: 810, y: 190 };
  const tl = inOut(lin(f, a + 6, 18));
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width="1920" height="1080">
        {br.map((b, i) => <path key={i} d={`M${hq.x + 150} ${hq.y + 120} C ${hq.x + 150} ${hq.y + 210}, ${b.x + 150} ${hq.y + 190}, ${b.x + 150} 470`} fill="none" stroke={p.pc} strokeWidth="5" pathLength={1} style={{ strokeDasharray: `${tl} 1` }} opacity={0.55} />)}
      </svg>
      <div style={{ position: 'absolute', left: hq.x, top: hq.y, width: 300, height: 120, ...card, background: p.pc, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...pop(kb(f, a, 14)) }}>
        <div style={{ fontSize: 40, fontWeight: 900 }}>總部</div><div style={{ fontSize: 22, opacity: 0.85 }}>看全部分校</div>
      </div>
      {br.map((b, i) => {
        const t = kb(f, a + 14 + i * 4, 14);
        const lock = kb(f, a + 36 + i * 4, 12);
        return (
          <div key={i} style={{ position: 'absolute', left: b.x, top: 470, width: 300, ...card, padding: '24px 26px', boxSizing: 'border-box', ...pop(t) }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ fontSize: 34, fontWeight: 900, color: INK }}>{b.n}</div>
              <svg width="34" height="38" viewBox="0 0 34 38" style={{ marginLeft: 'auto', ...pop(lock) }}><rect x="3" y="16" width="28" height="20" rx="5" fill={p.pc} /><path d="M9 16 V11 a8 8 0 0 1 16 0 V16" stroke={p.pc} strokeWidth="4.5" fill="none" /></svg>
            </div>
            {[0, 1, 2].map((r) => <div key={r} style={{ marginTop: 14, height: 18, borderRadius: 9, background: r === 0 ? p.ps : '#eef2f4', width: ['90%', '70%', '80%'][r] }} />)}
            <div style={{ marginTop: 16, fontSize: 22, color: p.pc, fontWeight: 700, opacity: lock }}>只看自己負責的資料</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ═════════ B23：資安評估徽章 ═════════
const SEC_PTS = ['全程加密', '分校、角色分權', '查看都有紀錄', 'AI 只拿必要資料'];
export const Security: React.FC<SceneProps> = ({ f, p, at }) => {
  const b1 = kb(f, 4, 18), b2 = kb(f, 12, 18);
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <div style={{ position: 'absolute', left: 820, top: 120, fontSize: 30, fontWeight: 800, color: '#214E83', ...rise(k(f, 2), 20) }}>雲端安全聯盟 CSA STAR 計畫</div>
      <div style={{ position: 'absolute', left: 820, top: 172, fontSize: 60, fontWeight: 900, color: INK, ...rise(k(f, 4), 24) }}>已完成兩項國際資安評估</div>
      {[{ src: 'badges/csa-star-caiq-level-one.png', t: b1, name: 'CAIQ Level 1', d: '雲端服務的資安控制問卷', x: 820 }, { src: 'badges/csa-star-aicm-level-one.png', t: b2, name: 'AICM Level 1', d: '針對 AI 系統的資安控制矩陣', x: 1320 }].map((b, i) => (
        <div key={i} style={{ position: 'absolute', left: b.x, top: 290, width: 440, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Img src={staticFile(b.src)} style={{ width: 300, height: 300, opacity: Math.min(1, b.t * 2), transform: b.t >= 1 ? undefined : `scale(${0.5 + 0.5 * b.t}) rotate(${(1 - b.t) * -40}deg)`, filter: 'drop-shadow(0 18px 26px rgba(20,50,100,.28))' }} />
          <div style={{ marginTop: 18, fontSize: 38, fontWeight: 900, color: INK, ...rise(k(f, 18 + i * 6), 16) }}>{b.name}</div>
          <div style={{ marginTop: 4, fontSize: 25, color: MUTED, ...rise(k(f, 20 + i * 6), 16) }}>{b.d}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 820, top: 790, width: 1000, display: 'flex', gap: 14 }}>
        {SEC_PTS.map((s, i) => (
          <div key={i} style={{ ...rise(k(f, at(0.5) + i * 4), 16), background: '#fff', borderRadius: 999, padding: '12px 22px', fontSize: 25, fontWeight: 700, color: '#214E83', display: 'flex', gap: 8, alignItems: 'center', boxShadow: '0 10px 20px -16px rgba(0,0,0,.4)' }}>
            <span style={{ color: p.pc }}>✓</span>{s}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ═════════ B24：全面的資料導入協助 ═════════
export const Import: React.FC<SceneProps> = ({ f, at }) => {
  const src = [{ n: '政龍等補教系統', ic: 'db', y: 200 }, { n: 'Excel 名單', ic: 'sheet', y: 350 }, { n: '紙本照片', ic: 'photo', y: 500 }];
  const steps = ['了解需求', '資料轉移與開通', '核對與試用', '正式上線'];
  const target = { x: 1500, y: 395 };
  const prog = inOut(lin(f, at(0.25), at(0.45)));
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      {src.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: 800, top: s.y, width: 360, ...card, borderRadius: 16, padding: '20px 24px', boxSizing: 'border-box', fontSize: 30, fontWeight: 800, color: INK, display: 'flex', gap: 14, alignItems: 'center', ...rise(k(f, 2 + i * 5), 0, -40) }}>
          <Icon name={s.ic} c="#214E83" s={58} />{s.n}
        </div>
      ))}
      {/* 資料飛進平台 */}
      {src.flatMap((s, i) => [0, 1, 2].map((j) => {
        const a = at(0.25) + i * 6 + j * 9;
        const t = lin(f, a, 22);
        if (t <= 0 || t >= 1) return null;
        const e = inOut(t);
        const x0 = 1160, y0 = s.y + 34;
        const x = x0 + (target.x - x0) * e, y = y0 + (target.y - y0) * e - Math.sin(e * Math.PI) * 60;
        return <div key={`${i}-${j}`} style={{ position: 'absolute', left: px(x), top: px(y), width: 30, height: 36, borderRadius: 5, background: '#fff', border: '3px solid #214E83', opacity: Math.min(1, (1 - t) * 5) }} />;
      }))}
      <div style={{ position: 'absolute', left: 1360, top: 290, width: 440, height: 250, ...card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26, ...rise(k(f, 10), 24) }}>
        <Img src={staticFile('brand/superb-education-platform.svg')} style={{ width: 360 }} />
        <div style={{ width: 340, height: 14, borderRadius: 7, background: '#e6ecf3', overflow: 'hidden' }}><div style={{ width: px(340 * prog), height: 14, background: '#214E83' }} /></div>
      </div>
      <div style={{ position: 'absolute', left: 800, top: 680, width: 1000, display: 'flex', gap: 14 }}>
        {steps.map((s, i) => (
          <div key={i} style={{ ...rise(k(f, at(0.55) + i * 5), 20), flex: 1, background: '#214E83', color: '#fff', borderRadius: 14, padding: '16px 18px', fontSize: 25, fontWeight: 700, display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ width: 34, height: 34, borderRadius: 17, background: 'rgba(255,255,255,.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{i + 1}</span>{s}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ═════════ 平台標誌：官網的生長動畫（藍色由下往上、黃色書頁向兩側展開），影格版 ═════════
const gold = logoPaths.gold.split(/(?=M )/).filter(Boolean);
const backBranches = [gold[0], gold[1], gold[3], gold[4]].join(' ');
const frontBranch = gold[2];
// 標誌原始座標 → 橫式組合（與 superb-education-platform.svg 相同）
const MARK_T = 'translate(5 7) scale(.059) translate(-420 -222)';
export const LOGO_TEXT_SVG = staticFile('brand/lockup-text.svg');
export const AnimatedLogo: React.FC<{ f: number; width: number; markOnly?: boolean }> = ({ f, width, markOnly }) => {
  // 原版以毫秒設計，這裡換算成 30fps 影格，整體加快約 1.6 倍
  const g = (ms: number, dur: number) => inOut(lin(f, (ms / 1000) * 30 / 1.6, (dur / 1000) * 30 / 1.6));
  const stroke = (d: string, t: number, key: string) => <path key={key} d={d} pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 - t, opacity: t > 0 ? 1 : 0 }} />;
  const txt = k(f, 52, 16);
  const h = (width * 61) / 217;
  return (
    <div style={{ position: 'relative', width, height: h }}>
      <svg viewBox="0 0 217 61" width={width} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <mask id="lg-blue" maskUnits="userSpaceOnUse" x="400" y="200" width="650" height="820">
            <g fill="none" stroke="white" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round">
              {stroke('M731.5 972 H634', g(0, 300), 'a')}{stroke('M731.5 972 H829', g(0, 300), 'b')}
              {stroke('M731.5 973 V360', g(220, 900), 'c')}
              {stroke('M731.5 810 L449.5 528 L731.5 246', g(670, 900), 'd')}{stroke('M731.5 810 L1013.5 528 L731.5 246', g(670, 900), 'e')}
            </g>
          </mask>
          <mask id="lg-back" maskUnits="userSpaceOnUse" x="520" y="370" width="420" height="370">
            <g fill="none" stroke="white" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round">
              {stroke('M731.5 702 L560 531', g(1670, 600), 'a')}{stroke('M731.5 702 L903 531', g(1670, 600), 'b')}
              {stroke('M731.5 468 L678 414', g(2070, 550), 'c')}{stroke('M731.5 468 L786 414', g(2070, 550), 'd')}
            </g>
          </mask>
          <mask id="lg-front" maskUnits="userSpaceOnUse" x="580" y="430" width="300" height="190">
            <g fill="none" stroke="white" strokeWidth="64" strokeLinecap="round" strokeLinejoin="round">
              {stroke('M731.5 582 L619 472', g(1870, 600), 'a')}{stroke('M731.5 582 L844 472', g(1870, 600), 'b')}
            </g>
          </mask>
        </defs>
        <g transform={MARK_T}>
          <path d={backBranches} fill={LOGO_COLORS.gold} mask="url(#lg-back)" />
          <g fill={LOGO_COLORS.blue} mask="url(#lg-blue)">
            <rect x="713.25" y="360" width="36.5" height="613" />
            <path d={logoPaths.blueMark} fillRule="evenodd" />
          </g>
          <path d={frontBranch} fill={LOGO_COLORS.gold} mask="url(#lg-front)" />
        </g>
      </svg>
      {/* 文字部分：從左側滑入 */}
      {!markOnly && <div style={{ position: 'absolute', left: 0, top: 0, width, height: h, clipPath: `inset(0 ${px((1 - txt) * 100)}% 0 0)`, opacity: Math.min(1, txt * 2) }}>
        <Img src={LOGO_TEXT_SVG} style={{ width, height: h, display: 'block' }} />
      </div>}
    </div>
  );
};

// ═════════ 開場：多對多的行政 → AI 助理居中有序處理 ═════════
const PEOPLE = [{ n: '家長', c: '#e58ab8' }, { n: '學生', c: '#2769a9' }, { n: '陌生客戶', c: '#b26a00' }];
const TASKS = ['回覆課程資訊', '回覆孩子狀況', '點名・補課', '請假登記', '繳費・續班提醒', '行銷宣傳', '電話訪問', '數不清的大小事…'];
const PY = (i: number) => 270 + i * 230;
const TY = (j: number) => 150 + j * 94;
const HUB = { x: 960, y: 470 };
const HUMAN = { x: 960, y: 790 };
const PersonGlyph: React.FC<{ c: string; s?: number }> = ({ c, s = 64 }) => (
  <svg width={s} height={s} viewBox="0 0 64 64"><circle cx="32" cy="22" r="12" fill={c} /><path d="M10 58 C10 42 20 36 32 36 C44 36 54 42 54 58 Z" fill={c} /></svg>
);
type Pt = { x: number; y: number };
const pP = (i: number): Pt => ({ x: 360, y: PY(i) });
const pT = (j: number): Pt => ({ x: 1360, y: TY(j) + 33 });
// 封包沿著節點移動：每段 hop 格，在 AI 停 stop 格（思考）
function along(f: number, s: number, pts: Pt[], hop = 9, stop = 5) {
  let t = s;
  for (let i = 0; i < pts.length - 1; i++) {
    if (f < t) return i === 0 ? null : { p: pts[i], seg: i, moving: false };
    if (f < t + hop) { const e = inOut((f - t) / hop); return { p: { x: pts[i].x + (pts[i + 1].x - pts[i].x) * e, y: pts[i].y + (pts[i + 1].y - pts[i].y) * e }, seg: i, moving: true }; }
    t += hop;
    if (i < pts.length - 2) { if (f < t + stop) return { p: pts[i + 1], seg: i + 1, moving: false }; t += stop; }
  }
  return { p: pts[pts.length - 1], seg: pts.length - 1, moving: false, done: true };
}
// 抵達時間：第 n 個節點
const arriveAt = (s: number, n: number, hop = 9, stop = 5) => s + n * hop + Math.max(0, n - 1) * stop;

export const Hub: React.FC<SceneProps & { t1: number }> = ({ f, p, t1 }) => {
  const H: Pt = HUB;
  const chaos = 1 - lin(f, t1 - 4, 12);
  const order = k(f, t1 + 2, 14);
  // 封包路線：家長問課程；學生說晚到→點名補課→回覆家長端孩子狀況；陌生客戶問不在資料裡的事→丟給真人
  const routes = [
    { s: t1 + 14, pts: [pP(0), H, pT(0), H, pP(0)], c: PEOPLE[0].c, tasks: [0] },
    { s: t1 + 20, pts: [pP(1), H, pT(2), H, pT(1), H, pP(1)], c: PEOPLE[1].c, tasks: [2, 1] },
    { s: t1 + 40, pts: [pP(2), H, HUMAN], c: PEOPLE[2].c, tasks: [] as number[] },
  ];
  const thinking = routes.some((r) => { const a = along(f, r.s, r.pts); return a && !a.moving && a.p === H; });
  const taskLit = (j: number) => routes.reduce((m, r) => { const n = r.pts.findIndex((q, i) => i > 0 && q.x === pT(j).x && q.y === pT(j).y); return n > 0 ? Math.max(m, k(f, arriveAt(r.s, n), 6)) : m; }, 0);
  const done = (i: number) => { const r = routes[i]; return i < 2 ? k(f, arriveAt(r.s, r.pts.length - 1), 8) : 0; };
  const humanT = kb(f, arriveAt(routes[2].s, 2) - 6, 12);
  // 混亂期：每個人連到每件事，線條交錯；待辦數字一直加
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  const tangles: React.ReactNode[] = [];
  if (chaos > 0) PEOPLE.forEach((pe, i) => TASKS.forEach((_, j) => {
    const a = pP(i), b = pT(j);
    const c1x = 520 + rnd() * 880, c1y = 80 + rnd() * 820, c2x = 520 + rnd() * 880, c2y = 80 + rnd() * 820;
    const wob = Math.sin(f / 9 + i * 2 + j) * 30;
    const draw = lin(f, 2 + (i * 8 + j) * 0.9, 14);
    tangles.push(<path key={`${i}-${j}`} d={`M${a.x} ${a.y} C ${c1x} ${c1y + wob}, ${c2x} ${c2y - wob}, ${b.x} ${b.y}`} fill="none" stroke={pe.c} strokeWidth="3.5" strokeOpacity={0.55} pathLength={1} style={{ strokeDasharray: `${draw} 1` }} />);
  }));
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: chaos }} width="1920" height="1080">{tangles}</svg>
      {/* 有序的連線：人 → AI → 工具 */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: order }} width="1920" height="1080">
        {PEOPLE.map((_, i) => <line key={'l' + i} x1={pP(i).x} y1={pP(i).y} x2={H.x} y2={H.y} stroke="#c9d3da" strokeWidth="4" />)}
        {TASKS.map((_, j) => <line key={'r' + j} x1={H.x} y1={H.y} x2={pT(j).x} y2={pT(j).y} stroke="#c9d3da" strokeWidth="3" />)}
        <line x1={H.x} y1={H.y} x2={HUMAN.x} y2={HUMAN.y} stroke="#c9d3da" strokeWidth="4" strokeDasharray="10 10" opacity={humanT} />
      </svg>
      {/* 中間：混亂期是被淹沒的櫃台，之後換成 AI 助理 */}
      {chaos > 0 && (
        <div style={{ position: 'absolute', left: H.x - 90, top: H.y - 90, width: 180, height: 180, borderRadius: 90, background: '#fff', boxShadow: '0 20px 40px -20px rgba(0,0,0,.4)', opacity: chaos * k(f, 6, 10),
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <PersonGlyph c="#8795a0" s={70} />
          <div style={{ fontSize: 26, fontWeight: 800, color: INK }}>櫃台</div>
          <div style={{ position: 'absolute', right: 6, top: 6, width: 54, height: 54, borderRadius: 27, background: '#d64545', color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${1 + 0.12 * Math.max(0, Math.sin(f / 3))})` }}>!</div>
        </div>
      )}
      {order > 0 && (
        <div style={{ position: 'absolute', left: H.x - 130, top: H.y - 130, width: 260, height: 260, ...pop(kb(f, t1 + 2, 16)) }}>
          <svg width="260" height="260" style={{ position: 'absolute', left: 0, top: 0 }}>
            <circle cx="130" cy="130" r="124" fill="#fff" stroke={p.pc} strokeWidth="6" />
            {thinking && <circle cx="130" cy="130" r="112" fill="none" stroke={p.pc} strokeWidth="5" strokeDasharray="30 22" strokeOpacity="0.6" transform={`rotate(${f * 9} 130 130)`} />}
          </svg>
          <div style={{ position: 'absolute', left: 30, top: 44, width: 200, height: 172, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 17, top: -23 }}><AnimatedLogo f={f - t1} width={800} markOnly /></div>
          </div>
        </div>
      )}
      {order > 0 && <div style={{ position: 'absolute', left: H.x - 200, width: 400, top: H.y + 142, textAlign: 'center', fontSize: 36, fontWeight: 900, color: p.pc, ...rise(k(f, t1 + 8, 12), 16) }}>AI 助理</div>}
      {/* 左：家長、學生、陌生客戶 */}
      {PEOPLE.map((pe, i) => (
        <div key={i} style={{ position: 'absolute', left: 150, top: PY(i) - 70, width: 210, height: 140, ...card, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...rise(k(f, i * 3, 12), 0, -40) }}>
          <PersonGlyph c={pe.c} s={62} />
          <div style={{ fontSize: 30, fontWeight: 800, color: INK }}>{pe.n}</div>
          {done(i) > 0 && <div style={{ position: 'absolute', right: -16, top: -16, width: 50, height: 50, borderRadius: 25, background: '#2e9e5b', color: '#fff', fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...pop(done(i)) }}>✓</div>}
        </div>
      ))}
      {/* 右：各種行政工作 */}
      {TASKS.map((t, j) => {
        const lit = taskLit(j);
        const n = Math.min(9 + j * 3, Math.floor(lin(f, 8 + j * 2, 50) * (6 + j * 3)) + 1);
        return (
          <div key={j} style={{ position: 'absolute', left: 1360, top: TY(j), width: 400, height: 66, ...card, borderRadius: 14, display: 'flex', alignItems: 'center', padding: '0 22px', boxSizing: 'border-box',
            fontSize: 28, fontWeight: 700, color: INK, boxShadow: lit > 0 ? `0 0 0 ${Math.round(4 * lit)}px ${p.pc}, 0 14px 30px -22px rgba(0,0,0,.4)` : card.boxShadow, ...rise(k(f, 4 + j * 2, 12), 0, 40) }}>
            {t}
            {chaos > 0.05 && <span style={{ marginLeft: 'auto', minWidth: 40, height: 40, borderRadius: 20, background: '#d64545', color: '#fff', fontSize: 22, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: chaos * Math.min(1, lin(f, 8 + j * 2, 4)) }}>{n}</span>}
            {lit > 0 && <span style={{ marginLeft: 'auto', color: p.pc, fontSize: 30, fontWeight: 900, opacity: lit }}>✓</span>}
          </div>
        );
      })}
      {/* 真人：AI 判斷需要幫忙時丟出來 */}
      {humanT > 0 && (
        <div style={{ position: 'absolute', left: HUMAN.x - 150, top: HUMAN.y - 46, width: 300, height: 92, ...card, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', boxSizing: 'border-box', ...pop(humanT) }}>
          <PersonGlyph c="#5b4fc9" s={52} /><div><div style={{ fontSize: 28, fontWeight: 800, color: INK }}>櫃台真人</div><div style={{ fontSize: 20, color: '#d64545', fontWeight: 700 }}>AI：這題需要您幫忙</div></div>
        </div>
      )}
      {/* 封包 */}
      {routes.map((r, i) => { const a = along(f, r.s, r.pts); if (!a || a.done) return null;
        return <div key={i} style={{ position: 'absolute', left: Math.round(a.p.x - 13), top: Math.round(a.p.y - 13), width: 26, height: 26, borderRadius: 13, background: r.c, boxShadow: `0 0 0 6px ${r.c}33, 0 0 18px ${r.c}` }} />; })}
      {/* 混亂期的封包亂竄 */}
      {chaos > 0.1 && [...Array(10)].map((_, i) => {
        const a = pP(i % 3), b = pT((i * 3) % 8); const t = ((f + i * 7) % 26) / 26;
        const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t + Math.sin(t * Math.PI * 2 + i) * 120;
        return <div key={'c' + i} style={{ position: 'absolute', left: Math.round(x - 9), top: Math.round(y - 9), width: 18, height: 18, borderRadius: 9, background: PEOPLE[i % 3].c, opacity: chaos * lin(f, 14, 6) }} />;
      })}
    </AbsoluteFill>
  );
};

// ═════════ B19：到了期末，誰還沒回覆、誰最近需要老師多關心 ═════════
const STU = [
  ['王小明', '國二理化 A', 'ok'], ['林○宇', '國二理化 A', 'care'], ['張○晴', '國二數學 B', 'wait'], ['陳小安', '國二數學 B', 'ok'],
  ['李小華', '國一英文', 'wait'], ['黃○恩', '國二理化 A', 'ok'], ['周○晴', '國三總複習', 'care'], ['吳○傑', '國一英文', 'ok'],
  ['許○婷', '國二數學 B', 'ok'], ['鄭○翔', '國三總複習', 'wait'], ['蔡○芸', '國一英文', 'ok'], ['劉○安', '國二理化 A', 'ok'],
] as const;
const CARE_WHY: Record<string, string> = { '林○宇': '近 3 週缺課 2 次', '周○晴': '數學小考 −12 分' };
export const TermCheck: React.FC<SceneProps> = ({ f, p, at }) => {
  const flip = lin(f, 2, 14);
  const tWait = at(0.22), tCare = at(0.5);
  const care = STU.filter((s) => s[2] === 'care');
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      {/* 撕日曆：翻到期末 */}
      <div style={{ position: 'absolute', left: 130, top: 130, width: 230, height: 250, ...card, overflow: 'hidden', perspective: 600 }}>
        <div style={{ height: 64, background: p.pc, color: '#fff', fontSize: 28, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>期末</div>
        <div style={{ textAlign: 'center', fontSize: 104, fontWeight: 900, color: INK, lineHeight: '140px' }}>1/10</div>
        <div style={{ textAlign: 'center', fontSize: 24, color: MUTED, marginTop: -14 }}>寒假班續班</div>
        {flip < 1 && (
          <div style={{ position: 'absolute', left: 0, top: 64, width: 230, height: 186, background: '#fff', transformOrigin: '50% 0', transform: `rotateX(${flip * 100}deg)`, opacity: 1 - flip * 0.6,
            borderTop: '1px solid #eee', textAlign: 'center', fontSize: 104, fontWeight: 900, color: '#c3ccd0', lineHeight: '140px' }}>12/20</div>
        )}
      </div>
      <div style={{ position: 'absolute', left: 130, top: 410, width: 230, ...rise(k(f, tWait, 12), 16) }}>
        {[['已回覆', 9, '#2e9e5b'], ['未回覆', 3, '#d08a1c'], ['需要關心', 2, p.pc]].map(([n, v, c], i) => (
          <div key={i} style={{ ...card, borderRadius: 14, padding: '12px 18px', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: i === 2 ? k(f, tCare, 10) : 1 }}>
            <span style={{ fontSize: 24, fontWeight: 700, color: MUTED }}>{n}</span><b style={{ fontSize: 38, color: c as string }}>{v}</b>
          </div>
        ))}
      </div>
      {/* 學生卡 */}
      <div style={{ position: 'absolute', left: 410, top: 120, width: 1060, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
        {STU.map(([n, c, st], i) => {
          const t = kb(f, 4 + i * 2, 12);
          const w = st === 'wait' ? k(f, tWait + (i % 4) * 3, 10) : 0;
          const ok = st === 'ok' ? k(f, tWait + 6, 10) : 0;
          const cr = st === 'care' ? kb(f, tCare + (i % 3) * 4, 14) : 0;
          const dim = f > tCare && st !== 'care' ? 0.45 * k(f, tCare, 10) : 0;
          const shake = w > 0 && w < 1 ? Math.round(Math.sin(f * 2) * 4 * (1 - w)) : 0;
          return (
            <div key={i} style={{ height: 150, ...card, borderRadius: 18, padding: '18px 20px', boxSizing: 'border-box', position: 'relative', ...pop(t), opacity: Math.min(1, t * 2) * (1 - dim),
              boxShadow: cr > 0 ? `0 0 0 ${Math.round(5 * Math.min(1, cr))}px ${p.pc}, 0 20px 40px -24px ${p.pc}` : card.boxShadow, transform: shake ? `translateX(${shake}px)` : t < 1 ? `scale(${0.6 + 0.4 * t})` : undefined }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 50, height: 50, borderRadius: 25, background: ['#e58ab8', '#2769a9', '#0e7c86', '#b26a00', '#5b4fc9'][i % 5], color: '#fff', fontSize: 24, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n[0]}</span>
                <div><div style={{ fontSize: 28, fontWeight: 800, color: INK }}>{n}</div><div style={{ fontSize: 19, color: MUTED }}>{c}</div></div>
              </div>
              <div style={{ position: 'absolute', left: 20, bottom: 16 }}>
                {ok > 0 && <span style={{ fontSize: 20, fontWeight: 700, color: '#2e9e5b', opacity: ok }}>✓ 已回覆續班</span>}
                {w > 0 && <span style={{ fontSize: 20, fontWeight: 800, color: '#fff', background: '#d08a1c', borderRadius: 999, padding: '4px 12px', ...pop(w) }}>續班未回覆</span>}
                {cr > 0 && <span style={{ fontSize: 20, fontWeight: 800, color: '#fff', background: p.pc, borderRadius: 999, padding: '4px 12px', ...pop(Math.min(1, cr)) }}>♥ {CARE_WHY[n]}</span>}
              </div>
            </div>
          );
        })}
      </div>
      {/* 右側：給導師的提醒 */}
      <div style={{ position: 'absolute', left: 1500, top: 120, width: 300, ...card, padding: '24px 24px', boxSizing: 'border-box', ...rise(k(f, tCare + 6, 12), 0, 60) }}>
        <div style={{ fontSize: 24, color: MUTED, fontWeight: 700 }}>提醒林老師</div>
        <div style={{ fontSize: 34, fontWeight: 900, color: p.pc, margin: '6px 0 14px' }}>多關心這 2 位</div>
        {care.map(([n], i) => (
          <div key={i} style={{ borderTop: '1px solid #f0e3ea', padding: '12px 0', ...rise(k(f, tCare + 10 + i * 4, 10), 10) }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: INK }}>{n}</div><div style={{ fontSize: 20, color: MUTED }}>{CARE_WHY[n]}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 頁面上方滑入的警示通知（流失預警）
export const Toast: React.FC<{ f: number; a: number; p: Pillar; title: string; sub: string; x?: number; y?: number }> = ({ f, a, p, title, sub, x = 1180, y = 110 }) => {
  const t = kb(f, a, 16);
  if (t <= 0) return null;
  const ring = f > a + 16 ? ((f - a - 16) % 24) / 24 : -1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 620, fontFamily: SANS, opacity: Math.min(1, t * 2), transform: t >= 1 ? undefined : `translateY(${Math.round((1 - t) * -80)}px)` }}>
      <div style={{ ...card, padding: '22px 26px', display: 'flex', gap: 18, alignItems: 'center', borderLeft: `10px solid ${p.pc}` }}>
        <div style={{ position: 'relative', width: 64, height: 64, flex: 'none' }}>
          {ring >= 0 && <div style={{ position: 'absolute', left: -ring * 14, top: -ring * 14, width: 64 + ring * 28, height: 64 + ring * 28, borderRadius: '50%', border: `4px solid ${p.pc}`, opacity: 1 - ring }} />}
          <div style={{ width: 64, height: 64, borderRadius: 32, background: p.pc, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>!</div>
        </div>
        <div><div style={{ fontSize: 32, fontWeight: 900, color: INK }}>{title}</div><div style={{ fontSize: 23, color: MUTED, marginTop: 4 }}>{sub}</div></div>
      </div>
    </div>
  );
};
