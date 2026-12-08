import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {evolvePath, getLength, getPointAtLength} from '@remotion/paths';
import {
  COLORS,
  CTA,
  MADINA_POS,
  MAKKA_POS,
  ROUTE,
  STAGES,
  SUBTITLES,
} from './data';

const FONT = "'Arial Black', 'Helvetica Neue', Arial, sans-serif";
const BOLD = {fontWeight: 900} as const;

export type Props = {
  /** true bo'lsa public/bg.mp4 fon sifatida qo'yiladi */
  useBackground: boolean;
  /** true bo'lsa fon shaffof qoladi (After Effects/CapCut ustiga qo'yish uchun) */
  transparent: boolean;
};

const Background: React.FC<Props> = ({useBackground, transparent}) => {
  if (transparent) return null;
  if (useBackground) {
    return (
      <AbsoluteFill>
        <OffthreadVideo src={staticFile('bg.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
    );
  }
  // Vaqtinchalik fon: dengiz + cho'l
  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(100deg, #0e4a63 0%, #0e4a63 22%, #c9a36a 40%, #b98c55 100%)',
      }}
    />
  );
};

const CityLabel: React.FC<{name: string; x: number; y: number; color: string; at: number}> = ({
  name, x, y, color, at,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at * fps, fps, config: {damping: 12}});
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s})`,
        fontFamily: FONT,
        ...BOLD,
        fontSize: 54,
        color: 'white',
        textShadow: '0 4px 14px rgba(0,0,0,.7)',
        letterSpacing: 2,
      }}
    >
      {name}
      <div
        style={{
          margin: '12px auto 0',
          width: 150,
          height: 150,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color}cc 0%, ${color}00 70%)`,
        }}
      />
    </div>
  );
};

const Route: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const draw = interpolate(frame, [1.2 * fps, 3.2 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const {strokeDasharray, strokeDashoffset} = evolvePath(draw, ROUTE);
  return (
    <svg width="720" height="1280" style={{position: 'absolute', inset: 0}}>
      <defs>
        <mask id="reveal">
          <path d={ROUTE} stroke="white" strokeWidth={20} fill="none" strokeLinecap="round"
            strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
        </mask>
      </defs>
      <g mask="url(#reveal)">
        <path d={ROUTE} stroke="rgba(0,0,0,.35)" strokeWidth={14} fill="none" strokeLinecap="round"
          strokeDasharray="26 22" transform="translate(0,5)" />
        <path d={ROUTE} stroke="white" strokeWidth={10} fill="none" strokeLinecap="round"
          strokeDasharray="26 22" />
      </g>
    </svg>
  );
};

const StageView: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const stage = STAGES.find((s) => t >= s.from && t < s.to);
  if (!stage) return null;

  const local = frame - stage.from * fps;
  const pop = spring({frame: local, fps, config: {damping: 10, stiffness: 160}});
  const out = interpolate(t, [stage.to - 0.2, stage.to], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const length = getLength(ROUTE);
  const progress = interpolate(local, [0, (stage.to - stage.from) * fps], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const pt = getPointAtLength(ROUTE, length * progress);
  const mid = getPointAtLength(ROUTE, length * 0.5);

  return (
    <>
      {stage.icon && stage.move ? (
        <div
          style={{
            position: 'absolute',
            left: pt.x,
            top: pt.y,
            transform: 'translate(-50%, -50%)',
            fontSize: 80,
            opacity: out,
            filter: 'drop-shadow(0 8px 8px rgba(0,0,0,.5))',
          }}
        >
          {stage.icon}
        </div>
      ) : null}
      <div
        style={{
          position: 'absolute',
          left: mid.x + 130,
          top: mid.y - 40,
          transform: `translate(-50%, -100%) scale(${pop * out})`,
          transformOrigin: 'bottom center',
          background: COLORS.bubble,
          color: 'white',
          fontFamily: FONT,
        ...BOLD,
          fontSize: 56,
          padding: '14px 34px',
          borderRadius: 40,
          border: '3px solid rgba(255,255,255,.55)',
          boxShadow: '0 10px 24px rgba(0,0,0,.45)',
          whiteSpace: 'nowrap',
        }}
      >
        {stage.label}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -18,
            width: 0,
            height: 0,
            marginLeft: -16,
            borderLeft: '16px solid transparent',
            borderRight: '16px solid transparent',
            borderTop: `20px solid ${COLORS.bubble}`,
          }}
        />
      </div>
    </>
  );
};

const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const sub = SUBTITLES.find((s) => t >= s.from && t < s.to);
  if (!sub) return null;
  const words = sub.text.split(' ');
  // so'zlar segmentning dastlabki 75% ida bir-bir chiqadi
  const span = (sub.to - sub.from) * 0.75;
  const shown = words.filter((_, i) => t >= sub.from + (span * i) / words.length);
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: 1010,
        textAlign: 'center',
        fontFamily: FONT,
        ...BOLD,
        fontSize: 46,
        lineHeight: 1.2,
        color: 'white',
        textShadow: '0 3px 10px rgba(0,0,0,.95), 0 0 4px rgba(0,0,0,.9)',
      }}
    >
      {shown.join(' ')}
    </div>
  );
};

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - CTA.from * fps;
  if (local < 0) return null;
  const s = spring({frame: local, fps, config: {damping: 11}});
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 430,
        textAlign: 'center',
        transform: `scale(${s})`,
        fontFamily: FONT,
        ...BOLD,
      }}
    >
      <div
        style={{
          fontSize: 66,
          lineHeight: 1.05,
          color: 'white',
          whiteSpace: 'pre-line',
          textShadow: '0 6px 0 rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.6)',
        }}
      >
        {CTA.title}
      </div>
      <div
        style={{
          marginTop: 18,
          fontSize: 34,
          color: COLORS.cta,
          transform: 'rotate(-2deg)',
          textShadow: '0 3px 8px rgba(0,0,0,.8)',
        }}
      >
        {CTA.sub}
      </div>
    </div>
  );
};

const Dim: React.FC<{children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const o = interpolate(frame, [CTA.from * fps, (CTA.from + 0.5) * fps], [1, 0.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

export const MakkaMadina: React.FC<Props> = (props) => {
  return (
    <AbsoluteFill>
      <Background {...props} />
      <Dim>
      <Route />
      <CityLabel name="MADINA" x={MADINA_POS.x} y={MADINA_POS.y - 70} color={COLORS.madina} at={2.5} />
      <CityLabel name="MAKKA" x={MAKKA_POS.x} y={MAKKA_POS.y - 110} color={COLORS.makka} at={0.2} />
      <StageView />
      </Dim>
      <Cta />
      <Subtitles />
    </AbsoluteFill>
  );
};
