import { useEffect, useRef, useState } from 'react';

interface Petal {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftX: number;
  swayAmp: number;
  swayFreq: number;
  rotation: number;
  rotationSpeed: number;
  flipPhase: number;
  flipSpeed: number;
  opacity: number;
  phase: number;
  tint: string;
}

const PETAL_TINTS = ['#e89eb4', '#f2bccb', '#e290a8', '#f5ced9'];

// WCAG 2.2.2: motion that starts on its own must end within 5 seconds when there is no pause control.
const FADE_START_SECONDS = 3.5;
const FADE_DURATION_SECONDS = 1.5;

function createPetal(width: number, height: number, spawnAbove: boolean): Petal {
  const depth = 0.55 + Math.random() * 0.65;
  return {
    x: Math.random() * width,
    y: spawnAbove ? -24 - Math.random() * (height * 0.25) : Math.random() * height,
    size: (7 + Math.random() * 6.5) * depth,
    speedY: (20 + Math.random() * 24) * depth,
    driftX: -10 + Math.random() * 18,
    swayAmp: 14 + Math.random() * 26,
    swayFreq: 0.45 + Math.random() * 0.55,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (-0.55 + Math.random() * 1.1) * depth,
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 1.1 + Math.random() * 1.3,
    opacity: 0.34 + depth * 0.24,
    phase: Math.random() * Math.PI * 2,
    tint: PETAL_TINTS[Math.floor(Math.random() * PETAL_TINTS.length)],
  };
}

function drawSakuraPetal(
  ctx: CanvasRenderingContext2D,
  petal: Petal,
  viewportWidth: number,
  fade: number,
) {
  // Softly attenuate petals passing over the center reading column so text stays effortless to read
  const normX = viewportWidth > 0 ? petal.x / viewportWidth : 0.5;
  const edgeDistance = Math.abs(normX - 0.5) * 2; // 0 at center, 1 at edge
  const readabilityFactor = viewportWidth >= 768 ? 0.52 + edgeDistance * 0.48 : 0.72;
  const finalAlpha = petal.opacity * readabilityFactor * fade;

  const flipScaleY = 0.35 + Math.abs(Math.cos(petal.flipPhase)) * 0.65;

  ctx.save();
  ctx.translate(petal.x, petal.y);
  ctx.rotate(petal.rotation);
  ctx.scale(1, flipScaleY);
  ctx.globalAlpha = finalAlpha;

  const s = petal.size;
  ctx.beginPath();
  // Authentic sakura petal silhouette with delicate tip cleft
  ctx.moveTo(0, s * 0.85);
  ctx.bezierCurveTo(-s * 0.82, s * 0.35, -s * 0.72, -s * 0.62, -s * 0.14, -s * 0.85);
  ctx.lineTo(0, -s * 0.58);
  ctx.lineTo(s * 0.14, -s * 0.85);
  ctx.bezierCurveTo(s * 0.72, -s * 0.62, s * 0.82, s * 0.35, 0, s * 0.85);
  ctx.closePath();

  ctx.fillStyle = petal.tint;
  ctx.fill();
  ctx.restore();
}

export function PetalOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused, setPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setPaused(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    if (paused) {
      ctx.clearRect(0, 0, width, height);
      return;
    }

    const targetCount = width < 640 ? 12 : 20;
    const petals: Petal[] = Array.from({ length: targetCount }, () =>
      createPetal(width, height, false),
    );

    const startTime = performance.now();
    let lastTime = startTime;
    // Capped per frame so movement stays smooth after a stall; the fade uses wall-clock time instead.
    let elapsed = 0;

    const frame = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = window.requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min((now - lastTime) * 0.001, 0.05);
      lastTime = now;
      elapsed += dt;

      ctx.clearRect(0, 0, width, height);

      const wallSeconds = (now - startTime) * 0.001;
      const fade = Math.min(1, Math.max(0, 1 - (wallSeconds - FADE_START_SECONDS) / FADE_DURATION_SECONDS));
      if (fade <= 0) {
        return;
      }
      rafId = window.requestAnimationFrame(frame);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.speedY * dt;
        p.x += (p.driftX + Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp) * dt;
        p.rotation += p.rotationSpeed * dt;
        p.flipPhase += p.flipSpeed * dt;

        if (p.y > height + 30 || p.x < -40 || p.x > width + 40) {
          petals[i] = createPetal(width, height, true);
          continue;
        }

        drawSakuraPetal(ctx, p, width, fade);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
    };
  }, [paused]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 z-40 ${paused ? 'hidden' : 'block'}`}
      aria-hidden="true"
    />
  );
}
