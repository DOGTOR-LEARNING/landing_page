// 口白版產品介紹：你的錄音＋依口白演出的平台操作畫面＋字幕＋人像圓框
import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import '../setup';
import { DemoShot } from '../demo/engine';
import { INK, MUTED, PILLARS } from '../data/story';
import LAYOUT from '../../public/tex/layout.json';
import { Block, BLOCKS, CLIPS, faceAt, FaceMode, FPS, sec } from './blocks';
import { Chapter } from '../Graphics';
import { TermCheck, Toast, Hub, AdOrFlyer, AnimatedLogo, AttendanceCal, Bolt, BranchScope, Clock, CostChart, Import, KeyCard, MissedFollowup, SceneProps, Security, SourcesQR } from './scenes';

const W = 1920, H = 1080, XF = 12;
const SANS = '"Noto Sans TC","PingFang TC",sans-serif';
const ease = Easing.bezier(0.25, 0.8, 0.25, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const k = (f: number, a: number, d = 14) => ease(interpolate(f, [a, a + d], [0, 1], clamp));
const rise = (t: number, dy = 30): React.CSSProperties => ({ opacity: t, transform: t >= 1 ? undefined : `translateY(${Math.round((1 - t) * dy)}px)` });

// 各段沿用大模組的顏色（背景淺色、重點框）
const pillarOf = (id: string) => {
  const n = +id.slice(1);
  if (id[0] === 'A') return 0;
  if (n <= 5) return 1; if (n <= 9) return 2; if (n <= 13) return 3; if (n <= 18) return 4; return 5;
};

// ── 結尾：首頁點下「預約了解」→ 推近按鈕、點擊漣漪 → 收尾卡（標誌生長＋大按鈕） ──
const Cursor: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <div style={{ position: 'absolute', left: Math.round(x - 4), top: Math.round(y - 3), opacity: o, transform: `scale(${s})`, transformOrigin: '4px 3px' }}>
    <svg width="52" height="52" viewBox="0 0 28 28" style={{ overflow: 'visible', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.35))' }}>
      <path d="M3 2 L3 22 L8.2 17.4 L11.6 25.2 L15.2 23.6 L11.9 16 L19 16 Z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  </div>
);
const press = (f: number, at: number) => { const d = f - at; return d >= 0 && d < 10 ? (d < 3 ? 0.82 : 0.82 + 0.18 * ((d - 3) / 7)) : 1; };
const Ripple: React.FC<{ f: number; at: number; x: number; y: number; c?: string; r?: number }> = ({ f, at, x, y, c = '#214E83', r = 160 }) => {
  const t = interpolate(f, [at, at + 22], [0, 1], clamp);
  if (t <= 0 || t >= 1) return null;
  const rr = r * Easing.out(Easing.cubic)(t);
  return <div style={{ position: 'absolute', left: x - rr, top: y - rr, width: rr * 2, height: rr * 2, borderRadius: '50%', border: `6px solid ${c}`, opacity: 1 - t }} />;
};
const Cta: React.FC<{ f: number; dur: number }> = ({ f }) => {
  const hero = (LAYOUT as unknown as Record<string, { size: [number, number]; btn: { r: [number, number, number, number] }[] }>).hero;
  const [hw, hh] = hero.size;
  const s = Math.min(1050 / hw, 760 / hh);
  const x0 = 790, y0 = Math.round(120 + (760 - hh * s) / 2);
  const b = hero.btn[0].r;
  const bx = x0 + (b[0] + b[2] * 0.5) * s, by = y0 + (b[1] + b[3] * 0.5) * s;
  const io = Easing.bezier(0.45, 0, 0.2, 1);
  // 第一段：首頁
  const CLICK1 = 50, ZOOM = 56, END = 76;
  const tt = io(interpolate(f, [26, 46], [0, 1], clamp));
  const ring = interpolate(f, [44, 50], [0, 1], clamp);
  const z = io(interpolate(f, [ZOOM, ZOOM + 18], [0, 1], clamp));
  const Z = 1 + 1.6 * z, TX = (960 - bx) * z, TY = (520 - by) * z;
  const heroO = 1 - interpolate(f, [END - 4, END + 8], [0, 1], clamp);
  // 第二段：收尾卡
  const e = f - END;
  const btnT = Easing.bezier(0.34, 1.45, 0.64, 1)(interpolate(e, [26, 42], [0, 1], clamp));
  const CLICK2 = 74;
  const c2 = io(interpolate(e, [52, 72], [0, 1], clamp));
  const BX = 960, BY = 700;
  const pulse = e > 44 ? (e - 44) % 30 / 30 : -1;
  return (
    <AbsoluteFill style={{ fontFamily: SANS }}>
      {heroO > 0 && (
        <AbsoluteFill style={{ opacity: heroO }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: z > 0 ? `translate(${TX}px, ${TY}px) scale(${Z})` : undefined, transformOrigin: `${bx}px ${by}px` }}>
            <div style={{ position: 'absolute', left: x0 - 16, top: y0 - 16, width: hw * s + 32, height: hh * s + 32, borderRadius: 22, background: '#fff', boxShadow: '0 24px 60px -36px rgba(20,40,80,.55)', ...rise(k(f, 4)) }} />
            <Img src={staticFile('tex/hero.png')} style={{ position: 'absolute', left: x0, top: y0, width: hw * s, height: hh * s, ...rise(k(f, 4)) }} />
            <div style={{ position: 'absolute', left: x0 + (b[0] - 6) * s, top: y0 + (b[1] - 6) * s, width: (b[2] + 12) * s, height: (b[3] + 12) * s, borderRadius: 12,
              boxShadow: `0 0 0 4px rgba(33,78,131,${ring}), 0 0 0 12px rgba(33,78,131,${ring * 0.15})` }} />
            <Ripple f={f} at={CLICK1} x={bx} y={by} r={70} />
            {tt > 0 && <Cursor x={bx + 220 * (1 - tt)} y={by + 260 * (1 - tt)} s={press(f, CLICK1)} />}
          </div>
        </AbsoluteFill>
      )}
      {e > -8 && (
        <AbsoluteFill style={{ background: '#fff', opacity: interpolate(e, [-8, 4], [0, 1], clamp) }}>
          <div style={{ position: 'absolute', left: (W - 760) / 2, top: 200 }}><AnimatedLogo f={e} width={760} /></div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 455, textAlign: 'center', fontSize: 50, fontWeight: 800, color: INK, ...rise(k(e, 30, 14), 20) }}>讓精湛教育 AI 平台來幫你</div>
          {pulse >= 0 && <div style={{ position: 'absolute', left: BX - 290 - pulse * 40, top: BY - 70 - pulse * 40, width: 580 + pulse * 80, height: 140 + pulse * 80, borderRadius: 999, border: '5px solid #214E83', opacity: 0.5 * (1 - pulse) }} />}
          <div style={{ position: 'absolute', left: BX - 290, top: BY - 70, width: 580, height: 140, borderRadius: 999, background: '#214E83', color: '#fff', fontSize: 60, fontWeight: 900, letterSpacing: 6,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, boxShadow: '0 24px 50px -20px rgba(33,78,131,.7)', opacity: Math.min(1, btnT * 2),
            transform: `scale(${(btnT >= 1 ? 1 : 0.6 + 0.4 * btnT) * press(e, CLICK2)})` }}>
            預約了解<svg width="48" height="48" viewBox="0 0 48 48"><path d="M10 24 H36 M26 13 L37 24 L26 35" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <Ripple f={e} at={CLICK2} x={BX} y={BY} r={340} />
          {c2 > 0 && <Cursor x={BX + 120 + 300 * (1 - c2)} y={BY + 20 + 200 * (1 - c2)} s={press(e, CLICK2)} />}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const BlockView: React.FC<{ b: Block; first: boolean }> = ({ b, first }) => {
  const f = useCurrentFrame();
  const p = PILLARS[pillarOf(b.ids[0])];
  const fade = first ? 1 : interpolate(f, [0, XF], [0, 1], clamp);
  const dur = Math.round((b.to - b.from) * FPS);
  const delay = CHAPTER_STARTS.has(b) ? CH_HOLD : 0;
  const sdur = (b.sceneSpan && b.sceneSpan[0] <= 0 ? b.sceneSpan[1] : dur) - delay;
  const at = (frac: number) => Math.round(sdur * frac);
  const sp: SceneProps = { f: f - delay, dur: sdur, p, at };
  let scene: React.ReactNode = null;
  switch (b.scene) {
    case 'hub': scene = <Hub {...sp} t1={Math.round((sec('A2') - b.from) * FPS)} />; break;
    case 'adflyer': scene = <AdOrFlyer {...sp} />; break;
    case 'termcheck': scene = <TermCheck {...sp} />; break;
    case 'sources': scene = <SourcesQR {...sp} />; break;
    case 'cost': scene = <CostChart {...sp} />; break;
    case 'missed': scene = <MissedFollowup {...sp} />; break;
    case 'calendar': scene = <AttendanceCal f={f} a={b.sceneSpan ? b.sceneSpan[0] : 0} p={p} />; break;
    case 'branchscope': scene = <BranchScope f={f} a={b.sceneSpan ? b.sceneSpan[0] : 0} p={p} />; break;
    case 'security': scene = <Security {...sp} />; break;
    case 'import': scene = <Import {...sp} />; break;
    case 'cta': scene = <Cta f={f} dur={dur} />; break;
  }
  // 插圖只在 sceneSpan 內出現，與平台畫面交叉淡化
  let so = scene ? 1 : 0;
  if (scene && b.sceneSpan) {
    const [s0, s1] = b.sceneSpan;
    so = s0 <= 0 ? 1 - interpolate(f, [s1, s1 + 10], [0, 1], clamp) : interpolate(f, [s0, s0 + 10], [0, 1], clamp) * (1 - interpolate(f, [s1, s1 + 10], [0, 1], clamp));
  }
  const showShot = b.shot && so < 1;
  const bg = b.kind === 'demo' || b.kind === 'logo' || (b.scene && !['security', 'import', 'cta'].includes(b.scene)) ? p.bg : '#EEF2F7';
  return (
    <AbsoluteFill style={{ background: bg, opacity: fade }}>
      {showShot && <AbsoluteFill style={{ opacity: 1 - so }}><DemoShot shot={b.shot!} f={f} color={p.pc} c={p.c} /></AbsoluteFill>}
      {so > 0 && <AbsoluteFill style={{ opacity: so }}>{scene}</AbsoluteFill>}
      {b.toast && <Toast f={f} a={b.toast.at} p={p} title={b.toast.title} sub={b.toast.sub} />}
      {b.kw?.map((w, i) => (
        <KeyCard key={i} f={f} a={w.at} out={w.out} x={w.x} y={w.y} w={w.w} p={p} title={w.title} sub={w.sub}
          icon={w.icon === 'clock' ? <Clock f={f} a={w.at} c={p.pc} /> : w.icon === 'bolt' ? <Bolt c={p.pc} /> : undefined} />
      ))}
    </AbsoluteFill>
  );
};

// 大模組轉場：章節卡＋流程圖從右側滑入，停約 1.5 秒讓人看清楚是哪一章、對應補習班流程的哪一段，再往左滑出
const LIT: number[][] = [[1], [0], [1, 2], [3, 6], [5], [7]];
const CH_IN = 12, CH_HOLD = 46, CH_OUT = 14;
const CHAPTER_LIST = BLOCKS.flatMap((b, i) => {
  if (['security', 'import', 'cta', 'hub'].includes(b.scene ?? '')) return [];
  const prev = BLOCKS[i - 1];
  const c = pillarOf(b.ids[0]);
  const isStart = !prev || prev.scene === 'hub' || pillarOf(prev.ids[0]) !== c;
  return isStart ? [{ b, t: Math.round(b.from * FPS), p: c }] : [];
});
const CHAPTER_STARTS = new Set(CHAPTER_LIST.map((c) => c.b));
const Wipe: React.FC = () => {
  const f = useCurrentFrame();
  const w = CHAPTER_LIST.find((x) => f >= x.t - CH_IN && f < x.t + CH_HOLD + CH_OUT);
  if (!w) return null;
  const d = f - w.t;
  const io = Easing.bezier(0.7, 0, 0.3, 1);
  const x = d < 0 ? (1 - io(interpolate(d, [-CH_IN, 0], [0, 1], clamp))) * W : d < CH_HOLD ? 0 : -io(interpolate(d, [CH_HOLD, CH_HOLD + CH_OUT], [0, 1], clamp)) * W;
  return (
    <div style={{ position: 'absolute', left: Math.round(x), top: 0, width: W, height: H, overflow: 'hidden', boxShadow: '0 0 60px rgba(0,0,0,.25)' }}>
      <div style={{ position: 'absolute', left: 0, top: -24, width: W, height: H + 24 }}><Chapter p={w.p} f={d + 2} lit={LIT[w.p]} /></div>
    </div>
  );
};

// 平台標誌：開場的 AI 助理中間已長出標誌；第二句尾端起在左上角淡入，之後一直留著
const Logo: React.FC = () => {
  const f = useCurrentFrame();
  const t0 = Math.round(sec('A2', 0.55) * FPS);
  if (f < t0) return null;
  const a = k(f, t0, 12);
  return <div style={{ position: 'absolute', left: 40, top: 24, opacity: a }}><AnimatedLogo f={999} width={250} /></div>;
};

// 人像圓框
const FACE: Record<FaceMode, { x: number; y: number; r: number; a: number }> = {
  off: { x: 1720, y: 860, r: 150, a: 0 }, small: { x: 1720, y: 860, r: 150, a: 1 }, big: { x: 420, y: 500, r: 300, a: 1 },
  center: { x: 960, y: 480, r: 300, a: 1 }, top: { x: 960, y: 175, r: 125, a: 1 },
};
const Face: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  // 前後 0.4 秒內平滑轉換
  const T = 0.4;
  const now = faceAt(t), before = faceAt(t - T);
  let st = FACE[now];
  if (now !== before) {
    let s0 = t - T; while (faceAt(s0) === before && s0 < t) s0 += 1 / FPS;
    const u = Easing.bezier(0.45, 0, 0.2, 1)(Math.min(1, (t - s0) / T));
    const A = before === 'off' ? { ...FACE[now], a: 0, r: FACE[now].r * 0.6 } : FACE[before];
    const Bm = now === 'off' ? { ...FACE[before], a: 0, r: FACE[before].r * 0.6 } : FACE[now];
    st = { x: A.x + (Bm.x - A.x) * u, y: A.y + (Bm.y - A.y) * u, r: A.r + (Bm.r - A.r) * u, a: A.a + (Bm.a - A.a) * u };
  }
  return (
    <div style={{ position: 'absolute', left: st.x - st.r, top: st.y - st.r, width: st.r * 2, height: st.r * 2, borderRadius: '50%', overflow: 'hidden', opacity: st.a,
      border: '6px solid #fff', boxShadow: '0 18px 40px -14px rgba(10,30,60,.45)', background: '#ddd' }}>
      <OffthreadVideo src={staticFile('narration/talk.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
};

// 字幕
const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  for (const c of CLIPS) for (const q of c.cues) {
    if (t >= q.from - 0.05 && t <= q.to + 0.05) {
      const a = Math.min(1, (t - q.from + 0.05) * 10, (q.to + 0.05 - t) * 10);
      return (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', opacity: a }}>
          <div style={{ fontFamily: SANS, fontSize: 44, fontWeight: 700, color: '#fff', background: 'rgba(14,24,38,.78)', borderRadius: 14, padding: '10px 28px', letterSpacing: 1, lineHeight: 1.35 }}>{q.text}</div>
        </div>
      );
    }
  }
  return null;
};

// 背景音樂與少量音效：章節轉場的風聲、預約成功與流失預警的提示音、結尾點擊「預約了解」
const blockOf = (id: string) => BLOCKS.find((b) => b.ids.includes(id))!;
const f30 = (t: number) => Math.round(t * FPS);
const SFX: { at: number; src: string; vol: number }[] = [
  { at: f30(sec('A2')) - 4, src: 'whoosh', vol: 0.35 },                       // 亂線收攏成 AI 助理
  ...CHAPTER_LIST.map((c) => ({ at: c.t - CH_IN, src: 'whoosh', vol: 0.45 })), // 章節卡滑入
  { at: f30(sec('A4', 0.55)), src: 'click', vol: 0.35 },                      // 家長點選週六時段
  { at: f30(sec('A4', 0.78)), src: 'ding', vol: 0.5 },                        // 已預約
  { at: f30(blockOf('B21').from) + Math.round((blockOf('B21').to - blockOf('B21').from) * FPS * 0.3), src: 'ding', vol: 0.4 }, // 流失預警跳出
  { at: f30(blockOf('B25').from) + 50, src: 'click', vol: 0.7 },              // 首頁點「預約了解」
  { at: f30(blockOf('B25').from) + 150, src: 'click', vol: 0.8 },             // 收尾卡再點一次
];
const Sound: React.FC = () => (
  <>
    <Audio src={staticFile('music/bed.mp3')} />
    {SFX.map((x, i) => (
      <Sequence key={i} from={Math.max(0, x.at)} durationInFrames={30}>
        <Audio src={staticFile(`sfx/${x.src}.wav`)} volume={x.vol} />
      </Sequence>
    ))}
  </>
);

export const Narrated: React.FC = () => (
  <AbsoluteFill style={{ background: '#EEF2F7' }}>
    {BLOCKS.map((b, i) => (
      <Sequence key={i} from={Math.round(b.from * FPS)} durationInFrames={Math.round((b.to - b.from) * FPS) + XF}>
        <BlockView b={b} first={i === 0} />
      </Sequence>
    ))}
    <Logo />
    <Face />
    <Wipe />
    <Subtitles />
    <Sound />
  </AbsoluteFill>
);
