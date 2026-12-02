import React, {useRef} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {FPS, END, VO_END, ph} from './timing';
import {Captions} from './Captions';
import {Sci, handAt} from '../iceberg/Sci';
import {BigText, C, FONT_DISPLAY, Face, INK_W, Pill, Sunburst} from '../iceberg/art';
import {clamp, easeOutCubic, lerp, pop, prog} from '../iceberg/anim';
import {Arrow, Stamp} from '../sun/space';
import {BigSci, RedCircle} from '../thumb/SunThumbs';
import {LayoutProbe, useFonts} from '../iceberglong/kit';
import {blink, camShake, ease, jiggle, springIn} from '../kit/motion';

// "They straightened the Tower of Pisa by 45 cm, then stopped on purpose" - first Short in the 35-45 s,
// answer-first format (growth.md, 2026-12-02). 1080x1920, cover = separate Still PisaCover.
// Higgsfield props (upright tower, cement pump, drill rig, banana) with code faces; the tower is cut into
// floor slices so it can lean AND bend like the real, banana-shaped one.

export const DURATION_FRAMES = Math.ceil(END * FPS);
const W = 1080;
const H = 1920;
const PAPER = '#FFF8E7';
const GRASS = '#7BC950';
const GRASS_D = '#5FAE3A';
const CLAY = '#C98B5A';
const CLAY_L = '#DBA574';
const CLAY_D = '#A66E42';

type Mood = React.ComponentProps<typeof Face>['mood'];

const Stage: React.FC<{cam?: {x?: number; y?: number; s?: number}; children: React.ReactNode}> = ({cam = {}, children}) => {
  const {x = 540, y = 960, s = 1} = cam;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `translate(540px, 960px) scale(${s}) translate(${-x}px, ${-y}px)`}}>
        {children}
      </div>
    </AbsoluteFill>
  );
};
const Layer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {children}
  </svg>
);
const punch = (t: number, t0: number) => 1 + 0.05 * (1 - easeOutCubic(clamp((t - t0) / 0.35)));
const slam = (t: number, t0: number) => {
  const st = clamp((t - t0) / 0.16);
  return t < t0 ? 0 : st < 1 ? lerp(1.12, 1, st) : 1;
};

// ------------------------------------------------------------------ backgrounds & props

// Sky sunburst + lawn. soil = cross-section of the soft clay under the lawn.
const Piazza: React.FC<{t: number; gy: number; soil?: boolean; wob?: number}> = ({t, gy, soil = false, wob = 0}) => (
  <g>
    <Sunburst t={t} cx={540} cy={gy - 300} />
    {[
      [150, gy - 720, 1],
      [860, gy - 560, 0.8],
      [520, gy - 860, 0.6],
    ].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x + Math.sin(t * 0.2 + i) * 30} ${y}) scale(${s})`} opacity={0.9}>
        <path d="M -90 20 q -40 0 -40 -30 q 0 -34 44 -30 q 14 -44 66 -30 q 30 -30 64 0 q 46 -6 46 34 q 0 30 -40 30 Z" fill="#fff" />
      </g>
    ))}
    <rect x={-300} y={gy} width={1680} height={2400} fill={GRASS} />
    <rect x={-300} y={gy} width={1680} height={34} fill={GRASS_D} />
    <line x1={-300} y1={gy} x2={1380} y2={gy} stroke={C.ink} strokeWidth={INK_W} />
    {soil && (
      <g>
        <rect x={-300} y={gy + 34} width={1680} height={2400} fill={CLAY} />
        <line x1={-300} y1={gy + 34} x2={1380} y2={gy + 34} stroke={C.ink} strokeWidth={5} />
        {[0, 1, 2, 3, 4].map((i) => {
          const y = gy + 120 + i * 150;
          const a = 14 + wob * 26;
          const p = t * (1.2 + wob * 5) + i * 1.3;
          let d = `M -300 ${y}`;
          for (let x = -300; x <= 1380; x += 120) d += ` Q ${x + 60} ${y + Math.sin(p + x * 0.01) * a} ${x + 120} ${y}`;
          return <path key={i} d={d} stroke={i % 2 ? CLAY_D : CLAY_L} strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.8} />;
        })}
      </g>
    )}
  </g>
);

// The tower sprite (264x641, drawn upright) cut into a tall plain base + 7 floor slices.
// lean = degrees to the right; bend = degrees per floor joint (negative = floors bent back to the left).
const TW = 264;
const TH = 641;
const BASE_H = 150;
const N_SL = 7;
const SL_H = (TH - BASE_H) / N_SL;
const Slice: React.FC<{k: number; bend: number; tag?: boolean}> = ({k, bend, tag}) => {
  if (k > N_SL) return null;
  const y0 = k === 0 ? 0 : BASE_H + (k - 1) * SL_H; // distance of this slice's bottom above the tower base
  const h = k === 0 ? BASE_H : SL_H;
  return (
    <g transform={k === 0 ? undefined : `translate(0 ${-(k === 1 ? BASE_H : SL_H)}) rotate(${bend})`}>
      <svg x={-TW / 2 - 10} y={-h - (k === N_SL ? 4 : 1.5)} width={TW + 20} height={h + (k === N_SL ? 4 : 1.5) + 1.5} viewBox={`${-TW / 2 - 10} ${-h - (k === N_SL ? 4 : 1.5)} ${TW + 20} ${h + (k === N_SL ? 4 : 1.5) + 1.5}`} overflow="hidden" data-obj={tag ? 'tower' : undefined}>
        <image href={staticFile('pisa/sprites/tower.png')} x={-TW / 2} y={-(TH - y0)} width={TW} height={TH} />
      </svg>
      <Slice k={k + 1} bend={bend} tag={tag} />
    </g>
  );
};
const Tower: React.FC<{x: number; y: number; s?: number; lean?: number; bend?: number; t: number; mood?: Mood; face?: boolean; opacity?: number; sweat?: boolean; look?: {x: number; y: number}}> = ({
  x,
  y,
  s = 1,
  lean = 0,
  bend = 0,
  t,
  mood = 'happy',
  face = true,
  opacity = 1,
  sweat = false,
  look,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${lean}) scale(${s})`} opacity={opacity}>
    <Slice k={0} bend={bend} tag={face} />
    {face && <Face x={0} y={-84} s={0.74} mood={mood} open={blink(t, 3)} gap={46} look={look} />}
    {sweat &&
      [0, 1, 2].map((i) => {
        const u = (t * 1.1 + i / 3) % 1;
        return <path key={i} d={`M ${-150 - i * 16} ${-330 + i * 90 + u * 60} q 12 20 0 30 q -12 -10 0 -30 Z`} fill="#BFE6FA" stroke={C.ink} strokeWidth={4} opacity={1 - u} />;
      })}
  </g>
);
const topOf = (x: number, y: number, s: number, lean: number) => ({x: x + Math.sin((lean * Math.PI) / 180) * TH * s, y: y - Math.cos((lean * Math.PI) / 180) * TH * s});

const Sprite: React.FC<{src: string; x: number; y: number; w: number; h: number; s?: number; rot?: number; name: string}> = ({src, x, y, w, h, s = 1, rot = 0, name}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} data-obj={name}>
    <image href={staticFile(`pisa/sprites/${src}.png`)} x={0} y={0} width={w} height={h} />
  </g>
);

const Lbl: React.FC<{x: number; y: number; text: string; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, text, size = 48, fill = PAPER, anchor = 'middle'}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={size} fill={fill} stroke={C.ink} strokeWidth={size * 0.2} paintOrder="stroke fill" strokeLinejoin="round" data-label={text}>
    {text}
  </text>
);

// ------------------------------------------------------------------ timeline

const T = {
  fortyfive: ph('forty-five centimeters'),
  stopped: ph('then they stopped'),
  purpose: ph('on purpose'),
  soWhy: ph('so why'),
  fixIt: ph('fix it all'),
  because: ph('because fixing'),
  knocked: ph('nearly knocked'),
  stands: ph('the tower stands'),
  soft: ph('soft clay'),
  y1934: ph('in nineteen'),
  pumped: ph('pumped cement'),
  leanedMore: ph('leaned even'),
  y1990: ph('by nineteen'),
  tilted: ph('it tilted'),
  five: ph('five and a'),
  closed: ph('italy closed'),
  fix: ph('the fix that'),
  gentle: ph('was gentle'),
  drilled: ph('they drilled'),
  high: ph('high side'),
  took: ph('took out soil'),
  little: ph('a little at'),
  sank: ph('slowly sank'),
  safe: ph('engineers say'),
  safeW: ph('now safe'),
  two: ph('two hundred years'),
  never: ph('and it can'),
  straightW: ph('truly straight'),
  builders: ph('its builders'),
  curved: ph('curved the upper'),
  banana: ph('shaped like a'),
  besides: ph('besides nobody'),
  ticket: ph('a ticket to'),
  straightTower: ph('straight tower of'),
};
const S = {
  hook: 0,
  why: T.soWhy - 0.05,
  clay: T.because - 0.05,
  y1934: T.y1934 - 0.05,
  y1990: T.y1990 - 0.05,
  fix: T.fix - 0.05,
  safe: T.safe - 0.05,
  banana: T.never - 0.05,
  ticket: T.besides - 0.05,
  end: VO_END + 0.3,
};
export const CUES = T;

// ------------------------------------------------------------------ scenes

// HOOK (frame 0): the scientist hauls the leaning tower back on a rope - "45 CM" - then lets go: STOPPED, ON PURPOSE.
const HookScene: React.FC<{t: number}> = ({t}) => {
  const gy = 1230;
  const pullEnd = T.fortyfive + 0.5;
  const lean = lerp(17, 9.5, prog(t, 0.25, pullEnd)) + jiggle(t, T.stopped, 1.6, 9, 5);
  const tx = 740;
  const s = 1.22;
  const top = topOf(tx, gy, s, lean);
  const old = topOf(tx, gy, s, 17);
  const pulling = t < T.stopped;
  const sx = 215 - (pulling ? 30 * prog(t, 0.25, pullEnd) : 30);
  const hand = handAt('rope', sx, gy + 18, 60);
  const sh = camShake(t, [[T.fortyfive, 7]]);
  return (
    <Stage cam={{s: lerp(1.07, 1, ease(t, 0, 1.4)), x: 540 + sh.x, y: 960 + sh.y}}>
      <Layer>
        <Piazza t={t} gy={gy} />
        {/* where it used to lean */}
        <line x1={tx} y1={gy} x2={old.x} y2={old.y} stroke={C.red} strokeWidth={9} strokeDasharray="22 16" strokeLinecap="round" />
        <Tower x={tx} y={gy} s={s} lean={lean} t={t} mood={t > T.purpose ? 'smug' : t > T.stopped ? 'happy' : 'worried'} sweat={pulling} look={{x: -6, y: 0}} />
        {pulling && <path d={`M ${hand.x} ${hand.y} Q ${(hand.x + top.x) / 2} ${(hand.y + top.y) / 2 + 40 - 30 * prog(t, 0.2, 1)} ${top.x - 40} ${top.y + 40}`} stroke={C.ink} strokeWidth={16} fill="none" strokeLinecap="round" />}
        {pulling && <path d={`M ${hand.x} ${hand.y} Q ${(hand.x + top.x) / 2} ${(hand.y + top.y) / 2 + 40 - 30 * prog(t, 0.2, 1)} ${top.x - 40} ${top.y + 40}`} stroke="#D9A066" strokeWidth={8} fill="none" strokeLinecap="round" />}
        {t > T.fortyfive && (
          <g opacity={prog(t, T.fortyfive, T.fortyfive + 0.2)}>
            <Arrow x1={old.x + 6} y1={old.y - 46} x2={top.x - 4} y2={top.y - 46} color={C.yellow} w={16} head={40} />
          </g>
        )}
        {t > T.fortyfive && <BigText x={540} y={352} text="45 CM" size={170 * slam(t, T.fortyfive)} fill={C.yellow} />}
        {t > T.fortyfive && <Pill x={540} y={158} text="ABOUT" size={36} s={pop(t, T.fortyfive + 0.1)} bg={PAPER} />}
        {t > T.stopped && <Stamp x={300} y={560} text="STOPPED" size={72} s={springIn(t, T.stopped, 0.5, 10)} />}
        {t > T.purpose && <Pill x={300} y={730} text="ON PURPOSE" size={50} s={springIn(t, T.purpose, 0.5, 10)} />}
      </Layer>
      <Sci t={t} x={sx} y={gy + 18} headR={60} poses={[[0, 'rope'], [T.stopped, 'thumbs']]} />
    </Stage>
  );
};

// "So why don't we just fix it all the way?"
const WhyScene: React.FC<{t: number}> = ({t}) => {
  const gy = 1230;
  return (
    <Stage cam={{s: punch(t, S.why)}}>
      <Layer>
        <Piazza t={t} gy={gy} />
        <g transform="rotate(-3 540 400)">
          <BigText x={540} y={300} text="WHY DON'T WE JUST" size={80 * slam(t, S.why + 0.05)} />
          <BigText x={540} y={480} text="FIX IT ALL THE WAY?" size={84 * slam(t, T.fixIt - 0.1)} fill={C.yellow} />
        </g>
        <Tower x={690} y={gy} s={0.98} lean={0} t={t} face={false} opacity={0.4 * prog(t, T.fixIt, T.fixIt + 0.3)} />
        <Tower x={690} y={gy} s={0.98} lean={9.5 + jiggle(t, S.why, 1.5, 8, 5)} t={t} mood="surprised" look={{x: -8, y: -2}} />
      </Layer>
      <Sci t={t} x={270} y={gy + 18} headR={62} poses={[[0, 'think']]} />
    </Stage>
  );
};

// Because fixing it nearly knocked it over: the tower stands on soft clay.
const ClayScene: React.FC<{t: number}> = ({t}) => {
  const gy = 1010;
  const lurch = jiggle(t, T.knocked, 9, 5.5, 1.6);
  const lean = 9.5 + Math.abs(lurch) + (t > T.soft ? 1.2 * Math.sin((t - T.soft) * 3) : 0);
  const sh = camShake(t, [[T.knocked, 12]]);
  const sink = t > T.soft ? 10 * prog(t, T.soft, T.soft + 0.6) : 0;
  return (
    <Stage cam={{s: punch(t, S.clay), x: 540 + sh.x, y: 960 + sh.y}}>
      <Layer>
        <Piazza t={t} gy={gy} soil wob={t > T.stands ? 1 : 0.3} />
        <Tower x={520} y={gy + 14 + sink} s={1} lean={lean} t={t} mood={t > T.knocked && t < T.stands ? 'scared' : 'worried'} sweat />
        <rect x={340} y={gy + 6} width={380} height={40} rx={16} fill={GRASS_D} stroke={C.ink} strokeWidth={5} />
        <BigText x={540} y={280} text="RISKY FIX" size={120 * slam(t, T.because + 0.25)} fill={C.yellow} />
        {t > T.soft - 0.15 && <Pill x={540} y={1215} text="SOFT CLAY" size={64} s={springIn(t, T.soft - 0.15, 0.5, 10)} bg={PAPER} />}
        {t > T.soft - 0.15 && (
          <g opacity={prog(t, T.soft, T.soft + 0.3)}>
            <Arrow x1={540} y1={1150} x2={540} y2={1075} color={PAPER} w={14} head={36} />
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// 1934: cement pumped into the base - and it leaned even more.
const CementScene: React.FC<{t: number}> = ({t}) => {
  const gy = 1010;
  const lean = 9.5 + 4.5 * prog(t, T.leanedMore, T.leanedMore + 0.7) + jiggle(t, T.leanedMore + 0.6, 1.2, 9, 5);
  const fill = prog(t, T.pumped, T.leanedMore + 0.3);
  const pumpIn = ease(t, S.y1934, S.y1934 + 0.7);
  const px = lerp(1150, 610, pumpIn);
  return (
    <Stage cam={{s: punch(t, S.y1934)}}>
      <Layer>
        <Piazza t={t} gy={gy} soil wob={0.3} />
        {/* grout spreading under the base */}
        {fill > 0 && <ellipse cx={500} cy={gy + 96} rx={40 + 150 * fill} ry={14 + 38 * fill} fill="#A9B2B9" stroke={C.ink} strokeWidth={6} />}
        {fill > 0 &&
          fill < 1 &&
          [0, 1, 2].map((i) => {
            const u = (t * 2.2 + i / 3) % 1;
            return <circle key={i} cx={lerp(px + 6, 540, u)} cy={lerp(gy - 4, gy + 80, u)} r={11} fill="#A9B2B9" stroke={C.ink} strokeWidth={4} />;
          })}
        <Tower x={450} y={gy + 14} s={1} lean={lean} t={t} mood={t > T.leanedMore ? 'scared' : 'worried'} sweat={t > T.leanedMore} look={{x: 8, y: 4}} />
        <rect x={270} y={gy + 6} width={380} height={40} rx={16} fill={GRASS_D} stroke={C.ink} strokeWidth={5} />
        <Sprite src="pump" name="pump" x={px + Math.sin(t * 40) * (fill > 0 && fill < 1 ? 2 : 0)} y={gy - 224} w={879} h={453} s={0.5} />
        <BigText x={540} y={290} text="1934" size={170 * slam(t, T.y1934 + 0.15)} fill={C.yellow} />
        {t > T.pumped && <Pill x={540} y={1215} text="CEMENT INTO THE BASE" size={46} s={springIn(t, T.pumped, 0.5, 10)} bg={PAPER} />}
        {t > T.leanedMore && <Stamp x={850} y={712} text="LEANED MORE" size={40} s={springIn(t, T.leanedMore + 0.25, 0.5, 10)} />}
      </Layer>
    </Stage>
  );
};

// By 1990: about 5.5 degrees, closed.
const ClosedScene: React.FC<{t: number}> = ({t}) => {
  const gy = 1230;
  const s = 1.2;
  const lean = 14;
  const top = topOf(600, gy, s, lean);
  const a = prog(t, T.tilted, T.five + 0.3);
  const R = 815;
  const ang = (lean * a * Math.PI) / 180;
  return (
    <Stage cam={{s: punch(t, t > T.closed ? T.closed : S.y1990)}}>
      <Layer>
        <Piazza t={t} gy={gy} />
        <Tower x={600} y={gy} s={s} lean={lean} t={t} mood={t > T.closed ? 'dizzy' : 'worried'} sweat={t < T.closed} />
        <line x1={600} y1={gy} x2={600} y2={gy - 880} stroke={PAPER} strokeWidth={8} strokeDasharray="20 16" opacity={prog(t, T.tilted - 0.2, T.tilted)} />
        {a > 0 && (
          <g>
            <path d={`M 600 ${gy - R} A ${R} ${R} 0 0 1 ${600 + Math.sin(ang) * R} ${gy - Math.cos(ang) * R}`} fill="none" stroke={C.red} strokeWidth={10} />
            <line x1={600} y1={gy} x2={600 + (top.x - 600) * 1.12} y2={gy + (top.y - gy) * 1.12} stroke={C.red} strokeWidth={8} strokeDasharray="20 16" opacity={a} />
          </g>
        )}
        <Pill x={300} y={290} text="BY 1990" size={62} s={springIn(t, T.y1990, 0.5, 10)} />
        {t > T.five - 0.1 && <BigText x={270} y={560} text="5.5°" size={160 * slam(t, T.five - 0.1)} fill={C.yellow} />}
        {t > T.five - 0.1 && <Pill x={262} y={655} text="ABOUT, OFF VERTICAL" size={30} s={pop(t, T.five + 0.2)} bg={PAPER} />}
        {t > T.closed && <Stamp x={262} y={930} text="CLOSED" size={70} rot={-10} s={springIn(t, T.closed, 0.5, 10)} />}
      </Layer>
    </Stage>
  );
};

// The gentle fix: drill under the high side, take out soil bit by bit, the tower sinks back.
const FixScene: React.FC<{t: number}> = ({t}) => {
  const gy = 1010;
  const back = prog(t, T.sank - 0.2, T.sank + 1.3);
  const lean = lerp(14, 9.5, back);
  const tx = 690;
  const rigIn = ease(t, S.fix + 0.1, T.gentle + 0.3);
  const rx = lerp(-560, 10, rigIn);
  const tip = {x: rx + 736 * 0.62, y: gy - 6 - 10 * 0.62};
  const bore = prog(t, T.drilled, T.high + 0.2);
  const endP = {x: tip.x + 150 * bore, y: tip.y + 128 * bore};
  const spin = t > T.drilled && t < T.sank ? Math.sin(t * 50) * 2 : 0;
  const top = topOf(tx, gy, 1, lean);
  const old = topOf(tx, gy, 1, 14);
  return (
    <Stage cam={{s: punch(t, t > T.drilled ? T.drilled : S.fix)}}>
      <Layer>
        <Piazza t={t} gy={gy} soil wob={0.25} />
        {/* bore hole + drill string under the HIGH side (the side away from the lean) */}
        {bore > 0 && (
          <g>
            <line x1={tip.x - 14} y1={tip.y - 12} x2={endP.x} y2={endP.y} stroke={C.ink} strokeWidth={30} strokeLinecap="round" />
            <line x1={tip.x - 14} y1={tip.y - 12} x2={endP.x} y2={endP.y} stroke="#8E9BA5" strokeWidth={18} strokeLinecap="round" strokeDasharray="14 10" strokeDashoffset={-t * 60} />
            <ellipse cx={endP.x + 26} cy={endP.y + 16} rx={52 * (1 - back * 0.85) * prog(t, T.took, T.took + 0.5)} ry={26 * (1 - back * 0.85) * prog(t, T.took, T.took + 0.5)} fill="#4A2F1B" stroke={C.ink} strokeWidth={5} />
          </g>
        )}
        <line x1={tx} y1={gy} x2={old.x} y2={old.y} stroke={C.red} strokeWidth={8} strokeDasharray="20 16" strokeLinecap="round" opacity={back > 0 ? 1 : 0} />
        <Tower x={tx} y={gy + 14 + 6 * back} s={1} lean={lean} t={t} mood={back > 0.5 ? 'happy' : t > T.drilled ? 'surprised' : 'worried'} look={{x: -10, y: 6}} />
        <rect x={tx - 190} y={gy + 6} width={380} height={40} rx={16} fill={GRASS_D} stroke={C.ink} strokeWidth={5} />
        <Sprite src="drill" name="drill" x={rx + spin} y={gy - 630 * 0.62 + 4} w={752} h={630} s={0.62} />
        {/* soil coming out, a little at a time */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const t0 = T.took + 0.15 + i * 0.42;
          const u = prog(t, t0, t0 + 0.7);
          if (u <= 0) return null;
          const pile = {x: 300 + (i % 3) * 50 + (i > 2 ? 25 : 0), y: gy - 16 - (i > 2 ? 34 : 0)};
          const x = lerp(endP.x, pile.x, u);
          const y = lerp(endP.y, pile.y, u) - Math.sin(u * Math.PI) * 60;
          return <ellipse key={i} cx={x} cy={y} rx={30} ry={22} fill={CLAY_D} stroke={C.ink} strokeWidth={5} />;
        })}
        <BigText x={540} y={270} text="THE GENTLE FIX" size={88 * slam(t, T.fix + 0.2)} fill={C.yellow} />
        {t > T.high - 0.1 && t < T.sank && (
          <g>
            <Pill x={300} y={470} text="HIGH SIDE" size={46} s={pop(t, T.high - 0.1)} />
            <g opacity={prog(t, T.high, T.high + 0.25)}>
              <Arrow x1={380} y1={525} x2={540} y2={940} color={C.yellow} w={14} head={38} />
            </g>
          </g>
        )}
        {t > T.took && <Pill x={540} y={1300} text="SOIL OUT, BIT BY BIT" size={46} s={springIn(t, T.took, 0.5, 10)} bg={PAPER} />}
        {back > 0.15 && (
          <g opacity={prog(t, T.sank + 0.2, T.sank + 0.5)}>
            <Arrow x1={old.x + 4} y1={old.y - 40} x2={top.x - 2} y2={top.y - 40} color={C.yellow} w={14} head={34} />
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// Safe for at least 200 years (engineers' estimate).
const SafeScene: React.FC<{t: number}> = ({t}) => {
  const gy = 1230;
  return (
    <Stage cam={{s: punch(t, S.safe)}}>
      <Layer>
        <Piazza t={t} gy={gy} />
        <Tower x={740} y={gy} s={1.1} lean={9.5 + jiggle(t, T.two, 1.2, 9, 5)} t={t} mood="happy" look={{x: -8, y: 0}} />
        {t > T.two - 0.1 && <BigText x={540} y={320} text="200+ YEARS" size={132 * slam(t, T.two - 0.1)} fill={C.yellow} />}
        {t > T.safeW - 0.1 && <Pill x={340} y={500} text="SAFE, ENGINEERS SAY" size={36} s={springIn(t, T.safeW - 0.1, 0.5, 10)} bg={PAPER} />}
      </Layer>
      <Sci t={t} x={270} y={gy + 18} headR={62} poses={[[0, 'thumbs']]} />
    </Stage>
  );
};

// Never truly straight: the builders bent the upper floors back - it is shaped like a banana.
const BananaScene: React.FC<{t: number}> = ({t}) => {
  const gy = 1230;
  const b = prog(t, T.curved - 0.1, T.curved + 1.2);
  const ban = t > T.banana - 0.05;
  const bs = springIn(t, T.banana - 0.05, 0.55, 9);
  return (
    <Stage cam={{s: punch(t, ban ? T.banana - 0.05 : S.banana)}}>
      <Layer>
        <Piazza t={t} gy={gy} />
        <line x1={300} y1={gy} x2={300} y2={gy - 860} stroke={PAPER} strokeWidth={8} strokeDasharray="20 16" opacity={0.9} />
        <Tower x={300} y={gy} s={1.2} lean={lerp(9.5, 15, b)} bend={-2.6 * b} t={t} mood={ban ? 'surprised' : 'happy'} look={{x: 10, y: -4}} />
        <BigText x={540} y={270} text="NEVER STRAIGHT" size={92 * slam(t, T.never + 0.5)} fill={C.yellow} />
        {t > T.builders && !ban && <Pill x={775} y={455} text="BUILT WITH A BEND" size={36} s={springIn(t, T.builders + 0.2, 0.5, 10)} bg={PAPER} />}
        {t > T.curved && !ban && (
          <g opacity={prog(t, T.curved, T.curved + 0.3)}>
            {[0, 1, 2].map((i) => (
              <Arrow key={i} x1={640} y1={690 + i * 120} x2={520 - i * 14} y2={690 + i * 120} color={C.yellow} w={14} head={36} />
            ))}
          </g>
        )}
        {ban && (
          <g transform={`translate(770 ${gy - 390}) scale(${bs * 0.86})`}>
            <g transform={`rotate(${-72 + jiggle(t, T.banana, 5, 8, 4)})`} data-obj="banana">
              <image href={staticFile('pisa/sprites/banana.png')} x={-402} y={-330} width={804} height={562} />
            </g>
            <Face x={120} y={10} s={1.0} mood="smug" open={blink(t, 5)} gap={46} look={{x: -8, y: 0}} />
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// Nobody buys a ticket to the Straight Tower of Pisa.
const TicketScene: React.FC<{t: number}> = ({t}) => {
  const gy = 1230;
  return (
    <Stage cam={{s: punch(t, S.ticket)}}>
      <Layer>
        <Piazza t={t} gy={gy} />
        <Tower x={760} y={gy} s={1.12} lean={0} t={t} mood="neutral" look={{x: -8, y: 0}} />
        <g transform={`translate(330 420) rotate(${-7 + jiggle(t, T.ticket, 4, 8, 5)}) scale(${springIn(t, T.ticket - 0.25, 0.5, 10)})`} data-skip="1">
          <g>
            <path d="M -262 -112 H 278 V -40 a 40 40 0 0 0 0 80 V 128 H -262 V 40 a 40 40 0 0 0 0 -80 Z" fill={C.ink} />
            <path d="M -270 -120 H 270 V -40 a 40 40 0 0 0 0 80 V 120 H -270 V 40 a 40 40 0 0 0 0 -80 Z" fill={C.yellow} stroke={C.ink} strokeWidth={INK_W} />
            <line x1={150} y1={-110} x2={150} y2={110} stroke={C.ink} strokeWidth={5} strokeDasharray="12 10" />
          </g>
          <text x={-30} y={-20} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={42} fill={C.ink}>STRAIGHT TOWER</text>
          <text x={-30} y={50} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={34} fill={C.ink}>ADMIT ONE</text>
        </g>
        {t > T.straightTower && <Stamp x={330} y={665} text="0 SOLD" size={92} rot={-9} s={springIn(t, T.straightTower + 0.15, 0.5, 10)} />}
      </Layer>
      <Sci t={t} x={300} y={gy + 18} headR={58} poses={[[0, 'shrug']]} />
    </Stage>
  );
};

const EndScene: React.FC<{t: number}> = ({t}) => {
  const t0 = S.end;
  const s = pop(t, t0 + 0.05, 0.5);
  return (
    <Stage>
      <Layer>
        <Sunburst t={t} cx={540} cy={960} />
        <g transform={`translate(540 1130) scale(${pop(t, t0 + 0.35)})`}>
          <rect x={-470 + 8} y={-46 + 8} width={940} height={92} rx={46} fill={C.ink} />
          <rect x={-470} y={-46} width={940} height={92} rx={46} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
          <text x={0} y={15} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={38} letterSpacing={2} fill={C.ink}>
            OBVIOUS FIXES. SURPRISING ANSWERS.
          </text>
        </g>
      </Layer>
      <Img src={staticFile('iceberg/wordmark.png')} style={{position: 'absolute', left: 540 - 450 * s, top: 830 - 80 * s, width: 900 * s}} />
    </Stage>
  );
};

const SCENES: Array<[number, React.FC<{t: number}>]> = [
  [S.hook, HookScene],
  [S.why, WhyScene],
  [S.clay, ClayScene],
  [S.y1934, CementScene],
  [S.y1990, ClosedScene],
  [S.fix, FixScene],
  [S.safe, SafeScene],
  [S.banana, BananaScene],
  [S.ticket, TicketScene],
  [S.end, EndScene],
];

// Separate cover (Still "PisaCover"): "CROOKED / ON PURPOSE?!" - the scientist hauling on the rope.
export const PisaCover: React.FC = () => {
  useFonts();
  const gy = 1560;
  const lean = 13;
  const top = topOf(760, gy, 1.2, lean);
  const hand = handAt('rope', 230, gy + 20, 92);
  return (
    <AbsoluteFill style={{backgroundColor: C.sky}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Piazza t={0.5} gy={gy} />
        <circle cx={760} cy={1200} r={400} fill="#9AD6FB" />
        <rect x={-50} y={gy} width={1180} height={500} fill={GRASS} />
        <line x1={-50} y1={gy} x2={1130} y2={gy} stroke={C.ink} strokeWidth={INK_W} />
        <line x1={760} y1={gy} x2={760} y2={gy - 800} stroke={PAPER} strokeWidth={9} strokeDasharray="22 16" />
        <Tower x={760} y={gy} s={1.2} lean={lean} t={0.3} mood="smug" look={{x: -8, y: 0}} />
        <path d={`M ${hand.x} ${hand.y} Q ${(hand.x + top.x) / 2} ${(hand.y + top.y) / 2 + 30} ${top.x - 40} ${top.y + 44}`} stroke={C.ink} strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d={`M ${hand.x} ${hand.y} Q ${(hand.x + top.x) / 2} ${(hand.y + top.y) / 2 + 30} ${top.x - 40} ${top.y + 44}`} stroke="#D9A066" strokeWidth={9} fill="none" strokeLinecap="round" />
        <RedCircle x={top.x - 60} y={top.y + 90} r={150} />
      </svg>
      <BigSci pose="rope" x={230 + 0} y={gy - 560} headR={92} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <g transform="rotate(-4 540 640)">
          <BigText x={540} y={560} text="CROOKED" size={150} fill={C.paper} />
          <BigText x={540} y={720} text="ON PURPOSE?!" size={104} fill={C.yellow} />
        </g>
      </svg>
      <Img src={staticFile('iceberg/wordmark.png')} style={{position: 'absolute', left: 540 - 210, top: 290, width: 420}} />
    </AbsoluteFill>
  );
};

type Cue = {f: string; at: number; db: number; len?: number};
const I = (n: string) => `iceberg/sfx/${n}`;
const SFX: Cue[] = [
  ...[S.why, S.clay, S.y1934, S.y1990, S.fix, S.safe, S.banana, S.ticket, S.end].map((at) => ({f: I('whoosh'), at: at - 0.05, db: -24})),
  {f: 'titanic/sfx/winch', at: 0.2, db: -20, len: 2.2},
  {f: I('stamp'), at: T.fortyfive, db: -13},
  {f: I('stamp'), at: T.stopped, db: -12},
  {f: I('pop'), at: T.purpose, db: -18},
  {f: I('stamp'), at: T.fixIt - 0.1, db: -14},
  {f: 'titanic/sfx/groan', at: T.knocked - 0.1, db: -16, len: 2},
  {f: I('pop'), at: T.soft - 0.15, db: -18},
  {f: I('stamp'), at: T.y1934 + 0.15, db: -13},
  {f: 'plastic/sfx/factory', at: T.pumped, db: -24, len: 1.6},
  {f: 'titanic/sfx/groan', at: T.leanedMore, db: -18, len: 1.6},
  {f: I('stamp'), at: T.leanedMore + 0.25, db: -13},
  {f: I('pop'), at: T.y1990, db: -18},
  {f: I('stamp'), at: T.five - 0.1, db: -13},
  {f: I('stamp'), at: T.closed, db: -12},
  {f: I('pop'), at: T.fix + 0.2, db: -18},
  {f: 'core/sfx/drill', at: T.drilled, db: -22, len: 1.6},
  ...[0, 1, 2, 3, 4, 5].map((i) => ({f: I('pop'), at: T.took + 0.15 + i * 0.42, db: -22})),
  {f: 'titanic/sfx/groan', at: T.sank - 0.2, db: -22, len: 1.5},
  {f: 'lightning/sfx/ding', at: T.safeW, db: -18},
  {f: I('stamp'), at: T.two - 0.1, db: -13},
  {f: I('stamp'), at: T.never + 0.5, db: -14},
  {f: 'titanic/sfx/groan', at: T.curved, db: -22, len: 1.3},
  {f: I('pop'), at: T.banana - 0.05, db: -16},
  {f: 'bbstream/sfx/cash', at: T.ticket - 0.25, db: -20},
  {f: I('stamp'), at: T.straightTower + 0.15, db: -12},
  {f: I('pop'), at: S.end + 0.05, db: -18},
];

export const PisaShort: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const root = useRef<HTMLDivElement>(null);
  const probe = Boolean((getInputProps() as {probe?: boolean}).probe);
  let Scene = SCENES[0][1];
  for (const [st, Sc] of SCENES) if (t >= st) Scene = Sc;
  return (
    <AbsoluteFill style={{backgroundColor: C.sky}} ref={root}>
      <Scene t={t} />
      {probe && <LayoutProbe root={root} frame={frame} width={W} />}
      <Captions t={t} hide={t >= S.end} />
      <Sequence from={Math.round(0.05 * FPS)} layout="none">
        <Audio src={staticFile('pisa/vo/vo.wav')} />
      </Sequence>
      {SFX.map((c, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(c.at * FPS))} durationInFrames={c.len ? Math.max(1, Math.round(c.len * FPS)) : undefined} layout="none">
          <Audio
            src={staticFile(`${c.f}.wav`)}
            volume={(f) => Math.pow(10, c.db / 20) * (c.len ? clamp((c.len * FPS - f) / (0.5 * FPS)) * clamp(f / (0.3 * FPS)) : 1)}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
