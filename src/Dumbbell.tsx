import { useEffect, useRef, useState } from 'react';
import { ACESFilmicToneMapping, CanvasTexture, CircleGeometry, CylinderGeometry, DirectionalLight, Group, LatheGeometry, Mesh, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, RepeatWrapping, Scene, SRGBColorSpace, Vector2, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// A round plate with soft edges, lying along the X axis.
const plate = (radius: number, width: number) => {
  const b = 0.07, w = width / 2;
  const points = [new Vector2(0.001, -w)];
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; points.push(new Vector2(radius - b + b * Math.sin(a), -w + b - b * Math.cos(a))); }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; points.push(new Vector2(radius - b + b * Math.cos(a), w - b + b * Math.sin(a))); }
  points.push(new Vector2(0.001, w));
  return new LatheGeometry(points, 72).rotateZ(-Math.PI / 2);
};

// "AQUBE FITNESS" written around the face of the big plates.
const lettering = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d')!;
  g.translate(512, 512);
  g.strokeStyle = g.fillStyle = '#ffc20e';
  g.lineWidth = 9;
  g.beginPath(); g.arc(0, 0, 490, 0, Math.PI * 2); g.stroke();
  g.font = '700 84px Oswald, Impact, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const text = 'AQUBE FITNESS • AQUBE FITNESS • ';
  [...text].forEach((ch, i) => { g.save(); g.rotate((i / text.length) * Math.PI * 2); g.fillText(ch, 0, -425); g.restore(); });
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

// The cross pattern on the handle.
const knurl = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.fillRect(0, 0, 32, 32);
  g.strokeStyle = '#000'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(32, 32); g.moveTo(32, 0); g.lineTo(0, 32); g.stroke();
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(22, 16);
  return t;
};

function start(box: HTMLElement, onFail: () => void) {
  let renderer: WebGLRenderer;
  try { renderer = new WebGLRenderer({ alpha: true, antialias: true }); } catch { onFail(); return () => {}; }
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%';
  box.appendChild(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  room.dispose(); pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.75;
  const key = new DirectionalLight('#fff1cc', 2.6); key.position.set(3, 5, 5); scene.add(key);
  const rim = new DirectionalLight('#ffc20e', 2.2); rim.position.set(-5, 1, -4); scene.add(rim);

  const letters = lettering(), grip = knurl();
  const gold = new MeshStandardMaterial({ color: '#ffb400', metalness: 0.85, roughness: 0.27 });
  const black = new MeshStandardMaterial({ color: '#1b1b1b', metalness: 0.35, roughness: 0.42 });
  const steel = new MeshStandardMaterial({ color: '#d8d8d8', metalness: 1, roughness: 0.28, bumpMap: grip, bumpScale: 1.5 });
  const print = new MeshStandardMaterial({ map: letters, transparent: true, metalness: 0.3, roughness: 0.4 });
  const parts = new Group();
  const add = (geometry: Mesh['geometry'], material: MeshStandardMaterial, x = 0) => { const m = new Mesh(geometry, material); m.position.x = x; parts.add(m); };
  add(new CylinderGeometry(0.17, 0.17, 1.9, 40).rotateZ(Math.PI / 2), steel);
  for (const s of [-1, 1]) {
    add(plate(0.27, 0.16), gold, s * 0.86);
    add(plate(1.05, 0.34), black, s * 1.1);
    add(plate(0.76, 0.3), gold, s * 1.42);
    add(plate(0.52, 0.26), gold, s * 1.7);
    add(plate(0.2, 0.3), black, s * 1.9);
    // lettering on both faces of the big plate
    add(new CircleGeometry(0.97, 72).rotateY(Math.PI / 2), print, s * 1.1 + 0.173);
    add(new CircleGeometry(0.97, 72).rotateY(-Math.PI / 2), print, s * 1.1 - 0.173);
  }
  const model = new Group();
  model.add(parts);
  model.rotation.z = 0.3;
  scene.add(model);
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = -0.65, speed = 0, tiltX = 0.2, aimX = 0.2, dragging = false, lastX = 0, frame = 0, visible = true, last = 0;
  const draw = () => {
    parts.rotation.y = angle;
    model.rotation.x = tiltX;
    model.position.y = still ? 0 : Math.sin(last / 1100) * 0.06;
    renderer.render(scene, camera);
  };
  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!dragging) { angle += (0.45 + speed) * dt; speed *= Math.exp(-2.2 * dt); }
    tiltX += (aimX - tiltX) * Math.min(1, dt * 5);
    draw();
    frame = requestAnimationFrame(loop);
  };
  // Runs only while it can be seen, to save phone battery.
  const update = () => {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    if (still) draw(); else { last = performance.now(); frame = requestAnimationFrame(loop); }
  };
  const resize = () => {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Far enough back to fit the full length at any turn.
    camera.position.z = Math.max(2.75 / (Math.tan(Math.PI / 12) * camera.aspect), 1.6 / Math.tan(Math.PI / 12));
    camera.updateProjectionMatrix();
    draw();
  };

  const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; speed = 0; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    const d = (e.clientX - lastX) * 0.011;
    lastX = e.clientX; angle += d; speed = Math.max(-7, Math.min(7, d * 40));
    if (still) draw();
  };
  const up = () => { dragging = false; };
  const aim = (e: PointerEvent) => { if (e.pointerType === 'mouse') aimX = 0.2 + (e.clientY / innerHeight - 0.5) * 0.5; };
  const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame); onFail(); };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('webglcontextlost', lost);
  addEventListener('pointermove', aim, { passive: true });
  document.addEventListener('visibilitychange', update);
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); });
  seen.observe(box);
  const sized = new ResizeObserver(resize);
  sized.observe(box);
  resize();

  return () => {
    cancelAnimationFrame(frame);
    seen.disconnect(); sized.disconnect();
    removeEventListener('pointermove', aim);
    document.removeEventListener('visibilitychange', update);
    canvas.removeEventListener('webglcontextlost', lost);
    parts.children.forEach((m) => (m as Mesh).geometry.dispose());
    [gold, black, steel, print, letters, grip, env].forEach((x) => x.dispose());
    renderer.dispose();
    canvas.remove();
  };
}

export function Dumbbell({ className = '' }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stop = () => {}, gone = false;
    // Wait for the logo font, but never longer than 1.5 seconds.
    Promise.race([document.fonts.load('700 84px Oswald').catch(() => {}), new Promise((r) => setTimeout(r, 1500))])
      .then(() => { if (!gone && box.current) stop = start(box.current, () => setFailed(true)); });
    return () => { gone = true; stop(); };
  }, []);
  if (failed) return null; // no 3D support: the page simply shows without it
  return <div ref={box} role="img" aria-label="3D dumbbell in AQube Fitness colours. Drag to turn it." className={`cursor-grab active:cursor-grabbing [&>canvas]:touch-pan-y ${className}`} />;
}
