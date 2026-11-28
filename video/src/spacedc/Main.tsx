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

// "Why don't we just put AI data centers in space?" - topical Short (FCC approved SpaceX's 1-million-satellite
// orbital data-center plan on 2026-11-25). 1080x1920, 1080p, cover = separate Still SpaceDCCover.
// Higgsfield props (server satellite, thermos, server rack, radiator satellite) with code faces; real NASA photos
// (Pleiades supercomputer, ISS radiators, ATV re-entry) as Polaroid cards.

export const DURATION_FRAMES = Math.ceil(END * FPS);
const W = 1080;
const H = 1920;
const SPACE = '#141634';
const RAY_A = '#1D2350';
const RAY_B = '#262E63';
const PAPER = '#FFF8E7';
const HEAT = '#FF6A3D';
const COOL = '#8FE3FF';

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
const span = (t: number, t0: number, t1 = 1e9) => pop(t, t0) * until(t, t1);
const slam = (t: number, t0: number) => {
  const st = clamp((t - t0) / 0.16);
  return t < t0 ? 0 : st < 1 ? lerp(1.12, 1, st) : 1;
};

// ------------------------------------------------------------------ props

const Space: React.FC<{t: number; cx?: number; cy?: number}> = ({t, cx = 540, cy = 760}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill={SPACE} />
    {Array.from({length: 16}).map((_, i) => {
      const a0 = (i / 16) * Math.PI * 2 + t * 0.03;
      const a1 = a0 + Math.PI / 16;
      const R = 2800;
      return <path key={i} d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R} L ${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R} Z`} fill={i % 2 ? RAY_A : RAY_B} />;
    })}
    {Array.from({length: 50}).map((_, i) => {
      const x = (((rnd(i) * 1300 - t * (14 + (i % 3) * 14)) % 1300) + 1300) % 1300 - 110;
      const y = rnd(i + 77) * 1920;
      return <circle key={i} cx={x} cy={y} r={1.6 + (i % 3)} fill="#fff" opacity={0.5 + 0.4 * Math.sin(t * 3 + i)} />;
    })}
  </g>
);

const Warm: React.FC<{t: number; cx?: number; cy?: number}> = ({t, cx = 540, cy = 900}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill={C.sky} />
    <Sunburst t={t} cx={cx} cy={cy} />
  </g>
);

// Real photo on a Polaroid card.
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
        <image href={staticFile(`spacedc/photos/${src}.jpg`)} x={-(w * zoom) / 2} y={-H2 / 2 + pad + (h - h * zoom) / 2} width={w * zoom} height={h * zoom} preserveAspectRatio="xMidYMid slice" />
        {/* overlay drawn in photo coordinates (0..w, 0..h) */}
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

// Higgsfield props with code faces. (x, y) = face/body centre; s = scale.
type PropDef = {src: string; w: number; h: number; fx: number; fy: number; fs: number};
const P: Record<'sat' | 'thermos' | 'rack' | 'radsat', PropDef> = {
  sat: {src: 'spacedc/sprites/sat.png', w: 926, h: 626, fx: 428, fy: 330, fs: 1.0},
  thermos: {src: 'spacedc/sprites/thermos.png', w: 376, h: 642, fx: 150, fy: 390, fs: 0.95},
  rack: {src: 'spacedc/sprites/rack.png', w: 418, h: 669, fx: 160, fy: 185, fs: 0.95},
  radsat: {src: 'spacedc/sprites/radsat.png', w: 1280, h: 335, fx: 640, fy: 200, fs: 0.55},
};
const Prop: React.FC<{k: keyof typeof P; x: number; y: number; s?: number; t: number; mood?: Mood; rot?: number; face?: boolean; hot?: number; seed?: number}> = ({k, x, y, s = 1, t, mood = 'happy', rot = 0, face = true, hot = 0, seed = 0}) => {
  const d = P[k];
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 1.4 + seed) * 6 * s}) rotate(${rot + Math.sin(t + seed) * 1.5}) scale(${s})`}>
      <g data-obj={k}>
        <image href={staticFile(d.src)} x={-d.fx} y={-d.fy} width={d.w} height={d.h} />
        {hot > 0 && <rect x={-d.fx} y={-d.fy} width={d.w} height={d.h} fill={HEAT} opacity={0.0} />}
      </g>
      {hot > 0 &&
        [0, 1, 2].map((i) => {
          const u = (t * 0.8 + i / 3) % 1;
          return <path key={i} d={`M ${-60 + i * 60} ${-d.fy - 10 - u * 110} q 18 -26 0 -52 q -18 -26 0 -52`} stroke={HEAT} strokeWidth={9} fill="none" opacity={(1 - u) * hot} strokeLinecap="round" />;
        })}
      {face && <Face x={0} y={0} s={d.fs} mood={mood} open={blink(t, seed + 1)} gap={46} />}
      {hot > 0.5 && <path d="M 70 -60 q 14 22 0 34 q -14 -12 0 -34 Z" fill={C.sweat} stroke={C.ink} strokeWidth={4} />}
    </g>
  );
};

// Bars for comparisons (label above, bar grows to the right).
const HBar: React.FC<{x: number; y: number; w: number; grow: number; color: string; label: string; value: string}> = ({x, y, w, grow, color, label, value}) => (
  <g>
    <text x={x} y={y - 18} fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={44} fill={PAPER} stroke={C.ink} strokeWidth={10} paintOrder="stroke fill">
      {label}
    </text>
    <rect x={x + 6} y={y + 6} width={Math.max(8, w * grow)} height={80} rx={14} fill={C.ink} />
    <rect x={x} y={y} width={Math.max(8, w * grow)} height={80} rx={14} fill={color} stroke={C.ink} strokeWidth={6} />
    {grow > 0.95 && (
      <text x={x + w * grow + 24} y={y + 58} fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={52} fill={C.yellow} stroke={C.ink} strokeWidth={11} paintOrder="stroke fill">
        {value}
      </text>
    )}
  </g>
);

// ------------------------------------------------------------------ timeline

const T = {
  sun: ph('sunlight'),
  usApproved: ph('the us just'),
  million: ph('a million'),
  heat: ph('mentions the heat'),
  why: ph('so why'),
  down: ph('down here'),
  pct: ph('one and a half'),
  aiGrow: ph('and ai is'),
  orbit: ph('in the right'),
  eight: ph('eight times'),
  cold: ph('and space is'),
  free: ph('free cooling'),
  notQuite: ph('not quite'),
  fridge: ph("space isn't"),
  thermos: ph("it's a thermos"),
  earth: ph('on earth'),
  vacuum: ph('in a vacuum'),
  glow: ph('the only way'),
  slow: ph("and that's slow"),
  estimate: ph('one estimate'),
  tons: ph('a hundred tons'),
  tenX: ph("that's ten times"),
  radiation: ph('radiation flips'),
  breaks: ph('when something breaks'),
  tech: ph('no technician'),
  burns: ph('and when an'),
  kg: ph('thirty kilograms'),
  ozone: ph('where scientists'),
  amazing: ph('so the sunlight'),
  problem: ph('getting rid'),
  coldEnd: ph('space is cold'),
  terrible: ph("it's just terrible"),
};
const S = {
  hook: 0,
  why: T.why - 0.05,
  earth: T.down - 0.05,
  solar: T.orbit - 0.05,
  cold: T.cold - 0.05,
  thermos: T.notQuite - 0.05,
  carry: T.earth - 0.05,
  radiators: T.estimate - 0.05,
  bits: T.radiation - 0.05,
  reentry: T.burns - 0.05,
  outro: T.amazing - 0.05,
  end: VO_END + 0.3,
};

// ------------------------------------------------------------------ scenes

// HOOK (frame 0): the server satellite in sunlight; a swarm appears ("1 MILLION"); then it starts to sweat.
const HookScene: React.FC<{t: number}> = ({t}) => {
  const n = t > T.million - 0.1 ? Math.floor(lerp(1, 1000000, prog(t, T.million - 0.1, T.million + 1.2, (u) => u * u))) : 1;
  const hot = prog(t, T.heat - 0.2, T.heat + 0.6);
  const sh = camShake(t, [[T.heat, 8]]);
  return (
    <Stage cam={{s: lerp(1.08, 1, ease(t, 0, 1.6)), x: 540 + sh.x, y: 960 + sh.y}}>
      <Layer>
        <Space t={t} cx={200} cy={330} />
        <Sun x={200} y={330} r={110} t={t} />
        {t > T.million - 0.1 &&
          Array.from({length: 26}).map((_, i) => {
            const a = (i / 26) * Math.PI * 2 + t * 0.25;
            const r = 360 + (i % 3) * 70;
            const sIn = pop(t, T.million - 0.1 + (i % 9) * 0.06);
            return (
              <g key={i} transform={`translate(${540 + Math.cos(a) * r} ${820 + Math.sin(a) * r * 0.55}) scale(${0.12 * sIn})`}>
                <image href={staticFile(P.sat.src)} x={-P.sat.fx} y={-P.sat.fy} width={P.sat.w} height={P.sat.h} />
              </g>
            );
          })}
        <Prop k="sat" x={540} y={820} s={0.62} t={t} mood={hot > 0.5 ? 'worried' : 'happy'} hot={hot} />
        {t > T.usApproved && t < T.why && (
          <g>
            <g transform={`translate(540 300) scale(${pop(t, T.usApproved) * until(t, T.heat)})`}>
              <Pill x={0} y={0} text="FCC APPROVAL · NOV 2026" size={38} bg={PAPER} />
            </g>
            {t > T.million - 0.1 && (
              <BigText x={540} y={1210} text={n.toLocaleString('en-US')} size={120 * slam(t, T.million - 0.1)} fill={C.yellow} />
            )}
          </g>
        )}
        {t > T.heat && t < T.why && <Stamp x={540} y={470} text="THE HEAT?" size={80} s={springIn(t, T.heat, 0.5, 10)} />}
      </Layer>
    </Stage>
  );
};

// "So why don't we just put all our data centers in space?"
const WhyScene: React.FC<{t: number}> = ({t}) => (
  <Stage cam={{s: punch(t, S.why)}}>
    <Layer>
      <Space t={t} cx={540} cy={700} />
      <g transform={`rotate(-3 540 500)`}>
        <BigText x={540} y={330} text="WHY DON'T WE JUST" size={78 * slam(t, S.why + 0.05)} />
        <BigText x={540} y={505} text="PUT DATA CENTERS" size={86 * slam(t, S.why + 0.3)} fill={C.yellow} />
        <BigText x={540} y={700} text="IN SPACE?" size={110 * slam(t, S.why + 0.6)} fill={C.yellow} />
      </g>
      <Prop k="rack" x={760} y={980} s={0.62} t={t} mood="happy" rot={10} />
    </Layer>
    <Sci t={t} x={300} y={1340} headR={64} poses={[[0, 'think']]} />
  </Stage>
);

// Earth: real data center photo, 1.5 % of world electricity, AI growing.
const EarthScene: React.FC<{t: number}> = ({t}) => (
  <Stage cam={{s: punch(t, S.earth)}}>
    <Layer>
      <Warm t={t} cx={540} cy={1000} />
      <Photo src="pleiades" iw={1000} ih={744} x={540} y={560} w={760} t={t} t0={T.down} rot={-3} credit="NASA AMES, PLEIADES SUPERCOMPUTER" label="A REAL DATA CENTER" />
      {t > T.pct && (
        <g transform={`translate(540 1060) scale(${springIn(t, T.pct, 0.5, 10)})`}>
          <Pill x={0} y={0} text="≈1.5% OF ALL ELECTRICITY" size={46} />
        </g>
      )}
      {t > T.aiGrow && (
        <g transform={`translate(540 1220) scale(${pop(t, T.aiGrow + 0.3)})`}>
          <Pill x={0} y={0} text="AND AI IS GROWING FAST ↑" size={38} bg={PAPER} />
        </g>
      )}
    </Layer>
  </Stage>
);

// Solar: up to 8x more power in the right orbit.
const SolarScene: React.FC<{t: number}> = ({t}) => (
  <Stage cam={{s: punch(t, S.solar)}}>
    <Layer>
      <Space t={t} cx={160} cy={300} />
      <Sun x={180} y={320} r={120} t={t} />
      <Prop k="sat" x={720} y={500} s={0.5} t={t} mood="smug" />
      <HBar x={160} y={850} w={110} grow={prog(t, T.orbit + 0.3, T.orbit + 0.9)} color={C.sky} label="SOLAR PANEL ON EARTH" value="1X" />
      <HBar x={160} y={1080} w={760} grow={prog(t, T.eight - 0.1, T.eight + 0.9)} color={C.yellow} label="IN THE RIGHT ORBIT" value="" />
      {t > T.eight + 0.9 && <BigText x={540} y={1260} text="UP TO 8X" size={110 * slam(t, T.eight + 0.9)} fill={C.yellow} />}
    </Layer>
  </Stage>
);

// Cold: -270 degrees -> "free cooling?"
const ColdScene: React.FC<{t: number}> = ({t}) => (
  <Stage cam={{s: punch(t, S.cold)}}>
    <Layer>
      <Space t={t} cx={540} cy={800} />
      <g transform={`translate(300 1180) scale(${pop(t, T.cold + 0.2)})`}>
        <Thermo x={0} y={0} level={lerp(0.7, 0.02, prog(t, T.cold + 0.4, T.cold + 2))} s={1.4} />
      </g>
      {t > T.cold + 1 && <BigText x={700} y={520} text="-270 °C" size={150 * slam(t, T.cold + 1)} fill={COOL} />}
      {t > T.free && <Pill x={700} y={720} text="FREE COOLING?!" size={56} s={springIn(t, T.free, 0.5, 10)} />}
    </Layer>
    <Sci t={t} x={780} y={1340} headR={60} poses={[[0, 'thumbs']]} />
  </Stage>
);

// "Not quite. Space isn't a fridge. It's a thermos."
const ThermosScene: React.FC<{t: number}> = ({t}) => {
  const isThermos = t > T.thermos - 0.1;
  return (
    <Stage cam={{s: punch(t, isThermos ? T.thermos : S.thermos)}}>
      <Layer>
        <Space t={t} cx={540} cy={800} />
        {!isThermos && (
          <g>
            <Stamp x={540} y={420} text="NOT QUITE" size={92} s={springIn(t, T.notQuite, 0.5, 10)} />
            {t > T.fridge && (
              <g transform={`translate(540 900) scale(${pop(t, T.fridge + 0.2)})`}>
                <rect x={-150 + 10} y={-230 + 10} width={300} height={460} rx={30} fill={C.ink} />
                <rect x={-150} y={-230} width={300} height={460} rx={30} fill="#E8F4FA" stroke={C.ink} strokeWidth={INK_W} />
                <line x1={-150} y1={-60} x2={150} y2={-60} stroke={C.ink} strokeWidth={6} />
                <rect x={100} y={-200} width={20} height={100} rx={8} fill="#9AA5AD" />
                <rect x={100} y={-20} width={20} height={140} rx={8} fill="#9AA5AD" />
                <path d="M -190 -270 L 190 270 M 190 -270 L -190 270" stroke={C.red} strokeWidth={26} strokeLinecap="round" opacity={t > T.fridge + 0.6 ? 1 : 0} />
              </g>
            )}
          </g>
        )}
        {isThermos && (
          <g>
            <Prop k="thermos" x={540} y={1000} s={1.1} t={t} mood="smug" />
            <BigText x={540} y={380} text="IT'S A THERMOS" size={100 * slam(t, T.thermos)} fill={C.yellow} />
            <Pill x={540} y={490} text="IT KEEPS HEAT IN" size={44} s={pop(t, T.thermos + 0.7)} bg={PAPER} />
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// Earth vs vacuum: air and water carry heat away / nothing carries it; infrared glow is slow.
const CarryScene: React.FC<{t: number}> = ({t}) => {
  const inSpace = t > T.vacuum - 0.1;
  const glow = t > T.glow;
  return (
    <Stage cam={{s: punch(t, inSpace ? T.vacuum : S.carry)}}>
      <Layer>
        {!inSpace ? <Warm t={t} cx={540} cy={900} /> : <Space t={t} cx={540} cy={900} />}
        <Prop k="rack" x={540} y={820} s={0.95} t={t} mood={inSpace ? (glow ? 'squeeze' : 'worried') : 'happy'} hot={inSpace ? 1 : 0} />
        {!inSpace &&
          [0, 1, 2, 3].map((i) => {
            const u = (t * 0.9 + i / 4) % 1;
            const y = 680 + i * 90;
            return (
              <g key={i} opacity={Math.sin(u * Math.PI)}>
                <path d={`M ${760 + u * 120} ${y} l 120 0`} stroke={i % 2 ? COOL : '#fff'} strokeWidth={14} strokeLinecap="round" />
                <path d={`M ${880 + u * 120} ${y - 22} l 30 22 l -30 22`} stroke={i % 2 ? COOL : '#fff'} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
        {!inSpace && <Pill x={540} y={300} text="EARTH: AIR + WATER CARRY HEAT AWAY" size={36} s={pop(t, T.earth + 0.2)} />}
        {inSpace && !glow && <Pill x={540} y={300} text="VACUUM: NOTHING TO CARRY IT" size={40} s={pop(t, T.vacuum + 0.2)} bg={C.red} />}
        {glow &&
          [0, 1, 2].map((i) => {
            const u = ((t - T.glow) * 0.35 + i / 3) % 1;
            return <circle key={i} cx={540} cy={820} r={260 + u * 300} fill="none" stroke={HEAT} strokeWidth={10} strokeDasharray="18 22" opacity={1 - u} />;
          })}
        {glow && t < T.slow && <Pill x={540} y={300} text="GLOW IT AWAY: INFRARED" size={44} s={pop(t, T.glow + 0.3)} />}
        {t > T.slow && <Stamp x={540} y={300} text="SLOW" size={96} s={springIn(t, T.slow + 0.3, 0.5, 10)} />}
      </Layer>
    </Stage>
  );
};

// Radiators: 1 MW needs ~100 t of radiators vs ~10 t of computers; real ISS radiators.
const RadiatorScene: React.FC<{t: number}> = ({t}) => {
  const tons = t > T.tons - 0.1;
  return (
    <Stage cam={{s: punch(t, S.radiators)}}>
      <Layer>
        <Space t={t} cx={540} cy={600} />
        {!tons && (
          <g>
            <Photo src="iss" iw={1000} ih={629} x={540} y={620} w={800} t={t} t0={T.estimate} rot={-2} credit="NASA, ISS, 2021" label="EVEN THE ISS NEEDS THESE">
              <g opacity={prog(t, T.estimate + 0.8, T.estimate + 1.1)}>
                {[
                  [192, 200],
                  [582, 200],
                ].map(([cx, cy]) => (
                  <g key={cx}>
                    <ellipse cx={cx} cy={cy} rx={115} ry={115} fill="none" stroke={C.ink} strokeWidth={16} />
                    <ellipse cx={cx} cy={cy} rx={115} ry={115} fill="none" stroke={C.red} strokeWidth={8} />
                  </g>
                ))}
              </g>
            </Photo>
            {t > T.estimate + 1 && <Pill x={540} y={1050} text="WHITE PANELS = RADIATORS" size={40} s={pop(t, T.estimate + 1)} />}
          </g>
        )}
        {tons && (
          <g>
            <Prop k="radsat" x={540} y={560} s={0.78 * pop(t, T.tons - 0.1)} t={t} mood="worried" />
            <BigText x={540} y={290} text="1 MW IN ORBIT" size={86 * slam(t, T.tons - 0.1)} fill={C.yellow} />
            <HBar x={120} y={820} w={820} grow={prog(t, T.tons + 0.1, T.tons + 1)} color={PAPER} label="RADIATORS" value="" />
            <HBar x={120} y={1020} w={82} grow={prog(t, T.tenX, T.tenX + 0.5)} color={C.green} label="COMPUTERS" value="~10 T" />
            {t > T.tons + 1 && <Txt2 x={530} y={880} text="~100 TONS" />}
            {t > T.tenX + 0.6 && <Stamp x={540} y={1230} text="10X HEAVIER" size={70} s={springIn(t, T.tenX + 0.6, 0.5, 10)} />}
          </g>
        )}
      </Layer>
    </Stage>
  );
};
const Txt2: React.FC<{x: number; y: number; text: string}> = ({x, y, text}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={58} fill={C.ink}>
    {text}
  </text>
);

// Radiation flips bits; nobody comes to fix it.
const BitsScene: React.FC<{t: number}> = ({t}) => {
  const tech = t > T.breaks - 0.1;
  return (
    <Stage cam={{s: punch(t, tech ? T.breaks : S.bits)}}>
      <Layer>
        <Space t={t} cx={900} cy={200} />
        {!tech && (
          <g>
            {Array.from({length: 5}).map((_, i) => {
              const u = ((t - T.radiation) * 1.2 + i / 5) % 1;
              return <line key={i} x1={1000 - u * 500} y1={100 + i * 60 + u * 520} x2={1060 - u * 500} y2={70 + i * 60 + u * 520} stroke={C.yellow} strokeWidth={8} strokeLinecap="round" opacity={1 - u} />;
            })}
            <Prop k="rack" x={540} y={740} s={0.85} t={t} mood="dizzy" />
            {Array.from({length: 12}).map((_, i) => {
              const flip = Math.floor(t * 4 + i * 1.7) % 2;
              return (
                <text key={i} x={180 + (i % 4) * 240} y={1220 + Math.floor(i / 4) * 64} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={700} fontSize={56} fill={flip ? C.red : C.green}>
                  {flip ? '1' : '0'}
                </text>
              );
            })}
            <Pill x={540} y={300} text="RADIATION FLIPS BITS" size={48} s={pop(t, T.radiation + 0.2)} bg={C.red} />
          </g>
        )}
        {tech && (
          <g>
            <Prop k="sat" x={540} y={760} s={0.6} t={t} mood="worried" rot={-8} />
            <g transform={`translate(540 1130) scale(${springIn(t, T.tech, 0.5, 10)})`}>
              <circle r={120} fill={PAPER} stroke={C.ink} strokeWidth={INK_W} />
              <path d="M -50 50 L 30 -30 M 20 -60 a 40 40 0 1 0 40 40 l -30 -10 z" stroke={C.ink} strokeWidth={22} fill="none" strokeLinecap="round" />
              <path d="M -85 -85 L 85 85" stroke={C.red} strokeWidth={22} strokeLinecap="round" />
            </g>
            <Pill x={540} y={300} text="NO REPAIR CREW UP THERE" size={44} s={pop(t, T.tech + 0.2)} />
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// Re-entry: real ATV re-entry photo; satellite burns, leaves aluminium oxide near the ozone layer.
const ReentryScene: React.FC<{t: number}> = ({t}) => {
  const fall = prog(t, T.burns + 0.6, T.kg + 0.3);
  const cartoon = t > T.kg - 0.3;
  return (
    <Stage cam={{s: punch(t, cartoon ? T.kg : S.reentry)}}>
      <Layer>
        {!cartoon && (
          <g>
            <Space t={t} cx={540} cy={1400} />
            <Photo src="reentry" iw={1000} ih={700} x={540} y={700} w={820} t={t} t0={T.burns} rot={-3} credit="NASA, ISS CREW PHOTO, 2012" label="A SPACECRAFT BURNING UP">
              <g opacity={prog(t, T.burns + 0.9, T.burns + 1.2)}>
                <ellipse cx={390} cy={235} rx={150} ry={90} fill="none" stroke={C.ink} strokeWidth={16} />
                <ellipse cx={390} cy={235} rx={150} ry={90} fill="none" stroke={C.red} strokeWidth={8} />
              </g>
            </Photo>
          </g>
        )}
        {cartoon && (
          <g>
            <rect x={-300} y={-300} width={1680} height={2520} fill="#3C6FD1" />
            <rect x={-300} y={760} width={1680} height={140} fill="#7FD0F0" opacity={0.6} />
            <text x={980} y={850} textAnchor="end" fontFamily={FONT_DISPLAY} fontWeight={900} fontSize={40} fill={PAPER} stroke={C.ink} strokeWidth={9} paintOrder="stroke fill">
              OZONE LAYER
            </text>
            {Array.from({length: 18}).map((_, i) => {
              const u = clamp((t - T.kg) * 0.8 - i * 0.03);
              return <circle key={i} cx={280 + rnd(i) * 520 + u * 40} cy={520 + rnd(i + 9) * 160 + u * 120} r={16 + rnd(i + 3) * 18} fill="#B9B9C6" stroke={C.ink} strokeWidth={4} opacity={u > 0 ? 0.9 : 0} />;
            })}
            <Pill x={540} y={300} text="~30 KG ALUMINUM OXIDE PER SATELLITE" size={34} s={pop(t, T.kg + 0.2)} bg={PAPER} />
            {t > T.ozone && <Pill x={540} y={1100} text="MAY SLOW THE OZONE LAYER'S RECOVERY" size={32} s={pop(t, T.ozone + 0.3)} bg={C.red} />}
            <g transform={`translate(${lerp(700, 420, fall)} ${lerp(260, 560, fall)}) rotate(-30)`}>
              <path d="M 0 0 L 160 -60 L 150 0 L 160 60 Z" fill={C.gold} stroke={C.ink} strokeWidth={5} transform="rotate(180) translate(-40 0)" />
              <Prop k="sat" x={0} y={0} s={0.22} t={t} mood="scared" face={false} />
            </g>
          </g>
        )}
      </Layer>
    </Stage>
  );
};

// Outro: sunlight great, heat is the problem; space is cold but terrible at taking your heat.
const OutroScene: React.FC<{t: number}> = ({t}) => (
  <Stage cam={{s: punch(t, t > T.coldEnd ? T.coldEnd : S.outro)}}>
    <Layer>
      <Space t={t} cx={260} cy={360} />
      <Sun x={260} y={360} r={110} t={t} />
      {t < T.coldEnd && (
        <g>
          <Pill x={620} y={330} text="SUNLIGHT: AMAZING ✓" size={44} s={pop(t, T.amazing + 0.4)} bg={C.green} />
          {t > T.problem && <Pill x={540} y={560} text="THE HEAT: THE REAL PROBLEM" size={46} s={pop(t, T.problem + 0.2)} bg={C.red} />}
          <Prop k="sat" x={540} y={920} s={0.55} t={t} mood={t > T.problem ? 'worried' : 'happy'} hot={t > T.problem ? 1 : 0} />
        </g>
      )}
      {t > T.coldEnd && (
        <g>
          <BigText x={540} y={620} text="SPACE IS COLD." size={104 * slam(t, T.coldEnd)} fill={COOL} />
          {t > T.terrible && <BigText x={540} y={770} text="JUST BAD AT" size={92 * slam(t, T.terrible)} fill={PAPER} />}
          {t > T.terrible + 0.5 && <BigText x={540} y={905} text="TAKING YOUR HEAT" size={88 * slam(t, T.terrible + 0.5)} fill={C.yellow} />}
          <Prop k="thermos" x={830} y={1215} s={0.6} t={t} mood="smug" />
        </g>
      )}
    </Layer>
    {t > T.coldEnd && <Sci t={t} x={250} y={1400} headR={54} poses={[[0, 'hot']]} />}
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
  [S.why, WhyScene],
  [S.earth, EarthScene],
  [S.solar, SolarScene],
  [S.cold, ColdScene],
  [S.thermos, ThermosScene],
  [S.carry, CarryScene],
  [S.radiators, RadiatorScene],
  [S.bits, BitsScene],
  [S.reentry, ReentryScene],
  [S.outro, OutroScene],
  [S.end, EndScene],
];

// Separate cover (Still "SpaceDCCover"): "1 MILLION / SPACE SERVERS?" - sweating server satellite, scientist "hot".
export const SpaceDCCover: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{backgroundColor: SPACE}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Space t={0} cx={760} cy={1150} />
        <Sun x={960} y={1560} r={80} t={0} />
        <circle cx={760} cy={1150} r={360} fill="#3A4790" />
        {Array.from({length: 14}).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return (
            <g key={i} transform={`translate(${760 + Math.cos(a) * 420} ${1150 + Math.sin(a) * 250}) scale(0.11)`}>
              <image href={staticFile(P.sat.src)} x={-P.sat.fx} y={-P.sat.fy} width={P.sat.w} height={P.sat.h} />
            </g>
          );
        })}
        <Prop k="sat" x={760} y={1130} s={0.62} t={0.3} mood="worried" hot={1} />
        <RedCircle x={760} y={1110} r={200} />
      </svg>
      <BigSci pose="hot" x={190} y={1420} headR={92} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <g transform="rotate(-4 540 640)">
          <BigText x={540} y={560} text="1 MILLION" size={150} fill={C.paper} />
          <BigText x={540} y={750} text="SPACE SERVERS?!" size={92} fill={C.yellow} />
        </g>
      </svg>
      <Img src={staticFile('iceberg/wordmark.png')} style={{position: 'absolute', left: 540 - 210, top: 290, width: 420}} />
    </AbsoluteFill>
  );
};

type Cue = {f: string; at: number; db: number; len?: number};
const I = (n: string) => `iceberg/sfx/${n}`;
const SFX: Cue[] = [
  ...[S.why, S.earth, S.solar, S.cold, S.thermos, S.carry, S.radiators, S.bits, S.reentry, S.outro, S.end].map((at) => ({f: I('whoosh'), at: at - 0.05, db: -24})),
  {f: I('pop'), at: T.usApproved, db: -20},
  {f: 'bbstream/sfx/data', at: T.million - 0.1, db: -18},
  {f: I('stamp'), at: T.heat, db: -13},
  {f: I('stamp'), at: S.why + 0.6, db: -14},
  {f: I('pop'), at: T.pct, db: -18},
  {f: 'lightning/sfx/ding', at: T.eight + 0.9, db: -18},
  {f: I('stamp'), at: T.cold + 1, db: -14},
  {f: I('stamp'), at: T.notQuite, db: -12},
  {f: I('crack'), at: T.fridge + 0.6, db: -18},
  {f: I('pop'), at: T.thermos, db: -18},
  {f: 'core/sfx/steam', at: T.vacuum, db: -22, len: 2},
  {f: I('stamp'), at: T.slow + 0.3, db: -13},
  {f: I('stamp'), at: T.tenX + 0.6, db: -13},
  {f: 'lightning/sfx/zap', at: T.radiation, db: -18},
  {f: I('stamp'), at: T.tech, db: -14},
  {f: 'sun/sfx/fire', at: T.burns + 0.5, db: -20, len: 3},
  {f: I('pop'), at: T.kg + 0.2, db: -18},
  {f: 'lightning/sfx/ding', at: T.amazing + 0.4, db: -18},
  {f: I('stamp'), at: T.coldEnd, db: -13},
  {f: I('pop'), at: S.end + 0.05, db: -18},
];

export const SpaceDCShort: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const root = useRef<HTMLDivElement>(null);
  const probe = Boolean((getInputProps() as {probe?: boolean}).probe);
  let Scene = SCENES[0][1];
  for (const [st, Sc] of SCENES) if (t >= st) Scene = Sc;
  return (
    <AbsoluteFill style={{backgroundColor: SPACE}} ref={root}>
      <Scene t={t} />
      {probe && <LayoutProbe root={root} frame={frame} width={W} />}
      <Captions t={t} hide={t >= S.end} />
      <Sequence from={Math.round(0.05 * FPS)} layout="none">
        <Audio src={staticFile('spacedc/vo/vo.wav')} />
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
