import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Set to true after you upload public/voice.mp3 (your ElevenLabs voice)
const HAS_VOICE = false;
const FPS = 30;
const SCENE = 300; // 10 seconds each

type S = {text: string; sky: string; giant: number; people: number; color: string; night?: boolean; me?: boolean};

const scenes: S[] = [
  {text: 'In Oddside, everyone has a giant. Except me.', sky: '#7ec8ff', giant: 1, people: 3, color: '#e8743b'},
  {text: 'You get yours the day you turn seven.', sky: '#ffd27e', giant: 0.6, people: 1, color: '#8bc34a'},
  {text: 'My neighbor’s giant waters her plants. From the sky.', sky: '#9adcf0', giant: 1, people: 1, color: '#4caf50'},
  {text: 'The school bus is just a giant with a backpack.', sky: '#ffb36b', giant: 1.2, people: 4, color: '#f2c230'},
  {text: 'At lunch, the giants eat first. We get the crumbs.', sky: '#f59ac0', giant: 1.3, people: 3, color: '#b05ad1'},
  {text: 'Losing your giant is illegal. Not having one is worse.', sky: '#8f9bb3', giant: 1.4, people: 5, color: '#607d8b'},
  {text: 'So I built a fake one out of cardboard.', sky: '#cfe8a9', giant: 0.8, people: 1, color: '#b98b5a'},
  {text: 'It worked. For eleven minutes.', sky: '#ff8a65', giant: 0.8, people: 5, color: '#b98b5a'},
  {text: 'That night, the whole town came to my house.', sky: '#1d2450', giant: 1.5, people: 7, color: '#c0392b', night: true},
  {text: 'Then the ground started shaking.', sky: '#2b1b45', giant: 0, people: 7, color: '#000', night: true},
  {text: 'The hill behind my house... stood up.', sky: '#141a3a', giant: 2, people: 7, color: '#3f7d4e', night: true},
  {text: 'I do have a giant. He was just sleeping. HUSS!', sky: '#ff5e7a', giant: 2, people: 1, color: '#3f7d4e'},
];

const Block = ({x, y, w, h, c}: {x: number; y: number; w: number; h: number; c: string}) => {
  const d = w * 0.22;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={c} />
      <polygon points={`${x},${y} ${x + d},${y - d} ${x + w + d},${y - d} ${x + w},${y}`} fill={c} />
      <polygon points={`${x},${y} ${x + d},${y - d} ${x + w + d},${y - d} ${x + w},${y}`} fill="#fff" opacity={0.3} />
      <polygon points={`${x + w},${y} ${x + w + d},${y - d} ${x + w + d},${y + h - d} ${x + w},${y + h}`} fill={c} />
      <polygon points={`${x + w},${y} ${x + w + d},${y - d} ${x + w + d},${y + h - d} ${x + w},${y + h}`} fill="#000" opacity={0.3} />
    </g>
  );
};

// Feet are at (x, y)
const Person = ({x, y, s, c, step}: {x: number; y: number; s: number; c: string; step: number}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Block x={-42} y={-80 - Math.max(0, step)} w={34} h={80} c="#2f3e63" />
    <Block x={8} y={-80 - Math.max(0, -step)} w={34} h={80} c="#2f3e63" />
    <Block x={-55} y={-200} w={110} h={120} c={c} />
    <Block x={-88} y={-195 + step} w={28} h={105} c="#f1c27d" />
    <Block x={62} y={-195 - step} w={28} h={105} c="#f1c27d" />
    <Block x={-45} y={-290} w={90} h={90} c="#f1c27d" />
    <rect x={-25} y={-258} width={14} height={18} fill="#222" />
    <rect x={14} y={-258} width={14} height={18} fill="#222" />
    <rect x={-20} y={-222} width={42} height={8} fill="#222" />
  </g>
);

const Scene = ({s, i}: {s: S; i: number}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rise = spring({frame: f, fps, config: {damping: 14}, durationInFrames: i === 10 ? 200 : 45});
  const zoom = interpolate(f, [0, SCENE], [1, 1.08]);
  const shake = i === 9 ? Math.sin(f * 2.3) * 18 : 0;
  const step = Math.sin(f / 6) * 10;
  const words = s.text.split(' ');
  return (
    <AbsoluteFill style={{background: s.sky}}>
      <svg viewBox="0 0 1080 1920" style={{transform: `translateX(${shake}px) scale(${zoom})`}}>
        <circle cx={860} cy={480} r={90} fill={s.night ? '#f4f1d0' : '#fff3a0'} />
        {s.giant > 0 && (
          <g transform={`translate(0 ${(1 - rise) * 1100})`}>
            <Person x={540} y={1500} s={3 * s.giant} c={s.color} step={step / 3} />
          </g>
        )}
        <rect x={-100} y={1450} width={1280} height={600} fill={s.night ? '#23422b' : '#63b35a'} />
        {[0, 1, 2, 3].map((n) => (
          <Block key={n} x={20 + n * 280} y={1280 + (n % 2) * 50} w={170} h={190} c={['#d9534f', '#f0ad4e', '#5bc0de', '#9b7ede'][n]} />
        ))}
        {Array.from({length: s.people}, (_, n) => (
          <Person key={n} x={540 + (n - (s.people - 1) / 2) * 145} y={1720 + (n % 2) * 60} s={0.75} c={n === Math.floor(s.people / 2) ? '#e53935' : '#3949ab'} step={step} />
        ))}
      </svg>
      <div style={{position: 'absolute', top: 150, left: 60, right: 60, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', font: '900 76px Arial, sans-serif', color: '#fff', textShadow: '0 6px 0 #000, 0 0 14px #000'}}>
        {words.map((w, n) => (
          <span key={n} style={{opacity: f >= n * 6 ? 1 : 0}}>{w}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Video = () => (
  <AbsoluteFill>
    {scenes.map((s, i) => (
      <Sequence key={i} from={i * SCENE} durationInFrames={SCENE}>
        <Scene s={s} i={i} />
      </Sequence>
    ))}
    {HAS_VOICE && <Audio src={staticFile('voice.mp3')} />}
  </AbsoluteFill>
);

export const Root = () => (
  <Composition id="OddsideGiantHook" component={Video} durationInFrames={scenes.length * SCENE} fps={FPS} width={1080} height={1920} />
);
   
