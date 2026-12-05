import React, { useEffect, useRef, useState } from 'react';

const TRACK_PADDING = 6;
const MIN_THUMB_HEIGHT = 36;

const scrollToImmediate = (y: number) => {
  const lenis = (
    window as unknown as {
      lenis?: { scrollTo: (target: number, opts?: { immediate?: boolean }) => void };
    }
  ).lenis;
  if (lenis) {
    lenis.scrollTo(y, { immediate: true });
  } else {
    window.scrollTo({ top: y, behavior: 'auto' });
  }
};

/**
 * Custom viewport-right scrollbar thumb with a 100% transparent track,
 * real `mix-blend-mode: difference` negative white compositing, and
 * full pointer drag / track-click scrubbing for users without a mouse wheel.
 */
export const NegativeScrollbar: React.FC = () => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const metricsRef = useRef({
    maxScroll: 0,
    thumbHeight: 48,
    usableHeight: 0,
  });
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startY: number;
    startScrollY: number;
  }>({
    active: false,
    pointerId: -1,
    startY: 0,
    startScrollY: 0,
  });
  const [isScrollable, setIsScrollable] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const thumb = thumbRef.current;
    if (!thumb) return;

    let rafId = 0;

    const updateThumb = () => {
      rafId = 0;
      const docHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      const winHeight = window.innerHeight;
      const maxScroll = docHeight - winHeight;
      const isScrollLocked = document.documentElement.style.overflow === 'hidden';

      if (maxScroll <= 2 || isScrollLocked) {
        thumb.style.opacity = '0';
        metricsRef.current = { maxScroll: 0, thumbHeight: 48, usableHeight: 0 };
        setIsScrollable(false);
        return;
      }

      const usableHeight = Math.max(MIN_THUMB_HEIGHT, winHeight - TRACK_PADDING * 2);
      const thumbHeight = Math.max(
        MIN_THUMB_HEIGHT,
        Math.round((winHeight / docHeight) * usableHeight)
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const y = TRACK_PADDING + progress * (usableHeight - thumbHeight);

      metricsRef.current = { maxScroll, thumbHeight, usableHeight };
      setIsScrollable(true);

      thumb.style.opacity = '1';
      thumb.style.height = `${thumbHeight}px`;
      thumb.style.transform = `translate3d(0, ${y}px, 0)`;
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateThumb);
      }
    };

    updateThumb();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.body);

    const styleObserver = new MutationObserver(scheduleUpdate);
    styleObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style'],
    });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver.disconnect();
      styleObserver.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const { maxScroll, thumbHeight, usableHeight } = metricsRef.current;
    if (maxScroll <= 2 || e.button !== 0) return;

    e.preventDefault();
    const track = trackRef.current;
    if (track) {
      track.setPointerCapture(e.pointerId);
    }

    const scrollRangePx = Math.max(1, usableHeight - thumbHeight);
    const currentProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    const thumbTop = TRACK_PADDING + currentProgress * scrollRangePx;
    const thumbBottom = thumbTop + thumbHeight;

    let initialScrollY = window.scrollY;

    // Clicking outside the thumb jumps the viewport to that position before dragging
    if (e.clientY < thumbTop || e.clientY > thumbBottom) {
      const targetProgress = Math.min(
        1,
        Math.max(0, (e.clientY - TRACK_PADDING - thumbHeight / 2) / scrollRangePx)
      );
      initialScrollY = targetProgress * maxScroll;
      scrollToImmediate(initialScrollY);
    }

    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      startScrollY: initialScrollY,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const { maxScroll, thumbHeight, usableHeight } = metricsRef.current;
    if (maxScroll <= 2) return;

    const scrollRangePx = Math.max(1, usableHeight - thumbHeight);
    const deltaY = e.clientY - dragRef.current.startY;
    const nextScrollY = Math.min(
      maxScroll,
      Math.max(0, dragRef.current.startScrollY + (deltaY / scrollRangePx) * maxScroll)
    );
    scrollToImmediate(nextScrollY);
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    dragRef.current.active = false;
    setIsDragging(false);
    const track = trackRef.current;
    if (track && track.hasPointerCapture(e.pointerId)) {
      track.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      data-negative-scrollbar
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUpOrCancel}
      onPointerCancel={handlePointerUpOrCancel}
      className={`group fixed top-0 right-0 bottom-0 z-[955] w-4 select-none touch-none hero-negative ${
        isScrollable ? 'pointer-events-auto' : 'pointer-events-none'
      } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      <div
        ref={thumbRef}
        className={`absolute top-0 right-1.5 rounded-full bg-white pointer-events-none transition-[opacity,width] duration-200 ${
          isDragging ? 'w-[6px]' : 'w-[4px] group-hover:w-[6px]'
        }`}
        style={{ opacity: 0, height: '48px', willChange: 'transform, height, opacity, width' }}
      />
    </div>
  );
};
