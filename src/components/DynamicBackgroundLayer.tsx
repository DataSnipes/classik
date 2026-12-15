import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatedPreset, ScenicBackground, SlideshowSlide } from '../backgrounds';

interface DynamicBackgroundLayerProps {
  background: ScenicBackground | null;
}

const KEN_BURNS_KEYFRAMES = ['kenBurnsA', 'kenBurnsB', 'kenBurnsC'] as const;

/**
 * Full-bleed crossfading scenic photography, GIF, animated Ken Burns slideshow,
 * looping video, and procedural animated canvas layer with measured dark scrim (>= 4.5:1 contrast).
 */
export function DynamicBackgroundLayer({
  background,
}: DynamicBackgroundLayerProps) {
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [slideIndex, setSlideIndex] = useState(0);

  const slides: SlideshowSlide[] = useMemo(() => {
    if (!background) return [];
    if (background.slideshowSlides && background.slideshowSlides.length > 0) {
      return background.slideshowSlides;
    }
    if (background.slideshowUrls && background.slideshowUrls.length > 0) {
      return background.slideshowUrls.map((url) => ({
        url,
        title: background.name,
        location: '',
        region: '',
      }));
    }
    return background.imageUrl
      ? [
          {
            url: background.imageUrl,
            title: background.name,
            location: '',
            region: '',
          },
        ]
      : [];
  }, [background]);

  // Reset to slide 0 when background selection changes
  useEffect(() => {
    setSlideIndex(0);
  }, [background?.id]);

  // Cycle automatically when this background has multiple slides
  useEffect(() => {
    if (slides.length <= 1) return;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const intervalMs = prefersReducedMotion
      ? 30000
      : background?.animatedSlideshow
      ? 10000
      : 12000;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [slides, background?.animatedSlideshow]);

  if (!background) return null;

  const activeIdx = slideIndex % Math.max(1, slides.length);
  const activeSlide = slides[activeIdx];
  const activeUrl = activeSlide?.url ?? background.imageUrl;
  const hasSlideCaption = Boolean(
    background.slideshowSlides &&
      background.slideshowSlides.length > 0 &&
      activeSlide?.location
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: background.fallbackGradient }}
    >
      {background.mediaType === 'animated' && background.animatedPreset ? (
        <AnimatedCanvasBackground preset={background.animatedPreset} />
      ) : background.mediaType === 'video' ? (
        !failedUrls[background.imageUrl] && (
          <video
            key={background.imageUrl}
            src={background.imageUrl}
            autoPlay
            loop
            muted
            playsInline
            onError={() =>
              setFailedUrls((prev) => ({
                ...prev,
                [background.imageUrl]: true,
              }))
            }
            className="absolute inset-0 h-full w-full object-cover"
          />
        )
      ) : (
        slides.map((slide, idx) => {
          if (failedUrls[slide.url]) return null;
          const isActive =
            slide.url === activeUrl || (slides.length === 1 && idx === 0);
          const keyframeName =
            KEN_BURNS_KEYFRAMES[idx % KEN_BURNS_KEYFRAMES.length];

          return (
            <img
              key={slide.url}
              src={slide.url}
              alt={slide.title || background.name}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedUrls((prev) => ({ ...prev, [slide.url]: true }))
              }
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1600ms] ease-in-out ${
                background.animatedSlideshow ? '' : 'scale-[1.02]'
              }`}
              style={{
                opacity: isActive ? 1 : 0,
                objectPosition: background.objectPosition ?? '50% 25%',
                animation: background.animatedSlideshow
                  ? `${keyframeName} 14s ease-in-out infinite alternate`
                  : undefined,
                willChange: background.animatedSlideshow
                  ? 'transform, opacity'
                  : 'opacity',
              }}
            />
          );
        })
      )}

      {/* Measured contrast scrim for cross-room smartboard readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            background.mediaType === 'animated'
              ? 'radial-gradient(ellipse at 50% 48%, rgba(8, 12, 22, 0.34) 0%, rgba(8, 12, 22, 0.5) 72%, rgba(5, 8, 15, 0.7) 100%)'
              : 'radial-gradient(ellipse at 50% 48%, rgba(8, 12, 22, 0.48) 0%, rgba(8, 12, 22, 0.64) 70%, rgba(5, 8, 15, 0.82) 100%)',
        }}
      />

      {/* Quiet editorial caption for curated landmark slideshows */}
      {hasSlideCaption && activeSlide && (
        <div className="pointer-events-none absolute bottom-6 left-7 z-10 max-w-sm text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)] transition-opacity duration-700">
          <div className="text-sm font-semibold tracking-tight text-white">
            {activeSlide.title}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-200/85 tabular-nums">
            <span>{activeSlide.location}</span>
            <span aria-hidden="true">·</span>
            <span>{activeSlide.region}</span>
            <span aria-hidden="true">·</span>
            <span>
              {activeIdx + 1}/{slides.length}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function AnimatedCanvasBackground({ preset }: { preset: AnimatedPreset }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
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

    // Pre-seeded elements per preset
    const stars = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.2,
    }));

    const orbs = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 22 + Math.random() * 75,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: -(0.00012 + Math.random() * 0.00028),
      alpha: 0.08 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.35,
    }));

    const raindrops = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 14 + Math.random() * 26,
      speed: 0.007 + Math.random() * 0.008,
      alpha: 0.12 + Math.random() * 0.25,
    }));

    const embers = Array.from({ length: 58 }, () => ({
      x: 0.15 + Math.random() * 0.7,
      y: Math.random(),
      r: 1.3 + Math.random() * 2.8,
      vy: 0.0007 + Math.random() * 0.0014,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.35 + Math.random() * 0.6,
    }));

    let time = 0;

    const drawFrame = () => {
      if (document.hidden && !prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      if (preset === 'aurora') {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#040814');
        sky.addColorStop(0.55, '#091829');
        sky.addColorStop(1, '#0F172A');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // Stars
        for (const s of stars) {
          if (s.y > 0.75) continue;
          const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
          ctx.fillStyle = `rgba(226, 232, 240, ${a})`;
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Flowing aurora curtains
        const ribbons = [
          { yBase: 0.32, amp: 55, speed: 0.35, colorA: 'rgba(16, 185, 129, 0.34)', colorB: 'rgba(45, 212, 191, 0.02)' },
          { yBase: 0.4, amp: 70, speed: 0.26, colorA: 'rgba(139, 92, 246, 0.28)', colorB: 'rgba(56, 189, 248, 0.02)' },
          { yBase: 0.27, amp: 45, speed: 0.42, colorA: 'rgba(52, 211, 153, 0.28)', colorB: 'rgba(16, 185, 129, 0.02)' },
        ];
        for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
          const rb = ribbons[rIdx];
          const grad = ctx.createLinearGradient(0, height * (rb.yBase - 0.22), 0, height * (rb.yBase + 0.24));
          grad.addColorStop(0, rb.colorB);
          grad.addColorStop(0.45, rb.colorA);
          grad.addColorStop(1, rb.colorB);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 28) {
            const nx = x / width;
            const y =
              height * rb.yBase +
              Math.sin(nx * 5 + time * rb.speed + rIdx * 1.4) * rb.amp +
              Math.cos(nx * 9 - time * rb.speed * 0.7) * (rb.amp * 0.4);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height * (rb.yBase + 0.26));
          ctx.lineTo(0, height * (rb.yBase + 0.26));
          ctx.closePath();
          ctx.fill();
        }

        // Distant alpine ridge silhouette
        ctx.fillStyle = '#050A14';
        ctx.beginPath();
        ctx.moveTo(0, height);
        const ridgePoints = [0.85, 0.78, 0.83, 0.73, 0.8, 0.75, 0.84, 0.77, 0.86];
        ridgePoints.forEach((ry, i) => {
          const rx = (i / (ridgePoints.length - 1)) * width;
          ctx.lineTo(rx, height * ry);
        });
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      } else if (preset === 'ocean') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#061224');
        bg.addColorStop(0.48, '#0D2946');
        bg.addColorStop(1, '#081D33');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Moon glow
        const moonX = width * 0.74;
        const moonY = height * 0.22;
        const glow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 210);
        glow.addColorStop(0, 'rgba(186, 230, 253, 0.28)');
        glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.08)');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);

        const waves = [
          { y: 0.5, amp: 14, freq: 3.1, speed: 0.45, color: 'rgba(14, 65, 102, 0.55)' },
          { y: 0.6, amp: 18, freq: 2.5, speed: -0.38, color: 'rgba(18, 86, 130, 0.6)' },
          { y: 0.71, amp: 22, freq: 2.2, speed: 0.52, color: 'rgba(12, 60, 96, 0.72)' },
          { y: 0.83, amp: 26, freq: 1.8, speed: -0.44, color: 'rgba(8, 39, 68, 0.88)' },
        ];
        waves.forEach((w, idx) => {
          ctx.fillStyle = w.color;
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 24) {
            const nx = x / width;
            const y =
              height * w.y +
              Math.sin(nx * Math.PI * w.freq + time * w.speed + idx) * w.amp +
              Math.cos(nx * Math.PI * 1.5 - time * w.speed * 0.6) * (w.amp * 0.35);
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fill();
        });
      } else if (preset === 'fireplace') {
        const hearth = ctx.createLinearGradient(0, 0, 0, height);
        hearth.addColorStop(0, '#130906');
        hearth.addColorStop(0.6, '#28120A');
        hearth.addColorStop(1, '#3D190B');
        ctx.fillStyle = hearth;
        ctx.fillRect(0, 0, width, height);

        const flicker = 0.88 + 0.12 * Math.sin(time * 4.5) * Math.cos(time * 2.7);
        const rad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.95,
          20,
          width * 0.5,
          height * 0.95,
          Math.max(width, height) * 0.62 * flicker
        );
        rad.addColorStop(0, 'rgba(251, 146, 60, 0.52)');
        rad.addColorStop(0.4, 'rgba(234, 88, 12, 0.24)');
        rad.addColorStop(1, 'rgba(234, 88, 12, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, width, height);

        for (const e of embers) {
          e.y -= e.vy;
          if (e.y < -0.05) {
            e.y = 1.04;
            e.x = 0.15 + Math.random() * 0.7;
          }
          const ex = e.x * width + Math.sin(time * 1.8 + e.phase) * 18;
          const ey = e.y * height;
          const fade = Math.min(1, e.y * 1.4) * e.alpha;
          ctx.fillStyle = `rgba(253, 186, 116, ${fade})`;
          ctx.beginPath();
          ctx.arc(ex, ey, e.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (preset === 'rain') {
        const bg = ctx.createLinearGradient(0, 0, 0, height);
        bg.addColorStop(0, '#09101D');
        bg.addColorStop(1, '#182436');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Soft drifting city bokeh
        for (let i = 0; i < 14; i++) {
          const o = orbs[i];
          o.x = (o.x + o.vx * 0.6 + 1) % 1;
          const ox = o.x * width;
          const oy = (0.35 + (i % 5) * 0.12) * height;
          const grad = ctx.createRadialGradient(ox, oy, 2, ox, oy, o.r * 1.1);
          grad.addColorStop(0, o.warm ? `rgba(251, 191, 36, ${o.alpha})` : `rgba(56, 189, 248, ${o.alpha})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(ox, oy, o.r * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Diagonal rain streaks
        ctx.lineCap = 'round';
        for (const drop of raindrops) {
          drop.y += drop.speed;
          drop.x -= drop.speed * 0.18;
          if (drop.y > 1.05) {
            drop.y = -0.05;
            drop.x = Math.random() * 1.15;
          }
          const x1 = drop.x * width;
          const y1 = drop.y * height;
          ctx.strokeStyle = `rgba(186, 230, 253, ${drop.alpha})`;
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 - drop.len * 0.18, y1 + drop.len);
          ctx.stroke();
        }
      } else if (preset === 'nebula') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#050410');
        bg.addColorStop(0.5, '#120D29');
        bg.addColorStop(1, '#09091E');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const clouds = [
          { cx: 0.3 + Math.sin(time * 0.18) * 0.06, cy: 0.4 + Math.cos(time * 0.15) * 0.05, r: 0.45, color: 'rgba(99, 102, 241, 0.22)' },
          { cx: 0.68 + Math.cos(time * 0.14) * 0.05, cy: 0.56 + Math.sin(time * 0.17) * 0.05, r: 0.42, color: 'rgba(236, 72, 153, 0.16)' },
          { cx: 0.5 + Math.sin(time * 0.12) * 0.05, cy: 0.32, r: 0.38, color: 'rgba(56, 189, 248, 0.16)' },
        ];
        const maxDim = Math.max(width, height);
        for (const c of clouds) {
          const g = ctx.createRadialGradient(c.cx * width, c.cy * height, 10, c.cx * width, c.cy * height, c.r * maxDim);
          g.addColorStop(0, c.color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, width, height);
        }

        for (const s of stars) {
          const driftX = (s.x + time * 0.004 * s.speed) % 1;
          const a = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(time * s.speed * 1.4 + s.phase));
          ctx.fillStyle = `rgba(241, 245, 249, ${a})`;
          ctx.beginPath();
          ctx.arc(driftX * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (preset === 'bokeh') {
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, '#161009');
        bg.addColorStop(0.55, '#2A1D11');
        bg.addColorStop(1, '#1A130C');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Soft sunbeam wash
        const beam = ctx.createLinearGradient(0, 0, width * 0.75, height * 0.85);
        beam.addColorStop(0, 'rgba(251, 191, 36, 0.16)');
        beam.addColorStop(0.6, 'rgba(245, 158, 11, 0.06)');
        beam.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = beam;
        ctx.fillRect(0, 0, width, height);

        for (const o of orbs) {
          o.x = (o.x + o.vx + 1) % 1;
          o.y += o.vy;
          if (o.y < -0.15) o.y = 1.15;
          const ox = o.x * width + Math.sin(time * 0.7 + o.phase) * 14;
          const oy = o.y * height;
          const grad = ctx.createRadialGradient(ox, oy, 2, ox, oy, o.r);
          grad.addColorStop(0, `rgba(253, 224, 71, ${o.alpha * 1.15})`);
          grad.addColorStop(0.7, `rgba(251, 191, 36, ${o.alpha * 0.45})`);
          grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(ox, oy, o.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [preset]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
