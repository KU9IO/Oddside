import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import * as THREE from 'three';

const HAS_VOICE = false; // true after uploading public/voice.mp3
const LINE = 300;
const lines = [
  'In Oddside, everyone has a giant. Except me.',
  'You get yours the day you turn seven.',
  'My neighbor’s giant waters her plants. From the sky.',
  'The school bus is just a giant with a backpack.',
  'At lunch, the giants eat first. We get the crumbs.',
  'Losing your giant is illegal. Not having one is worse.',
  'So I built a fake one out of cardboard.',
  'It worked. For eleven minutes.',
  'That night, the whole town came to my house.',
  'Then the ground started shaking.',
  'The hill behind my house... stood up.',
  'I do have a giant. He was just sleeping. HUSS!',
];

const mats: Record<string, any> = {};
const mat = (c: string) => (mats[c] ||= new THREE.MeshLambertMaterial({color: c}));
const add = (p: any, geo: any, c: string, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  p.add(m);
  return m;
};
const box = (p: any, w: number, h: number, d: number, c: string, x = 0, y = 0, z = 0) => add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
const ball = (p: any, r: number, c: string, x: number, y: number, z: number) => add(p, new THREE.SphereGeometry(r, 16, 12), c, x, y, z);

const faces: Record<string, any> = {};
const face = (mood: string) => {
  if (faces[mood]) return faces[mood];
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d')!;
  g.fillStyle = g.strokeStyle = '#161616';
  g.lineWidth = 7;
  const hero = mood[0] === 'h' && mood[1] === '-';
  if (hero) mood = mood.slice(2);
  if (!hero) [40, 88].forEach((x) => {
    g.beginPath();
    g.arc(x, 52, mood === 'shock' ? 16 : 9, 0, 7);
    mood === 'shock' ? g.stroke() : g.fill();
  });
  g.beginPath();
  if (mood === 'happy') g.arc(64, 78, 26, 0.3, 2.84);
  else if (mood === 'sad') g.arc(64, 112, 24, 3.6, 5.8);
  else if (mood === 'flat') { g.moveTo(46, 94); g.lineTo(82, 94); }
  else g.arc(64, 98, 12, 0, 7);
  g.stroke();
  return (faces[mood] = new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(cv), transparent: true}));
};

const person = (p: any, shirt: string, hair: string, mood: string, x: number, z: number, s = 1, style = 0, skin = '#f3c79a') => {
  const g = new THREE.Group();
  const limb = (px: number, py: number, w: number, h: number, c: string) => {
    const j = new THREE.Group();
    j.position.set(px, py, 0);
    box(j, w, h, 0.55, c, 0, -h / 2, 0);
    g.add(j);
    return j;
  };
  const legs = [limb(-0.34, 1.25, 0.6, 1.25, '#35406b'), limb(0.34, 1.25, 0.6, 1.25, '#35406b')];
  const arms = [limb(-0.98, 2.65, 0.48, 1.3, skin), limb(0.98, 2.65, 0.48, 1.3, skin)];
  box(g, 1.4, 1.45, 0.75, shirt, 0, 1.98, 0);
  if (shirt !== '#141414') box(g, 1.42, 0.2, 0.77, '#ffffff', 0, 2.0, 0);
  box(g, 1.1, 1.05, 1.0, skin, 0, 3.25, 0);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), face(mood));
  f.position.set(0, 3.22, 0.51);
  g.add(f);
  box(g, 1.24, 0.3, 1.14, hair, 0, 3.88, 0);
  box(g, 1.24, style === 1 ? 1.5 : 0.7, 0.25, hair, 0, style === 1 ? 3.1 : 3.5, -0.56);
  if (style === 0) for (let i = 0; i < 7; i++) add(g, new THREE.ConeGeometry(0.22, 0.55, 5), hair, -0.45 + (i % 4) * 0.3, 4.18, i < 4 ? 0.25 : -0.25).rotation.z = (i % 3 - 1) * 0.4;
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  g.userData = {legs, arms};
  p.add(g);
  return g;
};

// Your avatar: black suit, loose tie, gloves, hair over the eyes
const dress = (g: any) => {
  const ink = '#0d0d0d';
  g.userData.legs.forEach((l: any) => { l.children[0].material = mat('#101010'); box(l, 0.64, 0.18, 0.66, ink, 0, -1.17, 0.04); });
  g.userData.arms.forEach((a: any) => { box(a, 0.54, 0.85, 0.6, '#141414', 0, -0.42, 0); box(a, 0.56, 0.24, 0.62, ink, 0, -1.18, 0); });
  box(g, 0.42, 1.2, 0.04, '#b9b9bd', 0, 2.08, 0.39);
  box(g, 0.13, 1.05, 0.04, ink, 0, 2.02, 0.42);
  box(g, 0.3, 0.2, 0.05, ink, 0, 2.6, 0.43);
  box(g, 1.44, 0.16, 0.79, ink, 0, 1.33, 0);
  box(g, 0.2, 0.13, 0.05, '#8a8a90', 0, 1.33, 0.42);
  [0.34, 0.5, 0.42, 0.58, 0.38, 0.52, 0.32].forEach((h, n) => { box(g, 0.19, h, 0.1, ink, -0.51 + n * 0.17, 3.86 - h / 2, 0.55).rotation.z = (n - 3) * 0.07; });
  [-0.6, 0.6].forEach((x) => box(g, 0.14, 0.8, 0.8, ink, x, 3.45, -0.1));
  return g;
};

const house = (p: any, x: number, z: number, c: string, roof: string) => {
  box(p, 5, 5, 4, c, x, 2.5, z);
  add(p, new THREE.ConeGeometry(4.1, 2.6, 4), roof, x, 6.3, z).rotation.y = Math.PI / 4;
  [-1.4, 1.4].forEach((dx) => {
    box(p, 1.3, 1.3, 0.1, '#ffffff', x + dx, 3.6, z + 2.03);
    box(p, 1, 1, 0.12, '#8fd3ff', x + dx, 3.6, z + 2.05);
  });
  box(p, 1.2, 2, 0.12, '#6b3f2a', x, 1, z + 2.05);
};

const build = (i: number) => {
  const sc = new THREE.Scene();
  const night = i >= 8 && i <= 10;
  const indoor = i === 1 || i === 4 || i === 6;
  sc.background = new THREE.Color(night ? '#1b2250' : i === 11 ? '#ff9e7a' : '#79c7ff');
  sc.add(new THREE.HemisphereLight(night ? '#8898ff' : '#ffffff', '#556644', night ? 0.7 : 0.9));
  const sun = new THREE.DirectionalLight(night ? '#aab8ff' : '#fff2d0', 0.7);
  sun.position.set(10, 25, 15);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left: -25, right: 25, top: 30, bottom: -10});
  sc.add(sun);
  box(sc, 80, 1, 80, indoor ? '#c99a66' : '#72bd5b', 0, -0.5, 0);
  if (indoor) {
    const wall = ['', '#b9a7f0', '', '', '#f7d98b', '', '#9fd8cf'][i];
    box(sc, 26, 22, 1, wall, 0, 11, -14);
    [-6, 6].forEach((x) => box(sc, 4, 4, 0.2, '#dff4ff', x, 9, -13.4));
  } else {
    box(sc, 8, 0.1, 80, '#9a9aa6', 0, 0.05, 0);
    ['#e8615a', '#4aa3df', '#f2b63d', '#8e6fd1', '#4cc08a', '#ef7fb0'].forEach((c, n) => house(sc, n % 2 ? 10 : -10, -4 - Math.floor(n / 2) * 7, c, '#8c2f39'));
    for (let n = 0; n < 8; n++) ball(sc, 3.5 + (n % 3), night ? '#23443a' : '#4d9a55', -28 + n * 8, 0, -34);
  }
  const me = dress(person(sc, '#141414', '#0d0d0d', i === 9 || i === 10 ? 'h-shock' : i === 11 ? 'h-happy' : 'h-flat', 0, 4, 1, 0, '#e8d3ae'));
  const crowdN = [5, 3, 1, 4, 3, 2, 0, 5, 8, 8, 6, 3][i];
  const crowd = Array.from({length: crowdN}, (_, n) =>
    person(sc, ['#e8615a', '#4cc08a', '#8e6fd1', '#ef7fb0'][n % 4], ['#5a3720', '#111111', '#e8d27a', '#c2452d'][n % 4], i === 9 || i === 10 ? 'shock' : i === 8 ? 'sad' : 'happy', (n % 2 ? 1 : -1) * (2 + (n % 3)), 2 - Math.floor(n / 2) * 1.8, 0.9, n % 3));
  const cardboard = i === 6 || i === 7;
  const skin = cardboard ? '#b98b5a' : i >= 10 ? '#7fae6a' : '#e8b088';
  const giant = i === 8 || i === 9 ? null : person(sc, cardboard ? '#a9794a' : i >= 10 ? '#3f7d4e' : '#e8743b', cardboard ? '#8a623c' : i >= 10 ? '#2f5d34' : '#7a3b22', cardboard ? 'sad' : 'happy', indoor ? 2 : 1.5, -9, indoor ? 2.4 : 4, i === 2 ? 1 : 0, skin);
  if (i === 1) {
    box(sc, 2.4, 1.4, 2.4, '#ffffff', -3, 0.7, 2);
    box(sc, 0.15, 0.8, 0.15, '#ff5a5a', -3, 1.8, 2);
    for (let n = 0; n < 9; n++) ball(sc, 0.8, ['#ff5a5a', '#ffd23f', '#4aa3df'][n % 3], -8 + n * 2, 8 + (n % 3), -8);
  }
  const drops = i === 2 ? Array.from({length: 24}, (_, n) => ball(sc, 0.18, '#4ac8ff', -3 + (n % 4) * 0.5, n * 0.5, 0)) : [];
  if (i === 3 && giant) {
    box(giant, 2.6, 1.3, 1.1, '#ffc928', 0, 2.3, -1);
    [-0.8, 0, 0.8].forEach((x) => box(giant, 0.55, 0.5, 1.14, '#8fd3ff', x, 2.55, -1));
  }
  if (i === 4) [-4, 4].forEach((x) => box(sc, 4, 0.4, 2.5, '#8b5a3c', x, 1.6, 1));
  if (i === 4) for (let n = 0; n < 30; n++) box(sc, 0.35, 0.35, 0.35, '#e8b25a', ((n * 37) % 11) - 5, 0.2, ((n * 17) % 9) - 2);
  if (i === 6) for (let n = 0; n < 8; n++) box(sc, 1.6, 1.2, 1.4, '#b98b5a', -6 + (n % 4) * 1.4, 0.6 + Math.floor(n / 4) * 1.2, -1);
  if (i >= 8 && i <= 10) house(sc, 0, -3, '#f4efe2', '#2b59c3');
  if (i === 8) crowd.forEach((c) => ball(c, 0.3, '#ffcc33', 1.2, 2.6, 0.5));
  return {sc, me, crowd, giant, drops};
};

const Video = () => {
  const frame = useCurrentFrame();
  const i = Math.min(lines.length - 1, Math.floor(frame / LINE));
  const f = frame - i * LINE;
  const canvas = useRef<HTMLCanvasElement>(null);
  const r = useRef<any>(null);
  const world = useRef<any>(null);

  useLayoutEffect(() => {
    if (!r.current) {
      r.current = new THREE.WebGLRenderer({canvas: canvas.current!, antialias: true, preserveDrawingBuffer: true});
      r.current.setPixelRatio(0.75);
      r.current.setSize(1080, 1920, false);
      r.current.shadowMap.enabled = true;
    }
    if (world.current?.i !== i) world.current = {i, ...build(i)};
    const {sc, me, crowd, giant, drops} = world.current;
    const t = f / LINE;
    const swing = Math.sin(f / 5);
    [me, ...crowd].forEach((c: any, n: number) => {
      c.position.y = Math.abs(Math.sin(f / 9 + n)) * (i === 9 ? 0.6 : 0.12);
      c.userData.arms[0].rotation.x = swing * 0.3;
      c.userData.arms[1].rotation.z = i === 11 || (i === 0 && n) ? 2.6 + swing * 0.3 : 0;
    });
    if (i === 8) crowd.forEach((c: any, n: number) => (c.position.z = 16 - Math.floor(n / 2) * 2 - t * 8));
    if (giant) {
      giant.userData.arms[0].rotation.x = -0.5 + Math.sin(f / 15) * 0.6;
      giant.userData.arms[1].rotation.z = 0.4 + Math.sin(f / 20) * 0.3;
      giant.position.y = i === 10 ? -17 * Math.max(0, 1 - t * 1.6) : i === 1 ? -9 * Math.max(0, 1 - t * 2) : Math.abs(Math.sin(f / 18)) * 0.5;
      giant.rotation.x = i === 7 ? -Math.max(0, t - 0.55) * 3.4 : 0;
    }
    drops.forEach((d: any, n: number) => (d.position.y = 12 - ((f / 5 + n * 0.5) % 12)));
    const shot = Math.floor(f / 100);
    const k = (f % 100) / 100;
    const cam = new THREE.PerspectiveCamera(55, 9 / 16, 0.1, 200);
    const [pos, look] = [
      [[8 - k * 3, 9, 24 - k * 2], [0, 5, -3]],
      [[1.5 - k, 3.5, 11.5 - k], [0, 2.9, 4]],
      [[-4 + k * 3, 1.2, 17], [1, 8, -8]],
    ][i === 11 ? 2 - shot : shot];
    const q = i === 9 || i === 10 ? Math.sin(f * 2.1) * 0.15 : 0;
    cam.position.set(pos[0] + q, pos[1] + q, pos[2]);
    cam.lookAt(look[0], look[1], look[2]);
    r.current.render(sc, cam);
  }, [frame]);

  const words = lines[i].split(' ');
  const word = words[Math.min(words.length - 1, Math.floor(f / (240 / words.length)))];
  return (
    <AbsoluteFill>
      <canvas ref={canvas} style={{width: '100%', height: '100%'}} />
      <div style={{position: 'absolute', top: 1280, width: '100%', textAlign: 'center', font: '900 100px Arial, sans-serif', color: '#fff', textShadow: '0 6px 0 #000, 0 0 16px #000'}}>{word}</div>
      {HAS_VOICE && <Audio src={staticFile('voice.mp3')} />}
    </AbsoluteFill>
  );
};

export const Root = () => (
  <Composition id="OddsideGiantHook" component={Video} durationInFrames={lines.length * LINE} fps={30} width={1080} height={1920} />
);
  
