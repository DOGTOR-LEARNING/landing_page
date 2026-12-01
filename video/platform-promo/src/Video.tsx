import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './setup';
import { DemoShot } from './demo/engine';
import { Chapter, Flow } from './Graphics';
import LAYOUT from '../public/tex/layout.json';
import { PAPER, PILLARS } from './data/story';
import { Scene, scenes, XF } from './plan';

// 每個大模組章卡上，流程圖要亮的環節（依腳本）
const LIT: number[][] = [[1], [0], [1, 2], [3, 6], [5], [7]];

// 片尾：回到完整流程圖，再切到 /platform 首頁，滑鼠停在按鈕上
const HERO_AT = 90;
const Ending: React.FC<{ f: number }> = ({ f }) => {
  const hero = (LAYOUT as unknown as Record<string, { size: [number, number]; btn: { r: [number, number, number, number]; t: string }[] }>).hero;
  const [hw, hh] = hero.size;
  const s = Math.min((1920 * 0.94) / hw, (1080 * 0.92) / hh);
  const x0 = Math.round((1920 - hw * s) / 2), y0 = Math.round((1080 - hh * s) / 2);
  const b = hero.btn[0].r;
  const bx = x0 + (b[0] + b[2] * 0.5) * s, by = y0 + (b[1] + b[3] * 0.6) * s;
  const x = interpolate(f, [HERO_AT - 6, HERO_AT + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tt = Easing.bezier(0.4, 0, 0.2, 1)(interpolate(f, [HERO_AT + 14, HERO_AT + 40], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const ring = interpolate(f, [HERO_AT + 38, HERO_AT + 46], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <>
      {x < 1 && <AbsoluteFill style={{ opacity: 1 - x }}><Flow f={f} mode="all" /></AbsoluteFill>}
      {x > 0 && (
        <AbsoluteFill style={{ background: PAPER, opacity: x }}>
          <Img src={staticFile('tex/hero.png')} style={{ position: 'absolute', left: x0, top: y0, width: hw * s, height: hh * s }} />
          <div style={{ position: 'absolute', left: x0 + (b[0] - 6) * s, top: y0 + (b[1] - 6) * s, width: (b[2] + 12) * s, height: (b[3] + 12) * s, borderRadius: 999,
            boxShadow: `0 0 0 4px rgba(39,105,169,${ring}), 0 0 0 12px rgba(39,105,169,${ring * 0.15})` }} />
          <div style={{ position: 'absolute', left: bx + 180 * (1 - tt) - 4, top: by + 220 * (1 - tt) - 3, opacity: tt > 0 ? 1 : 0 }}>
            <svg width="44" height="44" viewBox="0 0 28 28" style={{ overflow: 'visible', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.35))' }}>
              <path d="M3 2 L3 22 L8.2 17.4 L11.6 25.2 L15.2 23.6 L11.9 16 L19 16 Z" fill="#fff" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
        </AbsoluteFill>
      )}
    </>
  );
};

const SceneView: React.FC<{ sc: Scene; first: boolean }> = ({ sc, first }) => {
  const f = useCurrentFrame();
  const fade = first ? 1 : interpolate(f, [0, XF], [0, 1], { extrapolateRight: 'clamp' });
  let body: React.ReactNode = null;
  if (sc.kind === 'open') body = <Flow f={f} mode="build" />;
  else if (sc.kind === 'end') body = <Ending f={f} />;
  else if (sc.kind === 'cover') {
    body = <Chapter p={sc.p!} f={f} lit={LIT[sc.p!]} />;
  } else if (sc.shot) body = <DemoShot shot={sc.shot} f={f} color={PILLARS[sc.p!].pc} c={PILLARS[sc.p!].c} />;
  return <AbsoluteFill style={{ background: sc.bg, opacity: fade }}>{body}</AbsoluteFill>;
};

export const Promo: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    {scenes.map((sc, i) => (
      <Sequence key={sc.key} from={sc.from} durationInFrames={sc.dur + XF} name={sc.key}>
        <SceneView sc={sc} first={i === 0} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
