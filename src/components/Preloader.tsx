import React, { useRef } from 'react';
import { EASE, gsap, setupGsap, useGSAP } from '../lib/gsap';
import { useIntro } from '../context/IntroContext';
import { ambientAudio } from '../lib/ambientAudio';

/**
 * Six supporting Arcade Architects visuals flanking the live Hero video center stage.
 */
const ARCADE_PRELOADER_IMAGES = [
  '/assets/Exterior/USA/2.jpg',
  '/assets/Exhibition/Ford/2.jpg',
  '/assets/Interior/Cafe/1.jpg',
  '/assets/Interior/Appart/New folder/1.jpg',
  '/assets/Exterior/Hazi Bari Project/1.jpg',
  '/assets/Exterior/Laksam Project/1.jpg',
];

export interface PreloaderProps {
  images?: string[];
  ratio?: number;
  fanRatio?: number;
  fanGap?: number;
  centerHeight?: number;
  label?: string;
  className?: string;
}

const clip = (v: number, h: number) => `inset(${v}% ${h}% ${v}% ${h}%)`;
const HIDDEN = clip(50, 50);

/* Responsive stack geometry: center frame is full-viewport clipped to a centered window;
   supporting frames share the same base size and fan out geometrically above & below. */
function getLayout(
  rings: number,
  ratio: number,
  fanRatio: number,
  fanGap: number,
  centerHeight: number,
) {
  const vw = Math.max(1, window.innerWidth);
  const vh = Math.max(1, window.innerHeight);
  const scales = Array.from({ length: rings }, (_, i) => fanRatio ** (i + 1));

  const halfColumn = 0.5 + scales.reduce((a, s) => a + s * (1 + fanGap), 0);
  let height = Math.min(vh * centerHeight, (vw * 0.62) / ratio);
  height = Math.min(height, (vh * 0.48) / halfColumn);
  const width = height * ratio;

  const offsets: number[] = [];
  let edge = height / 2;
  scales.forEach((s) => {
    const gap = fanGap * s * height;
    offsets.push(edge + gap + (s * height) / 2);
    edge += gap + s * height;
  });

  return {
    width,
    height,
    scales,
    offsets,
    h: ((1 - width / vw) / 2) * 100,
    v: ((1 - height / vh) / 2) * 100,
  };
}

/** Waits for an image to fully download & decode, capped at `ms` so broken assets never hang forever. */
const waitForImage = (img: HTMLImageElement, ms: number) =>
  new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', finish);
      resolve();
    };
    const onLoad = () => {
      img.decode().catch(() => undefined).finally(finish);
    };
    const timer = setTimeout(finish, ms);

    if (img.complete) {
      if (img.naturalWidth > 0) {
        onLoad();
      } else {
        finish();
      }
      return;
    }

    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', finish, { once: true });
  });

const waitForUrl = (src: string, ms: number) => {
  const probe = new Image();
  probe.src = src;
  return waitForImage(probe, ms);
};

export const Preloader: React.FC<PreloaderProps> = ({
  images = ARCADE_PRELOADER_IMAGES,
  ratio = 3 / 2,
  fanRatio = 0.68,
  fanGap = 0.12,
  centerHeight = 0.24,
  label = 'ARCADE ARCHITECTS',
  className = '',
}) => {
  const root = useRef<HTMLDivElement>(null);
  const { status, shouldRunIntro, claim, conduct, getHeroStage, waitForHeroVideoFrame, startHeroVideo } = useIntro();

  useGSAP(
    () => {
      const el = root.current;
      if (!el || !shouldRunIntro) return;
      setupGsap();
      claim();

      const html = document.documentElement;
      const prevOverflow = html.style.overflow;
      html.style.overflow = 'hidden';
      window.scrollTo(0, 0);

      const lenis = (window as unknown as {
        lenis?: { stop: () => void; scrollTo: (y: number, opts?: { immediate?: boolean; force?: boolean }) => void };
      }).lenis;
      lenis?.scrollTo(0, { immediate: true, force: true });
      lenis?.stop();

      let cancelled = false;
      let ctx: gsap.Context | undefined;
      const preTweens: gsap.core.Tween[] = [];

      const others = gsap.utils.toArray<HTMLElement>('[data-frame]', el);
      const otherImgs = others.map((f) => f.querySelector('img') as HTMLImageElement);
      const counterEl = el.querySelector<HTMLElement>('[data-counter]')!;
      const counterWrap = el.querySelector<HTMLElement>('[data-counter-wrap]')!;
      const spinnerWrap = el.querySelector<HTMLElement>('[data-loading-spinner]');
      const progressBarEl = el.querySelector<HTMLElement>('[data-loading-bar]');

      const run = async () => {
        // Yield until sibling Hero's useLayoutEffect commits heroStageRef
        await Promise.resolve();
        if (cancelled) return;

        // Track real asset loading progress from 0 -> 100 BEFORE starting the reveal/hero animation
        const progressState = { value: 0 };
        const tweenCounterTo = (target: number, duration = 0.35) =>
          new Promise<void>((resolve) => {
            if (cancelled) {
              resolve();
              return;
            }
            const tw = gsap.to(progressState, {
              value: target,
              duration,
              ease: 'power2.out',
              overwrite: true,
              onUpdate: () => {
                counterEl.textContent = String(Math.round(progressState.value));
                if (progressBarEl) {
                  progressBarEl.style.transform = `scaleX(${Math.max(0.04, progressState.value / 100)})`;
                }
              },
              onComplete: resolve,
            });
            preTweens.push(tw);
          });

        // Fire-and-forget audio preload so iOS Safari never stalls waiting on <audio> canplay
        ambientAudio.preload();

        const waitWithCap = (p: Promise<unknown>, ms: number) =>
          Promise.race([p.catch(() => undefined), new Promise<void>((r) => setTimeout(r, ms))]);

        const assetTasks: Promise<unknown>[] = [
          waitWithCap(document.fonts.ready, 2500),
          waitForUrl('/assets/hero-poster.jpg', 12000),
          waitForHeroVideoFrame(2200),
          ...otherImgs.map((img) => waitForImage(img, 12000)),
        ];

        const total = assetTasks.length;
        let completed = 0;

        await Promise.all(
          assetTasks.map((task) =>
            task.finally(() => {
              completed += 1;
              if (!cancelled && completed < total) {
                const pct = Math.min(95, Math.round((completed / total) * 95));
                void tweenCounterTo(pct, 0.3);
              }
            }),
          ),
        );
        if (cancelled) return;

        // Only hit 100 once all images, fonts, and hero video buffer are ready
        await tweenCounterTo(100, 0.35);
        if (cancelled) return;

        // Start ambient music directly when loader hits 100
        ambientAudio.startIfUnmuted();

        // Brief beat at 100, then dismiss the center spinner + counter before the hero reveal choreography
        if (spinnerWrap) {
          const spinTw = gsap.to(spinnerWrap, {
            autoAlpha: 0,
            scale: 0.92,
            duration: 0.35,
            delay: 0.12,
            ease: 'power2.out',
          });
          preTweens.push(spinTw);
        }
        await new Promise<void>((resolve) => {
          const tw = gsap.to(counterWrap, {
            yPercent: -120,
            autoAlpha: 0,
            duration: 0.45,
            delay: 0.12,
            ease: 'power3.in',
            onComplete: resolve,
          });
          preTweens.push(tw);
        });
        if (cancelled) return;

        const heroStage = getHeroStage();
        const last = heroStage?.mediaWrap ?? null;
        const lastVideo = heroStage?.video ?? null;
        const overlay = heroStage?.scrim ?? null;
        const lastLogo = heroStage?.introLogo ?? null;

        ctx = gsap.context(() => {
          const rings = Math.ceil(others.length / 2);
          const { width: W, height: HT, scales, offsets, h: H, v: V } = getLayout(
            rings,
            ratio,
            fanRatio,
            fanGap,
            centerHeight,
          );

          // Initial state: supporting cards + Hero video wrapper collapsed behind center clip-path
          if (last) gsap.set(last, { clipPath: HIDDEN });
          if (overlay) gsap.set(overlay, { autoAlpha: 0 });
          if (lastLogo) {
            lastLogo.style.setProperty('--intro-logo-size', `${Math.round(HT * 0.78)}px`);
            gsap.set(lastLogo, { autoAlpha: 1, scale: 1 });
          }
          gsap.set(others, {
            width: W,
            height: HT,
            xPercent: -50,
            yPercent: -50,
            y: 0,
            scale: 1,
            clipPath: HIDDEN,
          });
          const REVEAL_ZOOM = 1.16;

          conduct((tl) => {
            /* 1. Sequential 7-frame clip-path reveal (6 supporting images -> Hero center window) */
            const REVEAL = 0.55;
            const REVEAL_STEP = 0.13;
            others.forEach((frame, i) => {
              const p = { v: 50, h: 50 };
              tl.to(
                p,
                {
                  v: 0,
                  h: 0,
                  duration: REVEAL,
                  ease: EASE.open,
                  onUpdate: () => {
                    frame.style.clipPath = clip(p.v, p.h);
                  },
                },
                i * REVEAL_STEP,
              );
              tl.fromTo(
                otherImgs[i],
                { scale: 1.12 },
                { scale: 1, duration: REVEAL + 0.3, ease: EASE.open },
                i * REVEAL_STEP,
              );
            });

            if (last) {
              const centerStart = others.length * REVEAL_STEP;
              const p = { v: 50, h: 50 };
              tl.to(
                p,
                {
                  v: V,
                  h: H,
                  duration: REVEAL,
                  ease: EASE.open,
                  onUpdate: () => {
                    last.style.clipPath = clip(p.v, p.h);
                  },
                },
                centerStart,
              );
              if (lastVideo) {
                tl.fromTo(
                  lastVideo,
                  { scale: REVEAL_ZOOM + 0.12 },
                  { scale: REVEAL_ZOOM, duration: REVEAL + 0.3, ease: EASE.open },
                  centerStart,
                );
              }
            }
            const revealEnd = others.length * REVEAL_STEP + REVEAL;

            /* 2. Geometric vertical fan-out above and below center frame */
            const FAN = 1.15;
            const fanStart = revealEnd - 0.1;
            const spread = [...others].reverse();
            spread.forEach((frame, k) => {
              const ring = Math.floor(k / 2);
              const dir = k % 2 === 0 ? -1 : 1;
              tl.to(
                frame,
                { y: dir * offsets[ring], scale: scales[ring], duration: FAN, ease: EASE.fan },
                fanStart + k * 0.04,
              );
            });
            const loadEnd = fanStart + (spread.length - 1) * 0.04 + FAN;
            tl.addLabel('loaded', loadEnd);

            /* 3. Expand single Hero <video> fullscreen as wings collapse */
            const OPEN = 1.6;
            const inset = { v: V, h: H };
            tl.call(() => startHeroVideo(), [], 'loaded+=0.05');
            if (last) {
              tl.to(
                inset,
                {
                  v: 0,
                  h: 0,
                  duration: OPEN,
                  ease: EASE.unveil,
                  onUpdate: () => {
                    last.style.clipPath = clip(inset.v, inset.h);
                  },
                },
                'loaded+=0.1',
              );
            }
            if (lastVideo) {
              tl.to(lastVideo, { scale: 1, duration: OPEN + 0.5, ease: EASE.unveil }, 'loaded+=0.1');
            }
            tl.to(
              spread,
              {
                y: 0,
                scale: (k: number) => scales[Math.floor(k / 2)] * 0.7,
                duration: OPEN * 0.85,
                ease: EASE.unveil,
                stagger: { each: 0.035, from: 'end' },
              },
              'loaded+=0.1',
            );
            // Match Hero.tsx's bg-black/25 overlay scrim during expansion
            if (overlay) {
              tl.to(overlay, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, 'loaded+=0.5');
            }

            /* 5. Once whole video is revealed fullscreen, fade out the negative Arcade logo, then reveal Hero + Navbar texts */
            const videoRevealedAt = `loaded+=${0.1 + OPEN}`;
            if (lastLogo) {
              tl.to(
                lastLogo,
                { autoAlpha: 0, scale: 0.96, duration: 0.55, ease: 'power2.out' },
                videoRevealedAt,
              );
            }
            tl.addLabel('reveal', `loaded+=${0.1 + OPEN + 0.25}`);
          });
        }, el);
      };

      run();

      return () => {
        cancelled = true;
        html.style.overflow = prevOverflow;
        preTweens.forEach((tw) => tw.kill());
        ctx?.revert();
      };
    },
    { scope: root, dependencies: [shouldRunIntro, claim, conduct, getHeroStage, waitForHeroVideoFrame, startHeroVideo, ratio, fanRatio, fanGap, centerHeight] },
  );

  if (!shouldRunIntro || status === 'done') return null;

  return (
    <div
      ref={root}
      data-preloader
      className={`fixed inset-0 z-[940] overflow-hidden bg-[#F7F7F7] text-[#2E2E2E] select-none ${className}`}
      aria-hidden="true"
    >
      {images.map((src, i) => (
        <div
          key={`${src}-${i}`}
          data-frame
          className="absolute top-1/2 left-1/2 overflow-hidden bg-[#121212]"
          style={{ clipPath: HIDDEN, zIndex: i + 1 }}
        >
          <img
            src={src}
            alt=""
            draggable={false}
            decoding="async"
            loading="eager"
            className="h-full w-full object-cover"
          />
        </div>
      ))}

      {/* Centered Arcade "A" Arch Mark + Dual Orbital Rings + Progress Bar */}
      <div
        data-loading-spinner
        className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-4.5"
      >
        <div className="relative w-[68px] h-[68px] flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-[1.5px] border-[#2E2E2E]/10 border-t-[#2E2E2E] animate-[spin_1.1s_linear_infinite]" />
          <div className="absolute inset-1.5 rounded-full border border-[#2E2E2E]/10 border-b-[#2E2E2E]/55 animate-[spin_1.6s_linear_infinite_reverse]" />
          <svg
            viewBox="0 0 100 112"
            fill="currentColor"
            className="w-5 h-[22px] text-[#2E2E2E] animate-pulse"
            aria-hidden="true"
          >
            <path d="M0 112V50a50 50 0 0 1 100 0v62H75V50a25 25 0 0 0-50 0v62H0Z" />
          </svg>
        </div>

        <div className="flex flex-col items-center gap-2">
          <span className="text-[10px] font-semibold tracking-[0.24em] text-[#2E2E2E] uppercase">
            Loading Studio Assets
          </span>
          <div className="w-32 h-[1.5px] bg-[#2E2E2E]/12 overflow-hidden rounded-full">
            <div
              data-loading-bar
              style={{ transform: 'scaleX(0.04)' }}
              className="w-full h-full bg-[#2E2E2E] origin-left transition-transform duration-150 ease-out"
            />
          </div>
        </div>
      </div>

      {/* Bottom-left counter + subtle studio label */}
      <div className="absolute bottom-6 left-6 overflow-hidden md:bottom-10 md:left-10 z-20">
        <div data-counter-wrap className="flex items-end gap-3">
          <span
            data-counter
            className="text-[clamp(2.25rem,4.5vw,4rem)] leading-[0.85] font-medium tracking-tighter tabular-nums text-[#2E2E2E]"
          >
            0
          </span>
          <span className="mb-1 text-[10px] font-medium tracking-[0.22em] text-[#595959] uppercase md:text-[11px]">
            {label}
          </span>
        </div>
      </div>
    </div>
  );
};
