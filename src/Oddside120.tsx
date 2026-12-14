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
  add(g, new THREE.CylinderGeometry(0.6, 0.6, 1.05, 24), skin, 0, 3.25, 0);
  const f = new THREE.Mesh(new THREE.CylinderGeometry(0.61, 0.61, 1, 24, 1, true, -0.8, 1.6), face(mood));
  f.position.set(0, 3.22, 0);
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
  [0.34, 0.5, 0.42, 0.58, 0.38, 0.52, 0.32].forEach((h, n) => { box(g, 0.19, h, 0.1, ink, -0.51 + n * 0.17, 3.86 - h / 2, 0.66).rotation.z = (n - 3) * 0.07; });
  [-0.6, 0.6].forEach((x) => box(g, 0.14, 0.8, 0.8, ink, x, 3.45, -0.1));
  return g;
};

const house = (p: any, x: number, z: number, c: string, roof: string, turn = 0) => {
  const h = new THREE.Group();
  h.position.set(x, 0, z);
  h.rotation.y = turn;
  p.add(h);
  box(h, 5.6, 0.4, 4.4, '#8d8a86', 0, 0.2, 0);
  box(h, 5.2, 5, 4, c, 0, 2.9, 0);
  for (let y = 1; y < 5.4; y += 0.55) box(h, 5.24, 0.05, 4.04, '#c9c2b8', 0, y, 0);
  const tri = new THREE.Shape();
  tri.moveTo(-3.1, 0); tri.lineTo(3.1, 0); tri.lineTo(0, 2.4);
  add(h, new THREE.ExtrudeGeometry(tri, {depth: 4.6, bevelEnabled: false}), roof, 0, 5.4, -2.3);
  box(h, 0.6, 1.8, 0.6, '#9b4a3a', 1.6, 7, -0.8);
  box(h, 0.9, 0.9, 0.1, '#ffffff', 0, 6.2, 2.32);
  [[-1.6, 4.1], [1.6, 4.1], [-1.6, 1.9], [1.6, 1.9]].forEach(([wx, wy]) => {
    box(h, 1.3, 1.3, 0.1, '#ffffff', wx, wy, 2.04);
    box(h, 1.05, 1.05, 0.12, '#ffd98a', wx, wy, 2.06);
    box(h, 0.08, 1.05, 0.14, '#ffffff', wx, wy, 2.07);
    box(h, 1.05, 0.08, 0.14, '#ffffff', wx, wy, 2.07);
    [-0.85, 0.85].forEach((d) => box(h, 0.3, 1.3, 0.12, roof, wx + d, wy, 2.06));
    box(h, 1.4, 0.25, 0.4, '#6b3f2a', wx, wy - 0.8, 2.2);
    [-0.4, 0, 0.4].forEach((d) => ball(h, 0.17, '#ff6f91', wx + d, wy - 0.62, 2.25));
  });
  box(h, 1.2, 2.3, 0.14, '#6b3f2a', 0, 1.5, 2.06);
  ball(h, 0.09, '#ffd23f', 0.35, 1.5, 2.18);
  box(h, 2.2, 0.2, 1.3, roof, 0, 2.9, 2.6);
  [-0.95, 0.95].forEach((d) => box(h, 0.14, 2.5, 0.14, '#ffffff', d, 1.6, 3.1));
  for (let fx = -2.8; fx <= 2.8; fx += 0.45) if (Math.abs(fx) > 0.9) box(h, 0.16, 0.9, 0.1, '#ffffff', fx, 0.45, 3.6);
};

const tree = (p: any, x: number, z: number) => {
  box(p, 0.6, 3, 0.6, '#7a4e2d', x, 1.5, z);
  [[0, 4, 0, 2.4], [-0.9, 3.4, 0.4, 1.5], [0.9, 3.6, -0.3, 1.5], [0, 5.2, 0, 1.4]].forEach(([dx, y, dz, w]) => box(p, w, w, w, '#3f9b4f', x + dx, y, z + dz));
};

const street = (p: any, night: boolean) => {
  [-5.6, 5.6].forEach((x) => box(p, 2.8, 0.2, 80, '#cfc8bd', x, 0.1, 0));
  for (let z = -30; z < 25; z += 4) box(p, 0.25, 0.02, 2, '#ffd23f', 0, 0.12, z);
  [-7, 7].forEach((x) => [3, -11].forEach((z) => {
    tree(p, x * 1.05, z);
    box(p, 0.18, 4.5, 0.18, '#2c2f3a', x * 0.62, 2.25, z - 3);
    ball(p, 0.35, night ? '#fff3b0' : '#e8e8e8', x * 0.62, 4.7, z - 3);
  }));
  ([['#d9443f', -3, -13], ['#3b7bd4', 3, -19]] as const).forEach(([c, x, z]) => {
    box(p, 2.2, 0.9, 3.8, c, x, 0.9, z);
    box(p, 2, 0.8, 2, '#bfe6ff', x, 1.75, z - 0.2);
    [-1.1, 1.1].forEach((dx) => [-1.2, 1.2].forEach((dz) => box(p, 0.35, 0.8, 0.8, '#1c1c1c', x + dx, 0.45, z + dz)));
  });
};

// Hidden clue: a picture of a sleeping hill
const clue = (p: any, x: number, y: number, z: number) => {
  box(p, 2.4, 1.9, 0.1, '#6b3f2a', x, y, z);
  box(p, 2.1, 1.6, 0.12, '#fff6e0', x, y, z + 0.01);
  add(p, new THREE.SphereGeometry(0.75, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#4d9a55', x, y - 0.5, z);
  [-0.25, 0.25].forEach((d) => box(p, 0.28, 0.06, 0.05, '#161616', x + d, y - 0.15, z + 0.77));
};

const details = (sc: any, i: number) => {
  if (i === 1 || i === 4 || i === 6) {
    add(sc, new THREE.CylinderGeometry(1.1, 1.1, 0.2, 24), '#ffffff', 0, 12.5, -13.4).rotation.x = Math.PI / 2;
    box(sc, 0.12, 0.8, 0.05, '#161616', 0, 12.8, -13.25);
    box(sc, 0.6, 0.12, 0.05, '#161616', 0.25, 12.5, -13.25);
    box(sc, 4, 7, 1, '#7a4e2d', -9.5, 3.5, -12.8);
    for (let n = 0; n < 30; n++) box(sc, 0.45, 1.1 + (n % 3) * 0.2, 0.5, ['#d9443f', '#3b7bd4', '#f2b63d', '#4cc08a'][n % 4], -11 + (n % 6) * 0.6, 1 + Math.floor(n / 6) * 1.3, -12.2);
    [-2.5, 0.5, 3.5].forEach((x) => clue(sc, x, 8, -13.4));
    box(sc, 0.08, 6, 0.08, '#2c2f3a', 0, 14, 0);
    add(sc, new THREE.ConeGeometry(1.6, 1.2, 20, 1, true), '#3f7d5a', 0, 10.6, 0);
    const lamp = new THREE.PointLight('#ffd38a', 0.7, 30);
    lamp.position.set(0, 10, 0);
    sc.add(lamp);
    return;
  }
  for (let n = 0; n < 7; n++) [0, 1, 2].forEach((k) => ball(sc, 2 - k * 0.4, '#ffffff', -30 + n * 10 + k * 2, 24 + (n % 3) * 3, -45));
  [-4.6, 4.6].forEach((x) => {
    add(sc, new THREE.CylinderGeometry(0.28, 0.34, 1, 12), '#d9443f', x, 0.7, 9);
    ball(sc, 0.3, '#d9443f', x, 1.25, 9);
  });
  for (let x = -3.5; x <= 3.5; x += 1) box(sc, 0.55, 0.03, 2.6, '#f4f4f4', x, 0.13, -6);
  box(sc, 0.25, 7, 0.25, '#2c2f3a', 4.5, 3.5, -7.5);
  box(sc, 0.9, 2.4, 0.8, '#2c2f3a', 4.5, 7.6, -7.5);
  ['#ff4a3d', '#ffc53d', '#3dff7a'].forEach((c, n) => ball(sc, 0.3, c, 4.5, 8.3 - n * 0.7, -7.1));
  if (i >= 8) clue(sc, -1.7, 4.3, -0.9);
};

const build = (i: number) => {
  const sc = new THREE.Scene();
  const night = i >= 8 && i <= 10;
  const indoor = i === 1 || i === 4 || i === 6;
  sc.background = new THREE.Color(night ? '#1b2250' : i === 11 ? '#ff9e7a' : '#79c7ff');
  sc.add(new THREE.HemisphereLight(night ? '#8898ff' : '#ffffff', '#556644', night ? 0.7 : 0.9));
  const sun = new THREE.DirectionalLight(night ? '#aab8ff' : '#fff2d0', 0.7);
  const golden = i === 5 || i === 7 || i === 11;
  sun.position.set(golden ? 22 : 10, golden ? 11 : 25, golden ? 10 : 15);
  if (golden) sun.color.set('#ffa94d');
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  mat('#ffd98a').emissive.set(night ? '#d98c2b' : '#000000');
  if (night) {
    const glow = new THREE.PointLight('#a35cff', 1.2, 45);
    glow.position.set(0, 9, -8);
    sc.add(glow);
  }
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
    ['#e8615a', '#4aa3df', '#f2b63d', '#8e6fd1', '#4cc08a', '#ef7fb0'].forEach((c, n) => house(sc, n % 2 ? 11 : -11, 1 - Math.floor(n / 2) * 7, c, ['#8c2f39', '#3d4a6b', '#4e6b3a'][n % 3], n % 2 ? -Math.PI / 2 : Math.PI / 2));
    street(sc, night);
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
  if (i === 1 || i === 6) {
    box(sc, 4, 0.8, 6, '#6b3f2a', 8, 0.4, -6);
    box(sc, 3.8, 0.5, 4.5, '#d9443f', 8, 1, -5.3);
    box(sc, 3, 0.4, 1.2, '#ffffff', 8, 1.3, -8);
    box(sc, 10, 0.05, 8, '#c05a8a', 0, 0.02, 2);
  }
  if (i === 8) crowd.forEach((c) => ball(c, 0.3, '#ffcc33', 1.2, 2.6, 0.5));
  details(sc, i);
  const extras = i === 0 ? [-17, 17].map((x, n) => person(sc, n ? '#4aa3df' : '#8e6fd1', '#3b2a20', 'happy', x, -8 - n * 10, 3.6, n)) : [];
  return {sc, me, crowd, giant, drops, extras, sun};
};

const indoor = (i: number) => i === 1 || i === 4 || i === 6;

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
      r.current.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    if (world.current?.i !== i) world.current = {i, ...build(i)};
    const {sc, me, crowd, giant, drops, extras, sun} = world.current;
    const t = f / LINE;
    const walk = (c: any, x0: number, z0: number, x1: number, z1: number, p: number, face = 0) => {
      const m = Math.min(1, Math.max(0, p));
      const moving = m > 0 && m < 1;
      const step = moving ? Math.sin(f / 4 + x0) * 0.7 : 0;
      c.position.set(x0 + (x1 - x0) * m, moving ? Math.abs(step) * 0.15 : 0, z0 + (z1 - z0) * m);
      c.rotation.y = moving ? Math.atan2(x1 - x0, z1 - z0) : face;
      c.userData.legs[0].rotation.x = step;
      c.userData.legs[1].rotation.x = -step;
      c.userData.arms[0].rotation.x = -step;
      c.userData.arms[1].rotation.set(step, 0, 0);
    };
    walk(me, 0, i === 0 ? -5 : 4, i === 7 ? 3 : 0, i === 7 ? 9 : 4, i === 0 ? t * 3.5 : i === 7 ? (t - 0.6) * 2.5 : 0);
    if (i === 11) me.userData.arms[1].rotation.z = 2.6 + Math.sin(f / 5) * 0.3;
    if (i === 6) me.userData.arms.forEach((a: any) => (a.rotation.x = -1.4 + Math.sin(f / 7) * 0.4));
    crowd.forEach((c: any, n: number) => {
      const side = n % 2 ? 1 : -1;
      const row = Math.floor(n / 2);
      if (i === 4) {
        walk(c, side * 4, -0.8 + row * 2.6, side * 4, 0, 0);
        c.position.y = 0.3;
        c.userData.legs.forEach((l: any) => (l.rotation.x = -Math.PI / 2));
        c.userData.arms[1].rotation.x = -1.3 + Math.sin(f / 6 + n) * 0.6;
      } else if (i === 1 || i === 5) walk(c, side * 11, row * 2, side * (2.8 + row), 2 - row, t * 2.5 - n * 0.15, -side * 0.9);
      else if (i === 8) walk(c, side * (2 + row), 24 + row, side * (2 + row * 0.8), 8 - row, t * 1.3, Math.PI);
      else if (i === 9) walk(c, side * (1.5 + row), -1, side * (6 + row), 14 + row, t * 1.6 - n * 0.05);
      else if (i === 10) walk(c, side * (2.5 + row), 6 - row, side * (3 + row), 9 - row, t * 2, Math.PI);
      else if (i === 11) {
        walk(c, side * (3 + row), 1 - row, 0, 0, 0, -side * 0.5);
        c.userData.arms[1].rotation.z = 2.6 + Math.sin(f / 5 + n) * 0.4;
      } else walk(c, side * 5.6, side * (10 + row * 3), side * 5.6, -side * (10 - row * 3), t + row * 0.12);
    });
    if (giant) {
      giant.userData.arms[0].rotation.x = -0.5 + Math.sin(f / 15) * 0.6;
      giant.userData.arms[1].rotation.z = 0.4 + Math.sin(f / 20) * 0.3;
      giant.position.y = i === 10 ? -17 * Math.max(0, 1 - t * 1.6) : i === 1 ? -9 * Math.max(0, 1 - t * 2) : Math.abs(Math.sin(f / 18)) * 0.5;
      giant.position.x = indoor(i) ? 2 : 1.5 + ([0, 3, 5].includes(i) ? Math.max(0, 1 - t * 2) * 14 : 0);
      const g = giant.userData.legs;
      const gs = [0, 3, 5].includes(i) && t < 0.5 ? Math.sin(f / 9) * 0.5 : 0;
      g[0].rotation.x = gs;
      g[1].rotation.x = -gs;
      giant.rotation.x = i === 7 ? -Math.max(0, t - 0.55) * 3.4 : 0;
    }
    drops.forEach((d: any, n: number) => (d.position.y = 12 - ((f / 5 + n * 0.5) % 12)));
    extras.forEach((g: any, n: number) => {
      g.position.z = -16 + t * 14 + n * 4;
      g.userData.legs[0].rotation.x = Math.sin(f / 10 + n) * 0.5;
      g.userData.legs[1].rotation.x = -Math.sin(f / 10 + n) * 0.5;
    });
    sun.intensity = i === 9 && t > 0.6 ? 0.1 : 0.75;
    const shot = Math.floor(f / 60);
    const k = (f % 60) / 60;
    const cam = new THREE.PerspectiveCamera(55, 9 / 16, 0.1, 200);
    const shots = [
      [[8 - k * 2, 9, 24 - k * 2], [0, 5, -3]],
      [[0.8 - k * 0.5, 3.4, 10.5 - k], [0, 3, 4]],
      [[-4 + k * 2, 1.2, 17], [1, 8, -8]],
      [[1.7, 4.4, 8.5 - k], [1, 5, -9]],
      [[-5 + k * 2, 3.2, 11], [0, 3, 1]],
    ];
    if (i === 0) shots[0] = [[0, 30 - k * 3, 38 - k * 5], [0, 2, -8]];
    const [pos, look] = shots[i === 11 ? 4 - shot : shot];
    const q = i === 9 || i === 10 ? Math.sin(f * 2.1) * 0.15 : 0;
    cam.position.set(pos[0] + q, pos[1] + q, pos[2]);
    cam.lookAt(look[0], look[1], look[2]);
    r.current.render(sc, cam);
  }, [frame]);

  const words = lines[i].split(' ');
  const flash = i === 11 ? Math.max(0, 1 - Math.abs(f - 225) / 20) : 0;
  const word = words[Math.min(words.length - 1, Math.floor(f / (240 / words.length)))];
  return (
    <AbsoluteFill>
      <canvas ref={canvas} style={{width: '100%', height: '100%', filter: 'saturate(1.2) contrast(1.05)'}} />
      <div style={{position: 'absolute', top: 1280, width: '100%', textAlign: 'center', font: '900 100px Arial, sans-serif', color: '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 6px 8px #0008'}}>{word}</div>
      <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 55%, rgba(0,0,0,0.45))'}} />
      <AbsoluteFill style={{background: '#fff', opacity: flash}} />
      {HAS_VOICE && <Audio src={staticFile('voice.mp3')} />}
    </AbsoluteFill>
  );
};

export const Root = () => (
  <Composition id="OddsideGiantHook" component={Video} durationInFrames={lines.length * LINE} fps={30} width={1080} height={1920} />
);
    
