import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { USDLoader } from 'three/addons/loaders/USDLoader.js';
import earthModelUrl from '../../Earth_1_12756.usdz?url';

type Particle = {
  x: number;
  y: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  offsetX: number;
  offsetY: number;
  isWord: boolean;
  wordIndex: number;
  changeEvery: number;
};

const words = [
  'motion', 'memory', 'space', 'predict', 'language', 'object', 'future', 'action', 'shape', 'world',
  'image', 'change', 'cause', 'effect', 'distance', 'gravity', 'time', 'observe', 'imagine', 'learn',
  'state', 'signal', 'light', 'surface', 'structure', 'possibility', 'trajectory', 'meaning', 'direction',
  'matter', 'reason', 'dream', 'movement', 'reality', 'token', 'scene', 'depth', 'model', 'place',
  'event', 'motion', 'world', 'velocity', 'orbit', 'gravity', 'pattern', 'particle', 'energy', 'force',
  'dimension', 'perspective', 'vision', 'predict', 'explore', 'discover', 'memory', 'context', 'action',
  'sensor', 'camera', 'motion', 'position', 'object', 'form', 'volume', 'distance', 'sequence', 'time',
  'experience', 'dream', 'possibility', 'latent', 'representation', 'inference', 'embedding', 'coordinate',
  'reality', 'world', 'space', 'change', 'matter', 'simulation', 'imagination', 'intelligence',
];
const letters = 'abcdefghijklmnopqrstuvwxyz0123456789';
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

function createParticles(): Particle[] {
  let seed = 918273;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const wordCount = 92;
  return Array.from({ length: 360 }, (_, index) => {
    const isWord = index < wordCount;
    const wordIndex = Math.floor(random() * words.length);
    return {
      x: .035 + random() * .93,
      y: .06 + random() * .88,
      size: isWord ? 13 + random() * 14 : 11 + random() * 12,
      alpha: isWord ? .24 + random() * .36 : .18 + random() * .34,
      phase: random() * Math.PI * 2,
      speed: .24 + random() * .65,
      offsetX: 0,
      offsetY: 0,
      isWord,
      wordIndex,
      changeEvery: 3.6 + random() * 3.2,
    };
  });
}

export function WordIntro({ title, subtitle, holdAtEnd = false, showSubtitle = true }: { title: string; subtitle: string; holdAtEnd?: boolean; showSubtitle?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modelCanvasRef = useRef<HTMLCanvasElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const secondLineRef = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const earthSlotRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const modelCanvas = modelCanvasRef.current;
    const lockup = lockupRef.current;
    const secondLine = secondLineRef.current;
    if (!section || !canvas || !modelCanvas || !lockup || !secondLine) return;
    const articleCopy = section.nextElementSibling instanceof HTMLElement ? section.nextElementSibling : null;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const renderer = new THREE.WebGLRenderer({ canvas: modelCanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, .05, 100);
    camera.position.z = 2.3;
    scene.add(new THREE.AmbientLight(0xffffff, 1.4));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(-2, 1.5, 3);
    scene.add(keyLight);
    const earthPivot = new THREE.Group();
    scene.add(earthPivot);
    let earthModel: THREE.Group | null = null;
    let disposed = false;

    new USDLoader().loadAsync(earthModelUrl).then((model) => {
      if (disposed) return;
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      model.position.sub(center);
      model.scale.setScalar(2 / Math.max(size.x, size.y, size.z));
      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
          material.transparent = true;
          material.opacity = 0;
          material.depthWrite = false;
          material.needsUpdate = true;
        }
      });
      earthModel = model;
      earthPivot.add(model);
      schedule();
    }).catch((error: unknown) => {
      console.error('Could not load the Earth USDZ model.', error);
    });

    const particles = createParticles();
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: -1000, y: -1000, targetX: -1000, targetY: -1000, active: false };
    let width = 0;
    let height = 0;
    let ratio = 1;
    let progress = 0;
    let active = false;
    let frame = 0;
    let previousTime = 0;
    const drag = { active: false, pointerId: -1, lastX: 0, lastY: 0 };
    let manualX = 0;
    let manualY = 0;
    let momentumX = 0;
    let momentumY = 0;
    let earthScreenX = 0;
    let earthScreenY = 0;
    let earthScreenRadius = 0;

    const resize = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      ratio = Math.min(devicePixelRatio || 1, 1.6);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      schedule();
    });
    resize.observe(canvas);

    const visibility = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) schedule();
    }, { rootMargin: '100px' });
    visibility.observe(section);

    function updateProgress() {
      const rect = section!.getBoundingClientRect();
      const sectionProgress = reducedMotion.matches ? 1 : clamp(-rect.top / Math.max(1, rect.height - innerHeight));
      progress = reducedMotion.matches ? 1 : clamp(sectionProgress / .8);
      const reveal = smooth((progress - .42) / .3);
      const exit = holdAtEnd ? 0 : smooth((sectionProgress - .6) / .32);
      lockup!.style.transform = `translateY(${-exit * height * 0.8}px)`;
      const articleReveal = smooth((sectionProgress - .54) / .34);
      if (articleCopy) {
        articleCopy.style.transform = `translateY(${(1 - articleReveal) * height * .57}px)`;
        articleCopy.style.opacity = '1';
      }
      const lineHeight = lockup!.querySelector<HTMLElement>('.word-intro-first-line')?.getBoundingClientRect().height ?? 0;
      secondLine!.style.maxHeight = `${lineHeight * reveal}px`;
      secondLine!.style.opacity = String(reveal);
    }

    function paint(now: number) {
      frame = 0;
      if (!width || !height) return;
      const dt = Math.min(.04, previousTime ? (now - previousTime) / 1000 : .016);
      previousTime = now;
      updateProgress();
      pointer.x += (pointer.targetX - pointer.x) * .16;
      pointer.y += (pointer.targetY - pointer.y) * .16;

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.fillStyle = '#030405'; ctx.fillRect(0, 0, width, height);
      const morph = smooth((progress - .27) / .38);
      const settle = smooth((progress - .65) / .15);
      const earthSlot = earthSlotRef.current?.getBoundingClientRect();
      const targetX = earthSlot ? earthSlot.left + earthSlot.width / 2 : width / 2;
      let glyphRadius = (earthSlot?.height ?? 60) * .43;
      let baselineOffset = 0;
      if (earthSlotRef.current) {
        const style = getComputedStyle(earthSlotRef.current);
        ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const glyph = ctx.measureText('o');
        glyphRadius = (glyph.actualBoundingBoxAscent + glyph.actualBoundingBoxDescent) / 2;
        baselineOffset = parseFloat(style.fontSize) * .08;
      }
      const smallRadius = Math.max(1, glyphRadius);
      const targetY = earthSlot ? earthSlot.bottom - smallRadius - baselineOffset : height / 2;
      const globeX = width / 2 + (targetX - width / 2) * settle;
      const globeY = height * .48 + (targetY - height * .48) * settle;
      const largeRadius = Math.min(width, height) * .255;
      const earthRadius = largeRadius + (smallRadius - largeRadius) * settle;
      earthScreenX = globeX;
      earthScreenY = globeY;
      earthScreenRadius = earthRadius;
      const rotation = now * .00012 + progress * 2.5;
      const fadeToEarth = smooth((progress - .39) / .18);
      const earthAlpha = smooth((progress - .38) / .22);
      const pixelsPerUnit = height / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z);
      earthPivot.position.set((globeX - width / 2) / pixelsPerUnit, (height / 2 - globeY) / pixelsPerUnit, 0);
      earthPivot.scale.setScalar(earthRadius / pixelsPerUnit);
      if (!drag.active) {
        manualX += momentumX;
        manualY += momentumY;
        const friction = Math.pow(.92, dt * 60);
        momentumX *= friction;
        momentumY *= friction;
      }
      earthPivot.rotation.set(.08 + manualX, rotation + manualY, .015);
      canvas.style.cursor = earthModel && progress > .55 ? (drag.active ? 'grabbing' : 'grab') : 'default';
      if (earthModel) {
        earthModel.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const material of materials) material.opacity = earthAlpha;
        });
      }
      const rotationY = now * .00006 + progress * 1.7;
      const ordered = particles.map((particle, index) => {
        const theta = Math.acos(1 - 2 * ((index + .5) / particles.length));
        const phi = index * 2.399963229728653 + rotationY;
        const sphereX = Math.sin(theta) * Math.cos(phi);
        const sphereY = Math.cos(theta);
        const sphereZ = Math.sin(theta) * Math.sin(phi);
        const depth = (sphereZ + 1) / 2;
        const driftX = Math.sin(now * .00025 * particle.speed + particle.phase) * 17;
        const driftY = Math.cos(now * .00019 * particle.speed + particle.phase * 1.2) * 13;
        let mouseX = 0; let mouseY = 0;
        if (pointer.active && !reducedMotion.matches) {
          const dx = particle.x * width - pointer.x;
          const dy = particle.y * height - pointer.y;
          const distance = Math.hypot(dx, dy);
          const force = Math.max(0, 1 - distance / 190);
          if (distance > 0) { mouseX = dx / distance * force * 88; mouseY = dy / distance * force * 88; }
        }
        particle.offsetX += (mouseX - particle.offsetX) * Math.min(1, dt * 8);
        particle.offsetY += (mouseY - particle.offsetY) * Math.min(1, dt * 8);
        return {
          particle,
          x: (particle.x * width + driftX + particle.offsetX) * (1 - morph) + (globeX + sphereX * earthRadius * 1.12) * morph,
          y: (particle.y * height + driftY + particle.offsetY) * (1 - morph) + (globeY + sphereY * earthRadius * 1.12) * morph,
          depth,
        };
      }).sort((a, b) => a.depth - b.depth);

      for (const { particle, x, y, depth } of ordered) {
        const alpha = particle.alpha * (1 - fadeToEarth * .92) * (1 - settle * .88);
        if (alpha < .015) continue;
        const cycle = now / (particle.changeEvery * 1000) + particle.phase / (Math.PI * 2);
        const step = Math.floor(cycle);
        const crossfade = smooth((cycle - step - .76) / .24);
        const current = particle.isWord
          ? words[(particle.wordIndex + step * 11) % words.length]
          : letters[(Math.floor(now / (2100 + particle.phase * 220)) + particle.wordIndex) % letters.length];
        const next = particle.isWord ? words[(particle.wordIndex + (step + 1) * 11) % words.length] : current;
        ctx.save();
        ctx.globalAlpha = alpha * (.5 + depth * .5);
        ctx.fillStyle = particle.isWord ? '#9aacc0' : '#c2cbd3';
        ctx.font = `${particle.isWord ? 400 : 500} ${particle.size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.translate(x, y);
        ctx.rotate((1 - morph) * Math.sin(now * .00017 + particle.phase) * .11 + morph * (depth - .5) * .14);
        ctx.globalAlpha *= 1 - crossfade;
        ctx.fillText(current, 0, 0);
        if (particle.isWord && crossfade > .01) {
          ctx.globalAlpha = alpha * (.5 + depth * .5) * crossfade;
          ctx.fillText(next, 0, 0);
        }
        ctx.restore();
      }

      renderer.render(scene, camera);
      if (active && !reducedMotion.matches) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function onScroll() { if (active) schedule(); }
    function onPointerMove(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      pointer.targetX = event.clientX - rect.left;
      pointer.targetY = event.clientY - rect.top;
      pointer.active = true;
      if (drag.active && drag.pointerId === event.pointerId) {
        const dx = event.clientX - drag.lastX;
        const dy = event.clientY - drag.lastY;
        manualY += dx * .008;
        manualX = Math.max(-.9, Math.min(.9, manualX + dy * .008));
        momentumY = dx * .0012;
        momentumX = dy * .0012;
        drag.lastX = event.clientX;
        drag.lastY = event.clientY;
      }
      schedule();
    }
    function onPointerDown(event: PointerEvent) {
      if (!earthModel || progress < .55) return;
      const rect = canvas!.getBoundingClientRect();
      const distanceToEarth = Math.hypot(event.clientX - rect.left - earthScreenX, event.clientY - rect.top - earthScreenY);
      if (distanceToEarth > earthScreenRadius * 1.65) return;
      drag.active = true;
      drag.pointerId = event.pointerId;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      momentumX = 0;
      momentumY = 0;
      canvas!.setPointerCapture(event.pointerId);
      event.preventDefault();
      schedule();
    }
    function onPointerUp(event: PointerEvent) {
      if (!drag.active || drag.pointerId !== event.pointerId) return;
      drag.active = false;
      drag.pointerId = -1;
      schedule();
    }
    function onPointerLeave() {
      pointer.active = false;
      pointer.targetX = -1000;
      pointer.targetY = -1000;
      if (!drag.active) canvas!.style.cursor = 'default';
      schedule();
    }

    addEventListener('scroll', onScroll, { passive: true });
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    reducedMotion.addEventListener('change', schedule);
    schedule();

    return () => {
      resize.disconnect(); visibility.disconnect();
      removeEventListener('scroll', onScroll);
      canvas!.removeEventListener('pointermove', onPointerMove);
      canvas!.removeEventListener('pointerdown', onPointerDown);
      canvas!.removeEventListener('pointerup', onPointerUp);
      canvas!.removeEventListener('pointercancel', onPointerUp);
      canvas!.removeEventListener('pointerleave', onPointerLeave);
      reducedMotion.removeEventListener('change', schedule);
      cancelAnimationFrame(frame);
      disposed = true;
      earthModel?.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        for (const material of (Array.isArray(object.material) ? object.material : [object.material])) material.dispose();
      });
      renderer.dispose();
    };
  }, []);

  return <section className="word-intro" data-scroll-scene ref={sectionRef} aria-labelledby="site-title">
    <div className="word-intro-sticky">
      <canvas ref={canvasRef} className="word-intro-canvas" aria-hidden="true" />
      <canvas ref={modelCanvasRef} className="word-intro-model" aria-hidden="true" />
      <div className="word-intro-copy" ref={lockupRef}>
        <h1 className="word-intro-title" id="site-title">
          <span className="sr-only">{title}</span>
          <span className="word-intro-first-line" aria-hidden="true">From Words</span>
          <span className="word-intro-second-line" ref={secondLineRef} aria-hidden="true">to W<span className="word-intro-earth-slot" ref={earthSlotRef}>o</span>rlds</span>
        </h1>
        {showSubtitle && <p className="word-intro-subtitle" ref={subtitleRef}>{subtitle}</p>}
      </div>
    </div>
  </section>;
}
