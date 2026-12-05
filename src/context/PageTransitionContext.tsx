import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

type CurtainPhase = 'idle' | 'covering' | 'revealing';

interface PageTransitionContextType {
  navigateWithCurtain: (to: string) => void;
  curtainPhase: CurtainPhase;
}

const PageTransitionContext = createContext<PageTransitionContextType>({
  navigateWithCurtain: () => {},
  curtainPhase: 'idle',
});

export const useCinematicNavigation = () => useContext(PageTransitionContext);

export const PageTransitionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>('idle');
  const [targetPath, setTargetPath] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Detect prefers-reduced-motion
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const curtainPhaseRef = useRef<CurtainPhase>('idle');
  curtainPhaseRef.current = curtainPhase;
  const targetPathRef = useRef<string | null>(null);
  targetPathRef.current = targetPath;

  const navigateWithCurtain = useCallback(
    (to: string) => {
      if (curtainPhaseRef.current !== 'idle') return;

      // Same-page anchor navigation on `/` (e.g. clicking Footer `/#services` while on `/`)
      if (to.startsWith('/#') && location.pathname === '/') {
        const hashId = to.slice(2);
        try {
          sessionStorage.removeItem('arcade_scroll_target');
        } catch {
          // ignore
        }
        const el = document.getElementById(hashId);
        const lenis = (window as any).lenis;
        if (el) {
          if (lenis) {
            lenis.start();
            lenis.scrollTo(el, { offset: 0, duration: 1.1 });
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }
        return;
      }

      // If already at exact target path, simply scroll to top
      if (location.pathname === to) {
        const lenis = (window as any).lenis;
        if (lenis) lenis.scrollTo(0, { force: true });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // If user prefers reduced motion, bypass curtain wipe
      if (prefersReducedMotion) {
        const lenis = (window as any).lenis;
        if (lenis) lenis.stop();
        navigate(to);
        requestAnimationFrame(() => {
          window.scrollTo(0, 0);
          if (lenis) {
            lenis.scrollTo(0, { immediate: true });
            if (!document.querySelector('[data-preloader]')) {
              lenis.start();
            }
          }
        });
        return;
      }

      // Trigger architectural curtain reveal
      setTargetPath(to);
      setCurtainPhase('covering');

      // Pause Lenis smooth scroll while curtain is covering
      const lenis = (window as any).lenis;
      if (lenis) {
        lenis.stop();
      }
    },
    [location.pathname, navigate, prefersReducedMotion]
  );

  // Handle phase transitions
  const handleCoverComplete = useCallback(() => {
    if (curtainPhaseRef.current === 'covering' && targetPathRef.current) {
      // 1. Reset scroll position immediately while fully covered
      window.scrollTo(0, 0);
      const lenis = (window as any).lenis;
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      }

      // 2. Perform React Router navigation
      navigate(targetPathRef.current);

      // 3. Small RAF tick to ensure target page DOM has mounted at scrollY=0
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
        setCurtainPhase('revealing');
      });
    }
  }, [navigate]);

  const handleRevealComplete = useCallback(() => {
    if (curtainPhaseRef.current === 'revealing') {
      setCurtainPhase('idle');
      setTargetPath(null);

      // Resume Lenis smooth scroll only if Preloader & Menu are not holding the scroll lock
      const lenis = (window as any).lenis;
      const menuOpen = Boolean(document.querySelector('[data-navbar-menu]'));
      const preloaderActive = Boolean(document.querySelector('[data-preloader]'));
      if (lenis && !menuOpen && !preloaderActive) {
        lenis.start();
      }
    }
  }, []);

  // Fallback watchdog timer so curtainPhase can never stay stuck if onAnimationComplete is dropped
  useEffect(() => {
    if (curtainPhase === 'covering') {
      const watchdog = setTimeout(() => {
        handleCoverComplete();
      }, 650);
      return () => clearTimeout(watchdog);
    } else if (curtainPhase === 'revealing') {
      const watchdog = setTimeout(() => {
        handleRevealComplete();
      }, 700);
      return () => clearTimeout(watchdog);
    }
  }, [curtainPhase, handleCoverComplete, handleRevealComplete]);

  return (
    <PageTransitionContext.Provider value={{ navigateWithCurtain, curtainPhase }}>
      {children}

      {/* Full-Screen Architectural Curtain Reveal Overlay (#F7F7F7) */}
      <AnimatePresence>
        {curtainPhase !== 'idle' && (
          <motion.div
            key="architectural-curtain"
            initial={{ y: '100%' }}
            animate={
              curtainPhase === 'covering'
                ? { y: '0%' }
                : { y: '-100%' }
            }
            transition={{
              duration: curtainPhase === 'covering' ? 0.52 : 0.58,
              ease: [0.76, 0, 0.24, 1], // Architectural cubic-bezier curve
            }}
            onAnimationComplete={() => {
              if (curtainPhase === 'covering') {
                handleCoverComplete();
              } else if (curtainPhase === 'revealing') {
                handleRevealComplete();
              }
            }}
            className={`fixed inset-0 z-[9999] bg-[#F7F7F7] flex flex-col items-center justify-center border-t border-[#2E2E2E]/10 ${
              curtainPhase === 'covering' ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
            style={{ willChange: 'transform' }}
          >
            {/* Minimal Subtle Studio Monogram in Center */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex items-center gap-3 text-[#2E2E2E]/80"
            >
              <div className="w-5 h-5 flex items-center justify-center">
                <img
                  src="/assets/Logo/Logo.png"
                  alt="Arcade Architects"
                  className="w-full h-full object-contain filter brightness-0"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/assets/Logo/Logo_01.png';
                  }}
                />
              </div>
              <span className="font-sans text-xs uppercase tracking-[3px] font-medium text-[#2E2E2E]/70">
                ARCADE ARCHITECTS
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageTransitionContext.Provider>
  );
};

