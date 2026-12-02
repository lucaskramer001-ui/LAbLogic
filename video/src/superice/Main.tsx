import React, {useRef} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {FPS, END, VO_END, ph} from './timing';
import {Captions} from './Captions';
import {Sci} from '../iceberg/Sci';
import {BigText, C, FONT_DISPLAY, Face, INK_W, Pill, Sun, Sunburst, Thermo} from '../iceberg/art';
import {clamp, easeOutCubic, lerp, pop, prog, rnd} from '../iceberg/anim';
import {Arrow, Stamp} from '../sun/space';
import {BigSci, RedCircle} from '../thumb/SunThumbs';
import {LayoutProbe, useFonts} from '../iceberglong/kit';
import {blink, camShake, ease, jiggle, springIn} from '../kit/motion';

// "Why don't we just build with ice?" - topical Short (BioPykrete "super ice", Hebrew University of Jerusalem, 2026)
// + the WWII ice aircraft carrier (Project Habakkuk). 1080x1920, 1080p, cover = separate Still SuperIceCover.
// Higgsfield props (ice carrier, ice cube, concrete block, glacier) with code faces; NASA photos (glacier, ice runway).

export const DURATION_FRAMES = Math.ceil(END * FPS);
const W = 1080;
const H = 1920;
const NIGHT = '#16304F';
const RAY_A = '#1C3A5E';
const RAY_B = '#24476F';
const PAPER = '#FFF8E7';
const ICE = '#BFE6FA';
const ICE_D = '#7FC4EA';
const WATER = '#2D78C4';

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
const until = (t: number, t1: number) => 1 - prog(t, t1 - 0.25, t1, (u) => u);
const slam = (t: number, t0: number) => {
  const st = clamp((t - t0) / 0.16);
  return t < t0 ? 0 : st < 1 ? lerp(1.12, 1, st) : 1;
};

// ------------------------------------------------------------------ backgrounds & props

// Cold night sunburst with drifting snow.
const Frost: React.FC<{t: number; cx?: number; cy?: number}> = ({t, cx = 540, cy = 800}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill={NIGHT} />
    {Array.from({length: 16}).map((_, i) => {
      const a0 = (i / 16) * Math.PI * 2 + t * 0.03;
      const a1 = a0 + Math.PI / 16;
      const R = 2800;
      return <path key={i} d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R} L ${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R} Z`} fill={i % 2 ? RAY_A : RAY_B} />;
    })}
    {Array.from({length: 46}).map((_, i) => {
      const x = rnd(i) * 1080 + Math.sin(t * 0.8 + i) * 20;
      const y = ((rnd(i + 31) * 2000 + t * (40 + (i % 4) * 18)) % 2000) - 40;
      return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 2} fill="#fff" opacity={0.75} />;
    })}
  </g>
);
const Warm: React.FC<{t: number; cx?: number; cy?: number}> = ({t, cx = 540, cy = 900}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill={C.sky} />
    <Sunburst t={t} cx={cx} cy={cy} />
  </g>
);

// Real photo on a Polaroid card (overlay children in photo pixels 0..w, 0..h).
const Photo: React.FC<{src: string; iw: number; ih: number; x: number; y: number; w: number; t: number; t0: number; t1?: number; rot?: number; credit?: string; label?: string; children?: React.ReactNode}> = ({
  src,
  iw,
  ih,
  x,
  y,
  w,
  t,
  t0,
  t1 = 1e9,
  rot = -3,
  credit,
  label,
  children,
}) => {
  const s = springIn(t, t0, 0.6, 10) * until(t, t1);
  if (s <= 0.001) return null;
  const h = (w * ih) / iw;
  const pad = 20;
  const bottom = credit ? 56 : pad;
  const zoom = 1 + 0.05 * clamp((t - t0) / 6);
  const id = `ph-${src}-${Math.round(x)}`;
  const W2 = w + pad * 2;
  const H2 = h + pad + bottom;
  const lw = label ? label.length * 30 * 0.62 + 40 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + jiggle(t, t0, 4, 4, 5)}) scale(${s})`}>
      <rect x={-W2 / 2 + 12} y={-H2 / 2 + 14} width={W2} height={H2} rx={10} fill={C.ink} />
      <rect x={-W2 / 2} y={-H2 / 2} width={W2} height={H2} rx={10} fill="#fff" stroke={C.ink} strokeWidth={INK_W} />
      <clipPath id={id}>
        <rect x={-w / 2} y={-H2 / 2 + pad} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <image href={staticFile(`superice/photos/${src}.jpg`)} x={-(w * zoom) / 2} y={-H2 / 2 + pad + (h - h * zoom) / 2} width={w * zoom} height={h * zoom} preserveAspectRatio="xMidYMid slice" />
        <g transform={`translate(${-w / 2} ${-H2 / 2 + pad})`}>{children}</g>
      </g>
      <rect x={-w / 2} y={-H2 / 2 + pad} width={w} height={h} fill="none" stroke={C.ink} strokeWidth={4} />
      {credit && (
        <text x={0} y={H2 / 2 - 18} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={22} fill="#555">
          {credit}
        </text>
      )}
      {label && (
        <g transform={`translate(${-w / 2 + 16 + lw / 2} ${-H2 / 2 + pad + 36})`} data-label={label}>
          <rect x={-lw / 2 + 5} y={-17} width={lw} height={44} rx={22} fill={C.ink} />
          <rect x={-lw / 2} y={-22} width={lw} height={44} rx={22} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
          <text x={0} y={10} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={800} fontSize={27} fill={C.ink}>
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

type PropDef = {src: string; w: number; h: number; fx: number; fy: number; fs: number};
const P: Record<'carrier' | 'icecube' | 'concrete' | 'glacier', PropDef> = {
  carrier: {src: 'superice/sprites/carrier.png', w: 1254, h: 613, fx: 587, fy: 462, fs: 1.15},
  icecube: {src: 'superice/sprites/icecube.png', w: 634, h: 571, fx: 267, fy: 300, fs: 1.25},
  concrete: {src: 'superice/sprites/concrete.png', w: 898, h: 581, fx: 391, fy: 311, fs: 1.3},
  glacier: {src: 'superice/sprites/glacier.png', w: 1012, h: 650, fx: 506, fy: 325, fs: 1},
};
// (x, y) = face/body point; drip 0..1 = melting drops, sweat for worry.
const Prop: React.FC<{k: keyof typeof P; x: number; y: number; s?: number; t: number; mood?: Mood; rot?: number; face?: boolean; drip?: number; seed?: number; sx?: number; sy?: number}> = ({
  k,
  x,
  y,
  s = 1,
  t,
  mood = 'happy',
  rot = 0,
  face = true,
  drip = 0,
  seed = 0,
  sx = 1,
  sy = 1,
}) => {
  const d = P[k];
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 1.3 + seed) * 4 * s}) rotate(${rot}) scale(${s * sx} ${s * sy})`}>
      <g data-obj={k}>
        <image href={staticFile(d.src)} x={-d.fx} y={-d.fy} width={d.w} height={d.h} />
      </g>
      {drip > 0 &&
        Array.from({length: 5}).map((_, i) => {
          const u = (t * 0.9 + i / 5) % 1;
          const dx = -d.fx + d.w * (0.2 + 0.15 * i);
          return <path key={i} d={`M ${dx} ${d.h - d.fy - 20 + u * 140} q 14 22 0 34 q -14 -12 0 -34 Z`} fill={ICE_D} stroke={C.ink} strokeWidth={4} opacity={drip * (1 - u)} />;
        })}
      {face && <Face x={0} y={0} s={d.fs} mood={mood} open={blink(t, seed + 1)} gap={46} />}
    </g>
  );
};

// Simple outlined text.
const Lbl: React.FC<{x: number; y: number; text: string; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, text, size = 48, fill = PAPER, anchor = 'middle'}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={size} fill={fill} stroke={C.ink} strokeWidth={size * 0.2} paintOrder="stroke fill" strokeLinejoin="round">
    {text}
  </text>
);

// ------------------------------------------------------------------ timeline

const T = {
  ten: ph('ten times'),
  concrete: ph('about as strong'),
  y1943: ph('but in'),
  never: ph('never left'),
  whyQ: ph('why'),
  build: ph('so why'),
  poles: ph('near the poles'),
  thisYear: ph('this year'),
  mixed: ph('mixed ice'),
  lab: ph('in lab tests'),
  crush: ph('ten times the crushing'),
  idea: ph('the idea is old'),
  ww2: ph('in world war'),
  pykrete: ph('ice mixed with wood'),
  long: ph('it would have'),
  model: ph('they built a'),
  wrong: ph('so what went'),
  melts: ph('first ice melts'),
  fridge: ph('the ship needed'),
  creeps: ph('second ice creeps'),
  sags: ph('even below'),
  glaciers: ph("that's how glaciers"),
  stop: ph('to stop it'),
  minus16: ph('minus sixteen'),
  costs: ph('costs rose'),
  planes: ph('new longrange'),
  shelved: ph('the project was shelved'),
  melted: ph('the test model melted'),
  bottom: ph('its remains'),
  newIce: ph('the new super ice'),
  chance: ph('its best chance'),
  coldFree: ph('and the cold is free'),
  strong: ph('ice can be'),
  forever: ph('it just has to'),
};
const S = {
  hook: 0,
  build: T.build - 0.05,
  lab: T.poles - 0.05,
  ww2: T.idea - 0.05,
  melt: T.wrong - 0.05,
  creep: T.creeps - 0.05,
  shelved: T.costs - 0.05,
  future: T.newIce - 0.05,
  outro: T.strong - 0.05,
  end: VO_END + 0.3,
};

// ------------------------------------------------------------------ scenes

// HOOK (frame 0): ice cube vs concrete block, "10X STRONGER", "= CONCRETE"; then the 1943 ice warship stuck in its lake.
const HookScene: React.FC<{t: number}> = ({t}) => {
  const ship = t > T.y1943 - 0.1;
  const sh = camShake(t, [[T.never, 8]]);
  return (
    <Stage cam={{s: lerp(1.08, 1, ease(t, 0, 1.6)), x: 540 + sh.x, y: 960 + sh.y}}>
      <Layer>
        <Frost t={t} cx={540} cy={760} />
        {!ship && (
          <g>
            <Prop k="icecube" x={300} y={820} s={0.62} t={t} mood={t > T.ten ? 'smug' : 'happy'} />
            <Prop k="concrete" x={790} y={830} s={0.42} t={t} mood={t > T.concrete ? 'surprised' : 'neutral'} seed={2} />
            {t > T.ten && <BigText x={540} y={420} text="10X STRONGER" size={110 * slam(t, T.ten)} fill={C.yellow} />}
            {t > T.concrete && (
              <g transform={`translate(540 1180) scale(${springIn(t, T.concrete, 0.5, 10)})`}>
                <Pill x={0} y={0} text="≈ AS STRONG AS CONCRETE" size={46} />
              </g>
            )}
          </g>
        )}
        {ship && (
          <g>
            <rect x={-300} y={980} width={1680} height={1300} fill={WATER} />
            {Array.from({length: 6}).map((_, i) => (
              <path key={i} d={`M ${80 + i * 170 + Math.sin(t * 2 + i) * 14} ${1010 + (i % 2) * 40} q 30 -16 60 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
            ))}
            <Prop k="carrier" x={540} y={950} s={0.72} t={t} mood={t > T.never ? 'worried' : 'happy'} />
            <BigText x={540} y={330} text="1943" size={170 * slam(t, T.y1943 + 0.3)} fill={C.yellow} />
            {t > T.never && <Stamp x={540} y={505} text="NEVER LEFT ITS LAKE" size={52} s={springIn(t, T.never, 0.5, 10)} />}
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// "So why don't we just build with ice?"
const BuildScene: React.FC<{t: number}> = ({t}) => (
  <Stage cam={{s: punch(t, S.build)}}>
    <Layer>
      <Frost t={t} cx={540} cy={700} />
      <g transform="rotate(-3 540 500)">
        <BigText x={540} y={340} text="WHY DON'T WE JUST" size={80 * slam(t, S.build + 0.05)} />
        <BigText x={540} y={545} text="BUILD WITH ICE?" size={94 * slam(t, S.build + 0.4)} fill={C.yellow} />
      </g>
      <Prop k="icecube" x={760} y={1020} s={0.5} t={t} mood="happy" />
    </Layer>
    <Sci t={t} x={300} y={1340} headR={64} poses={[[0, 'think']]} />
  </Stage>
);

// Free near the poles; Hebrew University recipe; crush test ice vs super ice.
const LabScene: React.FC<{t: number}> = ({t}) => {
  const test = t > T.lab - 0.1;
  const press = prog(t, T.lab + 0.4, T.crush + 0.6);
  return (
    <Stage cam={{s: punch(t, test ? T.lab : S.lab)}}>
      <Layer>
        <Frost t={t} cx={540} cy={900} />
        {!test && (
          <g>
            <Prop k="icecube" x={540} y={760} s={0.7} t={t} mood="smug" />
            <g transform={`translate(880 440) rotate(12) scale(${pop(t, T.poles + 0.6)})`}>
              <rect x={-110 + 6} y={-50 + 6} width={220} height={100} rx={16} fill={C.ink} />
              <rect x={-110} y={-50} width={220} height={100} rx={16} fill={C.yellow} stroke={C.ink} strokeWidth={6} />
              <text x={0} y={20} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={56} fill={C.ink}>
                FREE
              </text>
            </g>
            {t > T.thisYear && <Pill x={540} y={330} text="HEBREW UNIVERSITY OF JERUSALEM, 2026" size={32} s={pop(t, T.thisYear + 0.2)} bg={PAPER} />}
            {t > T.mixed && (
              <g>
                {[
                  ['ICE', ICE, T.mixed],
                  ['PLANT FIBERS', '#8FD16A', T.mixed + 0.9],
                  ['PROTEIN', '#F7A8C8', T.mixed + 2],
                ].map(([lab, col, t0], i) => (
                  <g key={lab as string} transform={`translate(${200 + i * 340} 1150) scale(${pop(t, t0 as number)})`}>
                    <circle r={70} fill={col as string} stroke={C.ink} strokeWidth={INK_W} />
                    {i === 1 && <path d="M -40 -20 q 40 30 80 0 M -40 10 q 40 30 80 0" stroke={C.ink} strokeWidth={6} fill="none" />}
                    {i === 2 && <path d="M -30 0 q 10 -30 30 0 t 30 0" stroke={C.ink} strokeWidth={6} fill="none" />}
                    <Lbl x={0} y={120} text={lab as string} size={34} />
                  </g>
                ))}
                {t > T.mixed + 0.9 && <Lbl x={370} y={1170} text="+" size={70} />}
                {t > T.mixed + 2 && <Lbl x={710} y={1170} text="+" size={70} />}
              </g>
            )}
          </g>
        )}
        {test && (
          <g>
            <Lbl x={290} y={260} text="NORMAL ICE" size={44} />
            <Lbl x={790} y={260} text="SUPER ICE" size={44} fill={C.yellow} />
            {[290, 790].map((x, i) => {
              const crushY = i === 0 ? lerp(470, 640, press) : lerp(470, 560, prog(t, T.lab + 0.4, T.lab + 1.4));
              const broken = i === 0 && press > 0.45;
              return (
                <g key={x}>
                  <rect x={x - 170 + 8} y={crushY - 70 + 8} width={340} height={70} rx={10} fill={C.ink} />
                  <rect x={x - 170} y={crushY - 70} width={340} height={70} rx={10} fill="#8E9BA5" stroke={C.ink} strokeWidth={6} />
                  <rect x={x - 20} y={crushY - 170} width={40} height={100} fill="#6E7A84" stroke={C.ink} strokeWidth={5} />
                  {!broken ? (
                    <Prop k="icecube" x={x} y={i === 0 ? 800 : 790} s={0.42} t={t} mood={i === 0 ? (press > 0.2 ? 'scared' : 'worried') : 'smug'} seed={i} />
                  ) : (
                    <g>
                      {Array.from({length: 7}).map((_, j) => (
                        <path key={j} d={`M ${x - 140 + j * 42} 880 l 30 -${40 + rnd(j) * 50} l 30 ${40 + rnd(j + 2) * 50} Z`} fill={ICE} stroke={C.ink} strokeWidth={5} />
                      ))}
                    </g>
                  )}
                </g>
              );
            })}
            {t > T.crush && <BigText x={540} y={1180} text="~10X THE FORCE" size={100 * slam(t, T.crush + 0.6)} fill={C.yellow} />}
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// WWII: pykrete aircraft carrier, ~600 m, test model on a lake in Canada.
const Ww2Scene: React.FC<{t: number}> = ({t}) => {
  const lake = t > T.model - 0.1;
  return (
    <Stage cam={{s: punch(t, lake ? T.model : S.ww2)}}>
      <Layer>
        <Frost t={t} cx={540} cy={700} />
        <rect x={-300} y={1040} width={1680} height={1300} fill={WATER} />
        {!lake && (
          <g>
            <BigText x={540} y={360} text="WORLD WAR II" size={96 * slam(t, T.ww2)} fill={C.yellow} />
            <Prop k="carrier" x={540} y={990} s={0.78} t={t} mood="smug" />
            {t > T.pykrete - 0.2 && <Pill x={540} y={520} text="PYKRETE = ICE + WOOD PULP" size={46} s={pop(t, T.pykrete - 0.2)} />}
            {t > T.long && (
              <g opacity={prog(t, T.long, T.long + 0.4)}>
                <path d="M 90 1210 L 990 1210" stroke={C.yellow} strokeWidth={10} />
                <path d="M 90 1180 L 90 1240 M 990 1180 L 990 1240" stroke={C.yellow} strokeWidth={10} />
                <Lbl x={540} y={1300} text="~600 METERS LONG" size={56} fill={C.yellow} />
              </g>
            )}
          </g>
        )}
        {lake && (
          <g>
            <Pill x={540} y={360} text="1943: TEST MODEL" size={50} s={pop(t, T.model)} />
            <Pill x={540} y={470} text="PATRICIA LAKE, ALBERTA, CANADA" size={34} s={pop(t, T.model + 0.5)} bg={PAPER} />
            <Prop k="carrier" x={540} y={1000} s={0.34} t={t} mood="happy" />
            {Array.from({length: 9}).map((_, i) => (
              <path key={i} d={`M ${-40 + i * 140} 1040 l 70 -${80 + (i % 3) * 60} l 70 ${80 + (i % 3) * 60} Z`} fill="#3E7D5A" stroke={C.ink} strokeWidth={5} opacity={i === 3 || i === 4 || i === 5 ? 0 : 1} />
            ))}
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// Problem 1: ice melts -> giant refrigeration plant.
const MeltScene: React.FC<{t: number}> = ({t}) => (
  <Stage cam={{s: punch(t, t > T.melts ? T.melts : S.melt)}}>
    <Layer>
      <Warm t={t} cx={540} cy={1000} />
      <Sun x={880} y={260} r={100} t={t} />
      <rect x={-300} y={1080} width={1680} height={1300} fill={WATER} />
      {t < T.melts && <BigText x={540} y={420} text="SO WHAT WENT WRONG?" size={64 * slam(t, T.wrong)} />}
      {t > T.melts && <Pill x={480} y={330} text="1. ICE MELTS" size={60} s={springIn(t, T.melts, 0.5, 10)} bg={C.red} fg={PAPER} />}
      <Prop k="carrier" x={540} y={1030} s={0.66} t={t} mood={t > T.melts ? 'worried' : 'neutral'} drip={t > T.melts ? 1 : 0} />
      {t > T.fridge && (
        <g transform={`translate(540 660) scale(${springIn(t, T.fridge, 0.6, 10)})`}>
          <rect x={-230 + 10} y={-110 + 10} width={460} height={220} rx={24} fill={C.ink} />
          <rect x={-230} y={-110} width={460} height={220} rx={24} fill="#E8F4FA" stroke={C.ink} strokeWidth={INK_W} />
          {[-140, -70, 0, 70, 140].map((x) => (
            <line key={x} x1={x} y1={-80} x2={x} y2={80} stroke={ICE_D} strokeWidth={10} />
          ))}
          <Lbl x={0} y={20} text="REFRIGERATION" size={46} fill={C.sky} />
          <path d="M -160 110 L -160 250 M 160 110 L 160 250" stroke="#6E7A84" strokeWidth={18} />
          {[0, 1, 2].map((i) => {
            const u = (t * 0.9 + i / 3) % 1;
            return <text key={i} x={-200 + i * 160} y={-125 - u * 30} fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={50} fill="#fff" opacity={1 - u}>❄</text>;
          })}
        </g>
      )}
    </Layer>
  </Stage>
);

// Problem 2: ice creeps (sags under load), glaciers flow (real photo), keep it at -16 C.
const CreepScene: React.FC<{t: number}> = ({t}) => {
  const photo = t > T.glaciers - 0.1 && t < T.stop;
  const cold = t > T.stop - 0.1;
  const sag = prog(t, T.sags + 0.3, T.glaciers - 0.2);
  return (
    <Stage cam={{s: punch(t, cold ? T.stop : photo ? T.glaciers : S.creep)}}>
      <Layer>
        <Frost t={t} cx={540} cy={800} />
        <Pill x={480} y={330} text="2. ICE CREEPS" size={60} s={springIn(t, T.creeps, 0.5, 10)} bg={C.red} fg={PAPER} />
        {!photo && !cold && (
          <g>
            {/* ice beam between two supports, sagging under a weight */}
            <rect x={120} y={860} width={90} height={300} fill="#8E9BA5" stroke={C.ink} strokeWidth={6} />
            <rect x={870} y={860} width={90} height={300} fill="#8E9BA5" stroke={C.ink} strokeWidth={6} />
            <path d={`M 120 780 Q 540 ${780 + sag * 260} 960 780 L 960 860 Q 540 ${860 + sag * 260} 120 860 Z`} fill={ICE} stroke={C.ink} strokeWidth={INK_W} />
            <g transform={`translate(540 ${700 + sag * 130})`}>
              <rect x={-110 + 8} y={-90 + 8} width={220} height={180} rx={14} fill={C.ink} />
              <rect x={-110} y={-90} width={220} height={180} rx={14} fill="#555B6E" stroke={C.ink} strokeWidth={6} />
              <Lbl x={0} y={20} text="HEAVY" size={44} />
            </g>
            {t > T.sags && <Pill x={540} y={1300} text="EVEN BELOW FREEZING" size={42} s={pop(t, T.sags + 0.3)} bg={PAPER} />}
          </g>
        )}
        {photo && (
          <g>
            <Photo src="glacier" iw={1000} ih={666} x={540} y={760} w={860} t={t} t0={T.glaciers - 0.1} rot={-2} credit="NASA, HEIMDAL GLACIER, GREENLAND" label="ICE THAT FLOWS">
              <g opacity={prog(t, T.glaciers + 0.6, T.glaciers + 1)}>
                {[0, 1, 2].map((i) => {
                  const u = ((t - T.glaciers) * 0.5 + i / 3) % 1;
                  return <Arrow key={i} x1={520 + u * 40} y1={120 + u * 300} x2={560 + u * 40} y2={210 + u * 300} color={C.yellow} w={14} head={34} />;
                })}
              </g>
            </Photo>
          </g>
        )}
        {cold && (
          <g>
            <g transform={`translate(300 1200) scale(${pop(t, T.stop + 0.2)})`}>
              <Thermo x={0} y={0} level={lerp(0.6, 0.12, prog(t, T.stop + 0.5, T.minus16 + 0.4))} s={1.3} />
            </g>
            {t > T.minus16 - 0.1 && <BigText x={700} y={620} text="-16 °C" size={160 * slam(t, T.minus16 - 0.1)} fill={ICE} />}
            {t > T.minus16 && <Pill x={700} y={790} text="ALL. THE. TIME." size={52} s={pop(t, T.minus16 + 0.6)} />}
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// Shelved: costs, long-range planes, model melted, remains at the bottom of the lake.
const ShelvedScene: React.FC<{t: number}> = ({t}) => {
  const sink = t > T.melted - 0.1;
  const u = prog(t, T.melted, T.bottom + 1.4);
  return (
    <Stage cam={{s: punch(t, sink ? T.melted : S.shelved)}}>
      <Layer>
        <Frost t={t} cx={540} cy={700} />
        {!sink && (
          <g>
            <g transform={`translate(300 620) scale(${pop(t, T.costs + 0.2)})`}>
              <circle r={130} fill={C.yellow} stroke={C.ink} strokeWidth={INK_W} />
              <Lbl x={0} y={30} text="$$$" size={84} fill={C.ink} />
              <Arrow x1={150} y1={60} x2={150} y2={-110} color={C.red} w={22} head={50} />
            </g>
            <g transform={`translate(${lerp(1200, 760, prog(t, T.planes, T.planes + 1))} 640) rotate(-8) scale(1.4)`}>
              <path d="M -120 0 L 120 -10 L 140 0 L 120 10 Z" fill="#9AA5AD" stroke={C.ink} strokeWidth={5} />
              <path d="M -10 -4 L -40 -90 L 10 -90 L 30 -4 Z M -10 4 L -40 90 L 10 90 L 30 4 Z M -110 -2 L -130 -40 L -100 -40 L -90 -2 Z" fill="#B7C2CA" stroke={C.ink} strokeWidth={5} />
            </g>
            {t > T.planes && <Pill x={760} y={820} text="LONG-RANGE PLANES" size={34} s={pop(t, T.planes + 0.4)} bg={PAPER} />}
            {t > T.shelved && <Stamp x={540} y={1150} text="SHELVED" size={110} s={springIn(t, T.shelved + 0.2, 0.5, 10)} />}
          </g>
        )}
        {sink && (
          <g>
            <rect x={-300} y={760} width={1680} height={1300} fill={WATER} />
            <rect x={-300} y={1260} width={1680} height={800} fill="#1F5E9E" />
            <g opacity={1 - prog(t, T.bottom + 0.6, T.bottom + 1.4) * 0.4}>
              <Prop k="carrier" x={540} y={lerp(720, 1200, u)} s={0.45} sy={lerp(1, 0.55, u)} t={t} mood="dizzy" drip={1 - u} />
            </g>
            {Array.from({length: 7}).map((_, i) => {
              const b = (t * 0.7 + i / 7) % 1;
              return <circle key={i} cx={420 + i * 40 + Math.sin(t * 3 + i) * 10} cy={1150 - b * 380} r={8 + (i % 3) * 5} fill="none" stroke="#fff" strokeWidth={4} opacity={(1 - b) * u} />;
            })}
            <Pill x={540} y={360} text="THE MODEL MELTED" size={52} s={pop(t, T.melted)} />
            {t > T.bottom && <Pill x={540} y={480} text="ITS REMAINS: ON THE LAKE BOTTOM" size={36} s={pop(t, T.bottom + 0.2)} bg={PAPER} />}
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// Future: open questions; Antarctica's real ice runway; the cold is free.
const FutureScene: React.FC<{t: number}> = ({t}) => {
  const ant = t > T.chance - 0.1;
  return (
    <Stage cam={{s: punch(t, ant ? T.chance : S.future)}}>
      <Layer>
        <Frost t={t} cx={540} cy={800} />
        {!ant && (
          <g>
            <Prop k="icecube" x={540} y={700} s={0.66} t={t} mood="worried" />
            {['MELTING?', 'REFREEZING?', 'YEARS OF WEIGHT?'].map((q, i) => (
              <g key={q} transform={`translate(540 ${1060 + i * 110}) scale(${pop(t, T.newIce + 0.8 + i * 0.7)})`}>
                <Pill x={0} y={0} text={q} size={44} bg={i === 1 ? C.yellow : PAPER} />
              </g>
            ))}
          </g>
        )}
        {ant && (
          <g>
            <Photo src="icerunway" iw={1000} ih={631} x={540} y={720} w={860} t={t} t0={T.chance - 0.1} rot={-2} credit="NASA, MCMURDO STATION, ANTARCTICA" label="A REAL RUNWAY MADE OF SEA ICE" />
            {t > T.coldFree && (
              <g transform={`translate(540 1210) scale(${springIn(t, T.coldFree, 0.5, 10)})`}>
                <Pill x={0} y={0} text="THE COLD IS FREE" size={58} />
              </g>
            )}
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// Outro: as strong as concrete... if it stays cold forever.
const OutroScene: React.FC<{t: number}> = ({t}) => (
  <Stage cam={{s: punch(t, t > T.forever ? T.forever : S.outro)}}>
    <Layer>
      <Frost t={t} cx={540} cy={800} />
      <BigText x={540} y={380} text="AS STRONG AS CONCRETE" size={62 * slam(t, T.strong + 0.2)} fill={PAPER} />
      {t > T.forever && <BigText x={540} y={520} text="...IF IT STAYS COLD" size={84 * slam(t, T.forever + 0.3)} fill={ICE} />}
      {t > T.forever + 1 && <BigText x={540} y={690} text="FOREVER" size={110 * slam(t, T.forever + 1)} fill={C.yellow} />}
      <Prop k="icecube" x={360} y={1060} s={0.55} t={t} mood={t > T.forever ? 'smug' : 'happy'} />
      <Prop k="concrete" x={790} y={1080} s={0.36} t={t} mood="neutral" seed={2} />
    </Layer>
  </Stage>
);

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
  [S.build, BuildScene],
  [S.lab, LabScene],
  [S.ww2, Ww2Scene],
  [S.melt, MeltScene],
  [S.creep, CreepScene],
  [S.shelved, ShelvedScene],
  [S.future, FutureScene],
  [S.outro, OutroScene],
  [S.end, EndScene],
];

// Separate cover (Still "SuperIceCover"): "1943 / WARSHIP?!" - the ice carrier, scientist in the "shrug" pose.
export const SuperIceCover: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{backgroundColor: NIGHT}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Frost t={0.5} cx={620} cy={1150} />
        <circle cx={620} cy={1150} r={360} fill="#2F5E8E" />
        <rect x={-50} y={1260} width={1180} height={700} fill={WATER} />
        <Prop k="carrier" x={620} y={1210} s={0.72} t={0.3} mood="smug" />
        <RedCircle x={600} y={1240} r={190} />

      </svg>
      <BigSci pose="shrug" x={180} y={1430} headR={92} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <g transform="rotate(-4 540 640)">
          <BigText x={540} y={560} text="1943" size={170} fill={C.paper} />
          <BigText x={540} y={730} text="WARSHIP?!" size={128} fill={C.yellow} />
        </g>
      </svg>
      <Img src={staticFile('iceberg/wordmark.png')} style={{position: 'absolute', left: 540 - 210, top: 290, width: 420}} />
    </AbsoluteFill>
  );
};

type Cue = {f: string; at: number; db: number; len?: number};
const I = (n: string) => `iceberg/sfx/${n}`;
const SFX: Cue[] = [
  ...[S.build, S.lab, S.ww2, S.melt, S.creep, S.shelved, S.future, S.outro, S.end].map((at) => ({f: I('whoosh'), at: at - 0.05, db: -24})),
  {f: I('stamp'), at: T.ten, db: -13},
  {f: I('pop'), at: T.concrete, db: -18},
  {f: I('splash'), at: T.y1943 - 0.1, db: -20},
  {f: I('stamp'), at: T.never, db: -12},
  {f: I('stamp'), at: S.build + 0.4, db: -14},
  {f: 'bbstream/sfx/cash', at: T.poles + 0.6, db: -20},
  {f: I('pop'), at: T.mixed, db: -20},
  {f: I('pop'), at: T.mixed + 0.9, db: -20},
  {f: I('pop'), at: T.mixed + 2, db: -20},
  {f: I('crack'), at: T.lab + 0.4 + (T.crush + 0.2 - T.lab - 0.4) * 0.45, db: -14},
  {f: I('stamp'), at: T.crush + 0.6, db: -13},
  {f: 'sun/sfx/boom', at: T.ww2, db: -22},
  {f: I('horn'), at: T.pykrete, db: -24},
  {f: I('drip'), at: T.melts + 0.2, db: -18},
  {f: 'titanic/sfx/groan', at: T.sags + 0.3, db: -20, len: 2.5},
  {f: I('stamp'), at: T.minus16 - 0.1, db: -13},
  {f: 'bbstream/sfx/cash', at: T.costs + 0.2, db: -18},
  {f: I('stamp'), at: T.shelved + 0.2, db: -12},
  {f: I('melt'), at: T.melted, db: -18, len: 2.5},
  {f: 'titanic/sfx/deep', at: T.bottom, db: -22, len: 2},
  {f: 'lightning/sfx/ding', at: T.coldFree, db: -18},
  {f: I('stamp'), at: T.forever + 1, db: -13},
  {f: I('pop'), at: S.end + 0.05, db: -18},
];

export const SuperIceShort: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const root = useRef<HTMLDivElement>(null);
  const probe = Boolean((getInputProps() as {probe?: boolean}).probe);
  let Scene = SCENES[0][1];
  for (const [st, Sc] of SCENES) if (t >= st) Scene = Sc;
  return (
    <AbsoluteFill style={{backgroundColor: NIGHT}} ref={root}>
      <Scene t={t} />
      {probe && <LayoutProbe root={root} frame={frame} width={W} />}
      <Captions t={t} hide={t >= S.end} />
      <Sequence from={Math.round(0.05 * FPS)} layout="none">
        <Audio src={staticFile('superice/vo/vo.wav')} />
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
