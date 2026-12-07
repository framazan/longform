import { useEffect, useRef } from 'react';
import { PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';

export const spaceship = 'https://wlt-ai-cdn.art/spark-2.0/rad/spaceship-lod.rad';

const directions = new Map([
  ['ArrowLeft', new Vector3(-1, 0, 0)], ['ArrowRight', new Vector3(1, 0, 0)],
  ['ArrowUp', new Vector3(0, 0, -1)], ['ArrowDown', new Vector3(0, 0, 1)],
]);

export default function CabinViewer({ onReady, onFailure, active: interactive }: {
  active: boolean;
  onReady: () => void;
  onFailure: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (interactive) canvas.current?.focus({ preventScroll: true });
  }, [interactive]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas: element, antialias: false });
    } catch {
      onFailure();
      return;
    }
    const scene = new Scene();
    const camera = new PerspectiveCamera(70, 1, .04, 1000);
    const spark = new SparkRenderer({
      renderer, pagedExtSplats: true, maxPagedSplats: 32 * 65536, lodSplatCount: 650000,
    });
    const splats = new SplatMesh({ url: spaceship, paged: true });
    scene.add(spark, splats);
    let pitch = 0;
    let yaw = 0;
    let frame = 0;
    let last = 0;
    let active = true;
    let dead = false;
    let pointer: { id: number; x: number; y: number } | undefined;
    const keys = new Set<string>();
    const direction = new Vector3();
    const vertical = new Vector3(0, 1, 0);
    camera.position.set(0, 6.5, 0);

    function render(now: number) {
      frame = 0;
      if (dead || !active) return;
      const dt = last ? Math.min(.085, (now - last) / 1000) : 0;
      last = now;
      direction.set(0, 0, 0);
      for (const key of keys) direction.add(directions.get(key)!);
      if (direction.lengthSq() > 0) {
        direction.normalize().applyAxisAngle(vertical, yaw);
        camera.position.addScaledVector(direction, dt * 2.5);
      }
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
      camera.updateMatrixWorld();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    }

    function resize() {
      if (!element) return;
      const { clientWidth, clientHeight } = element;
      if (!clientWidth || !clientHeight) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.4));
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    const visibility = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active && !frame) frame = requestAnimationFrame(render);
      if (!active) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        keys.clear();
      }
    });
    visibility.observe(element);

    function down(event: PointerEvent) {
      if (!element || pointer || event.button !== 0) return;
      element.focus({ preventScroll: true });
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      element.setPointerCapture?.(event.pointerId);
      event.preventDefault();
    }
    function move(event: PointerEvent) {
      if (pointer?.id !== event.pointerId) return;
      yaw -= (event.clientX - pointer.x) * .0046;
      pitch = Math.max(-1.3, Math.min(1.3, pitch - (event.clientY - pointer.y) * .0046));
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    }
    function up(event: PointerEvent) {
      if (pointer?.id === event.pointerId) pointer = undefined;
    }
    function keyboard(event: KeyboardEvent) {
      const heading = directions.get(event.key);
      if (!heading) return;
      event.preventDefault();
      if (event.type === 'keyup') {
        keys.delete(event.key);
      } else if (!keys.has(event.key)) {
        keys.add(event.key);
        direction.copy(heading).applyAxisAngle(vertical, yaw);
        camera.position.addScaledVector(direction, .13);
      }
    }
    function clear() { keys.clear(); }
    function lost(event: Event) {
      event.preventDefault();
      onFailure();
    }

    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);
    element.addEventListener('lostpointercapture', up);
    element.addEventListener('keydown', keyboard);
    element.addEventListener('keyup', keyboard);
    element.addEventListener('blur', clear);
    window.addEventListener('blur', clear);
    element.addEventListener('webglcontextlost', lost);
    splats.initialized.then(() => { if (!dead) onReady(); }, () => { if (!dead) onFailure(); });
    resize();
    frame = requestAnimationFrame(render);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', up);
      element.removeEventListener('lostpointercapture', up);
      element.removeEventListener('keydown', keyboard);
      element.removeEventListener('keyup', keyboard);
      element.removeEventListener('blur', clear);
      window.removeEventListener('blur', clear);
      element.removeEventListener('webglcontextlost', lost);
      splats.dispose();
      spark.dispose();
      renderer.dispose();
    };
  }, [onReady, onFailure]);

  return <canvas ref={canvas} className="cabin-canvas" tabIndex={interactive ? 0 : -1}
    aria-label="Cozy Spaceship. Drag to look around. Arrow keys move the camera." />;
}
