import { useEffect, useRef } from 'react';
import { AmbientEffect, SmartboardTheme } from '../themes';

interface AmbientBackdropProps {
  theme: SmartboardTheme;
  enabled: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  rotation: number;
  vRot: number;
  useSecondary: boolean;
}

function createParticle(width: number, height: number, effect: AmbientEffect, randomY = true): Particle {
  const isRising = effect === 'embers' || effect === 'hearts' || effect === 'fireflies';
  const baseSize =
    effect === 'leaves' || effect === 'petals' || effect === 'clovers'
      ? 5 + Math.random() * 6
      : effect === 'hearts'
      ? 4 + Math.random() * 5
      : effect === 'snow'
      ? 1.5 + Math.random() * 3
      : 1.2 + Math.random() * 2.2;

  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : isRising ? height + 20 : -20,
    vx:
      effect === 'fireflies'
        ? (Math.random() - 0.5) * 0.35
        : (Math.random() - 0.5) * 0.45,
    vy:
      effect === 'chalk-dust'
        ? (Math.random() - 0.5) * 0.12
        : effect === 'fireflies'
        ? (Math.random() - 0.5) * 0.35
        : isRising
        ? -(0.25 + Math.random() * 0.55)
        : 0.25 + Math.random() * 0.65,
    size: baseSize,
    alpha: 0.25 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
    rotation: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.015,
    useSecondary: Math.random() > 0.68,
  };
}

function drawHeart(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  const s = size * 0.6;
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.1, 0, -s * 0.45);
  ctx.bezierCurveTo(s * 0.5, -s * 1.1, s, -s * 0.4, 0, s * 0.35);
  ctx.fill();
}

function drawLeaf(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.85, -size * 0.2, 0, size);
  ctx.quadraticCurveTo(-size * 0.85, -size * 0.2, 0, -size);
  ctx.fill();
}

function drawClover(ctx: CanvasRenderingContext2D, size: number) {
  const r = size * 0.38;
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * r * 0.85, Math.sin(angle) * r * 0.85, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStar(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const outer = size * 1.4;
    const inner = size * 0.3;
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.lineTo(Math.cos(angle + Math.PI / 4) * inner, Math.sin(angle + Math.PI / 4) * inner);
  }
  ctx.closePath();
  ctx.fill();
}

export function AmbientBackdrop({ theme, enabled }: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!enabled || prefersReducedMotion || theme.ambientEffect === 'none') {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const effect = theme.ambientEffect;
    const count =
      effect === 'snow'
        ? 54
        : effect === 'starlight'
        ? 44
        : effect === 'chalk-dust'
        ? 30
        : effect === 'fireflies'
        ? 28
        : 26;

    const particles: Particle[] = Array.from({ length: count }, () =>
      createParticle(width, height, effect, true)
    );

    let tick = 0;
    const render = () => {
      if (document.hidden) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      tick += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += 0.02;
        p.rotation += p.vRot;

        const sway =
          effect === 'leaves' || effect === 'petals' || effect === 'snow'
            ? Math.sin(p.phase) * 0.35
            : effect === 'fireflies'
            ? Math.sin(p.phase * 1.4) * 0.25
            : 0;

        p.x += p.vx + sway;
        p.y += p.vy;

        // Wrap around edges gracefully
        if (p.y > height + 24) {
          particles[i] = createParticle(width, height, effect, false);
          particles[i].y = -20;
        } else if (p.y < -24) {
          particles[i] = createParticle(width, height, effect, false);
          particles[i].y = height + 20;
        }
        if (p.x > width + 24) p.x = -20;
        if (p.x < -24) p.x = width + 20;

        const pulseAlpha =
          effect === 'starlight' || effect === 'fireflies'
            ? p.alpha * (0.45 + 0.55 * Math.sin(p.phase * 1.8))
            : p.alpha;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0.08, Math.min(0.85, pulseAlpha));
        ctx.fillStyle = p.useSecondary
          ? theme.colors.particleSecondary
          : theme.colors.particleColor;

        if (effect === 'hearts') {
          drawHeart(ctx, p.size);
        } else if (effect === 'leaves' || effect === 'petals') {
          drawLeaf(ctx, p.size);
        } else if (effect === 'clovers') {
          drawClover(ctx, p.size);
        } else if (effect === 'starlight') {
          drawStar(ctx, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [theme, enabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
