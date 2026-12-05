import React, { useEffect, useRef, useState } from 'react';

const DEADZONE = 10;
const MAX_DISTANCE = 280;
const MAX_SPEED_PX_PER_SEC = 4200;

export const SmoothAutoscroll: React.FC = () => {
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  const activeRef = useRef(false);
  const originYRef = useRef(0);
  const currentYRef = useRef(0);
  const virtualYRef = useRef(0);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    const stop = () => {
      if (!activeRef.current) return;
      activeRef.current = false;
      setAnchor(null);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };

    const tick = (now: number) => {
      if (!activeRef.current) return;
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;

      const rawDy = currentYRef.current - originYRef.current;
      const absDy = Math.abs(rawDy);

      if (absDy > DEADZONE) {
        const sign = rawDy > 0 ? 1 : -1;
        const normalized = Math.min(1, (absDy - DEADZONE) / (MAX_DISTANCE - DEADZONE));
        // Smooth damped ramp capped at MAX_SPEED_PX_PER_SEC
        const speed = sign * Math.pow(normalized, 1.35) * MAX_SPEED_PX_PER_SEC;
        const deltaY = speed * dt;

        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        virtualYRef.current = Math.max(0, Math.min(maxScroll, virtualYRef.current + deltaY));

        const lenis = (window as unknown as {
          lenis?: { scrollTo: (y: number, opts?: { immediate?: boolean }) => void };
        }).lenis;

        if (lenis) {
          lenis.scrollTo(virtualYRef.current, { immediate: true });
        } else {
          window.scrollTo(0, virtualYRef.current);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (activeRef.current) {
        stop();
        return;
      }

      if (e.button !== 1) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const lenis = (window as unknown as { lenis?: { isStopped?: boolean } }).lenis;
      if (
        document.documentElement.style.overflow === 'hidden' ||
        lenis?.isStopped ||
        document.querySelector('[data-preloader]') ||
        document.querySelector('[data-navbar-menu]')
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      // Preserve middle-click-to-open-tab on links & interactive controls
      if (target?.closest('a, button, input, textarea, select, [role="button"]')) {
        return;
      }

      e.preventDefault();
      activeRef.current = true;
      originYRef.current = e.clientY;
      currentYRef.current = e.clientY;
      virtualYRef.current = window.scrollY;
      lastTimeRef.current = performance.now();
      setAnchor({ x: e.clientX, y: e.clientY });
      rafRef.current = requestAnimationFrame(tick);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!activeRef.current) return;
      currentYRef.current = e.clientY;
    };

    const onWheel = () => stop();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stop();
    };

    window.addEventListener('mousedown', onMouseDown, { capture: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', stop);

    return () => {
      stop();
      window.removeEventListener('mousedown', onMouseDown, { capture: true });
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', stop);
    };
  }, []);

  if (!anchor) return null;

  return (
    <div
      aria-hidden="true"
      style={{ left: anchor.x, top: anchor.y }}
      className="fixed -translate-x-1/2 -translate-y-1/2 z-[9997] pointer-events-none w-7 h-7 rounded-full bg-[#161616]/80 backdrop-blur-md border border-white/60 shadow-lg flex items-center justify-center"
    >
      <div className="w-1.5 h-1.5 rounded-full bg-white" />
    </div>
  );
};
