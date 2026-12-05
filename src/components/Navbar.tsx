import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCinematicNavigation } from '../context/PageTransitionContext';
import { useIntro } from '../context/IntroContext';
import { EASE, gsap, setupGsap, useGSAP } from '../lib/gsap';
import { studioContactConfig } from '../config/contact';
import { useSound } from '../context/SoundContext';
import { ambientAudio } from '../lib/ambientAudio';

interface NavbarProps {
  onOpenInquiry?: () => void;
  onOpenSchedule?: () => void;
}

const formatDhakaTime = (withSeconds: boolean) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
    hour12: false,
  }).format(new Date());

const DhakaClock: React.FC = () => {
  const [time, setTime] = useState<{ full: string; compact: string }>(() => ({
    full: formatDhakaTime(true),
    compact: formatDhakaTime(false),
  }));

  useEffect(() => {
    const update = () =>
      setTime({
        full: formatDhakaTime(true),
        compact: formatDhakaTime(false),
      });
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-1.5 sm:gap-2.5 text-[9.5px] sm:text-[11px] font-semibold tracking-[0.06em] sm:tracking-[0.14em] uppercase tabular-nums select-none">
      <span>DHAKA</span>
      <span className="hidden sm:inline opacity-95">{time.full}</span>
      <span className="inline sm:hidden opacity-95">{time.compact}</span>
      <span className="hidden md:inline opacity-80">GMT+6</span>
    </div>
  );
};

export const Navbar: React.FC<NavbarProps> = () => {
  const headerRef = useRef<HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMenuMounted, setIsMenuMounted] = useState(false);
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [isOverHero, setIsOverHero] = useState<boolean>(true);
  const [isNavHidden, setIsNavHidden] = useState<boolean>(false);
  const lastScrollYRef = useRef<number>(0);
  const navigate = useNavigate();
  const location = useLocation();
  const { navigateWithCurtain, curtainPhase } = useCinematicNavigation();
  const { register, status: introStatus, shouldRunIntro, replayCount } = useIntro();
  const { isMuted, isPlaying, toggleMute } = useSound();
  const [hasTapped, setHasTapped] = useState(false);
  const barRefs = useRef<Array<HTMLSpanElement | null>>([null, null, null, null]);
  const hideNavForIntro = shouldRunIntro && introStatus === 'pending' && location.pathname === '/';

  useEffect(() => {
    if (hasTapped) return;
    if (shouldRunIntro && introStatus !== 'done') return;

    const markTapped = () => setHasTapped(true);
    window.addEventListener('pointerdown', markTapped, { once: true, passive: true });
    window.addEventListener('keydown', markTapped, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', markTapped);
      window.removeEventListener('keydown', markTapped);
    };
  }, [hasTapped, shouldRunIntro, introStatus]);

  // Dynamic background renders for Option 1 hover previews (preloads active section visuals)
  const hoverImages: Record<string, string> = {
    portfolio: '/assets/Random/1.png',
    services: '/assets/Random/7.png',
    about: '/assets/Random/22.png',
    contacts: '/assets/Random/10.png',
  };

  // GSAP intro entrance coordinated at `reveal+0.5s`
  useGSAP(
    () => {
      const el = headerRef.current;
      if (!el) return;
      const items = gsap.utils.toArray<HTMLElement>('[data-nav-item]', el);
      if (!items.length) return;

      if (!shouldRunIntro || introStatus === 'done' || location.pathname !== '/') {
        gsap.set(items, { clearProps: 'transform,opacity,visibility' });
        return;
      }

      setupGsap();
      const ctx = gsap.context(() => {}, el);
      gsap.set(items, { y: -14, autoAlpha: 0 });

      const unregister = register((tl, { reveal }) => {
        ctx.add(() => {
          tl.to(
            items,
            {
              y: 0,
              autoAlpha: 1,
              duration: 1,
              ease: EASE.settle,
              stagger: 0.06,
              clearProps: 'transform,opacity,visibility',
            },
            `${reveal}+=0.5`,
          );
        });
      });

      return () => {
        unregister();
        ctx.revert();
      };
    },
    { scope: headerRef, dependencies: [register, shouldRunIntro, replayCount, location.pathname] },
  );

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    setIsNavHidden(false);

    const updateOnScroll = () => {
      const y = window.scrollY;
      const onHome = location.pathname === '/';
      setIsOverHero(onHome && y < window.innerHeight * 0.9);

      if (y <= 40) {
        setIsNavHidden(false);
      } else if (y - lastScrollYRef.current > 6) {
        setIsNavHidden(true);
      } else if (lastScrollYRef.current - y > 4) {
        setIsNavHidden(false);
      }
      lastScrollYRef.current = y;
    };

    updateOnScroll();
    window.addEventListener('scroll', updateOnScroll, { passive: true });
    window.addEventListener('resize', updateOnScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateOnScroll);
      window.removeEventListener('resize', updateOnScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    const defaultMutedLevels = [0.35, 0.72, 0.48, 0.82];
    let rafId = 0;
    const animateBars = (now: number) => {
      if (isMuted) {
        barRefs.current.forEach((bar, i) => {
          if (bar) bar.style.transform = `scaleY(${defaultMutedLevels[i]})`;
        });
        return;
      }
      const levels = ambientAudio.getBarLevels(now);
      barRefs.current.forEach((bar, i) => {
        if (bar) {
          bar.style.transform = `scaleY(${levels[i].toFixed(3)})`;
        }
      });
      rafId = requestAnimationFrame(animateBars);
    };

    rafId = requestAnimationFrame(animateBars);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isMuted]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Controlled mounting/unmounting lifecycle: ensures closed overlay leaves ZERO GPU compositing layer
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let raf1: number;
    let raf2: number;

    if (drawerOpen) {
      setIsMenuMounted(true);
      // Double requestAnimationFrame ensures initial closed styling is painted before animating open
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setIsMenuVisible(true);
        });
      });
    } else {
      setIsMenuVisible(false);
      timer = setTimeout(() => {
        setIsMenuMounted(false);
      }, 500);
    }

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [drawerOpen]);

  // Control Lenis & document overflow scroll lock when drawer toggles
  useEffect(() => {
    const html = document.documentElement;
    const lenis = (window as any).lenis;
    if (drawerOpen) {
      html.style.overflow = 'hidden';
      lenis?.stop();
    } else {
      if (introStatus === 'done') {
        html.style.overflow = '';
      }
      if (lenis && curtainPhase === 'idle' && introStatus === 'done') {
        lenis.start();
      }
    }
    return () => {
      if (introStatus === 'done') {
        html.style.overflow = '';
      }
    };
  }, [drawerOpen, curtainPhase, introStatus]);

  const handleNavClick = (path: string) => {
    const lenis = (window as any).lenis;
    setDrawerOpen(false);
    setHoveredItem(null);

    // 2. If navigating to /contacts
    if (path === '/contacts') {
      if (location.pathname === '/contacts') {
        if (lenis) {
          lenis.start();
          lenis.scrollTo(0, { immediate: false, duration: 1, force: true });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      navigateWithCurtain('/contacts');
      return;
    }

    // 3. If navigating to / (Home top)
    if (path === '/') {
      if (location.pathname === '/') {
        if (lenis) {
          lenis.start();
          lenis.scrollTo(0, { immediate: false, duration: 1.2, force: true });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }
      navigateWithCurtain('/');
      return;
    }

    // 4. If navigating to an anchor like /#portfolio, /#services, /#about
    if (path.startsWith('/#')) {
      const hash = path.substring(2);

      // If ALREADY on Home ('/'):
      if (location.pathname === '/') {
        const el = document.getElementById(hash);
        if (el) {
          setTimeout(() => {
            const activeLenis = (window as any).lenis;
            if (activeLenis) {
              activeLenis.start();
              activeLenis.scrollTo(el, { offset: 0, duration: 1.2 });
            } else {
              el.scrollIntoView({ behavior: 'smooth' });
            }
          }, 60);
        }
        return;
      }

      // If on ANOTHER PAGE (e.g. /contacts, /projects/:id):
      // Store scroll target and navigate to Home with curtain transition
      sessionStorage.setItem('arcade_scroll_target', hash);
      navigateWithCurtain(`/#${hash}`);
      return;
    }

    navigate(path);
  };

  const navHidden = isNavHidden && !drawerOpen && !hideNavForIntro;

  return (
    <>
      {/* Fixed Editorial Top Bar: Pure white over Hero/Menu, Exclusion-blended once scrolled onto light sections */}
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-[960] px-5 sm:px-8 md:px-10 pt-5 sm:pt-7 md:pt-9 pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          navHidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          drawerOpen || isOverHero ? 'text-white' : 'hero-negative-header'
        }`}
      >
        <div className="relative w-full flex items-start sm:items-center justify-between min-h-[32px]">
          {/* Top-Left: Location & Live Dhaka Clock */}
          <div
            data-nav-item
            data-nav-location
            style={hideNavForIntro ? { visibility: 'hidden' } : undefined}
            className="pointer-events-auto"
          >
            <DhakaClock />
          </div>

          {/* Top-Center: Mathematically Viewport-Centered Logo & Wordmark */}
          <Link
            to="/"
            data-nav-item
            data-nav-logo
            style={hideNavForIntro ? { visibility: 'hidden' } : undefined}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey) {
                e.preventDefault();
                setDrawerOpen(false);
                navigateWithCurtain('/');
              }
            }}
            className="pointer-events-auto absolute left-1/2 -translate-x-1/2 flex items-center gap-2 sm:gap-2.5 group whitespace-nowrap"
          >
            <div className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center shrink-0">
              <img
                src="/assets/Logo/Logo.png"
                alt="Arcade Architects"
                className="w-full h-full object-contain brightness-0 invert transition-transform duration-300 group-hover:scale-105"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/assets/Logo/Logo_01.png';
                }}
              />
            </div>
            <span className="font-sans text-[10px] sm:text-xs md:text-[13px] font-semibold tracking-[0.12em] sm:tracking-[0.16em] uppercase">
              ARCADE ARCHITECTS
            </span>
          </Link>

          {/* Top-Right: Menu Trigger on top (mobile) + Sound Equalizer & Tap-for-Sound underneath on mobile / inline left on desktop */}
          <div className="pointer-events-auto flex flex-col-reverse items-end gap-2 sm:flex-row sm:items-center sm:gap-3 z-[960]">
            <div className="flex items-center gap-2 sm:gap-3">
              {!isMuted && !isPlaying && !hasTapped && !drawerOpen && (
                <button
                  type="button"
                  data-nav-item
                  style={hideNavForIntro ? { visibility: 'hidden' } : undefined}
                  onClick={toggleMute}
                  className="inline-flex items-center text-[8.5px] sm:text-[10.5px] font-semibold tracking-[0.12em] sm:tracking-[0.14em] uppercase cursor-pointer animate-pulse whitespace-nowrap"
                >
                  <span className="hidden sm:inline">Tap for sound</span>
                  <span className="inline sm:hidden">Sound</span>
                </button>
              )}

              <button
                type="button"
                data-nav-item
                style={hideNavForIntro ? { visibility: 'hidden' } : undefined}
                onClick={toggleMute}
                aria-pressed={isMuted}
                aria-label={isMuted ? 'Unmute background audio and music' : 'Mute background audio and music'}
                className={`relative -mr-[6px] sm:mr-0 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-current transition-opacity duration-200 ${
                  isMuted ? 'opacity-55 hover:opacity-85' : 'opacity-95 hover:opacity-100'
                }`}
              >
                {!isMuted && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-current/15"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-current/25 border border-current/45 animate-ping"
                    />
                  </>
                )}
                <span className="relative z-10 flex items-end gap-[3px] h-4">
                  {[0.38, 0.75, 0.52, 0.88].map((defaultScale, idx) => (
                    <span
                      key={idx}
                      ref={(el) => {
                        barRefs.current[idx] = el;
                      }}
                      style={{ transform: `scaleY(${defaultScale})`, transformOrigin: 'bottom' }}
                      className="w-[2px] h-4 bg-current block rounded-full will-change-transform"
                    />
                  ))}
                </span>
                {isMuted && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[22px] h-[1.75px] bg-current -rotate-45 rounded-full"
                  />
                )}
              </button>
            </div>

            <button
              data-nav-item
              data-nav-menu-trigger
              style={hideNavForIntro ? { visibility: 'hidden' } : undefined}
              onClick={() => setDrawerOpen(!drawerOpen)}
              className="relative flex items-center gap-2.5 py-1.5 pl-1 cursor-pointer focus:outline-none group"
              aria-label={drawerOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={drawerOpen}
            >
              <span className="hidden sm:inline text-[11px] font-semibold tracking-[0.14em] uppercase">
                {drawerOpen ? 'CLOSE' : 'MENU'}
              </span>
              <div className="w-5 h-2 flex flex-col justify-between">
                <span
                  className={`w-5 h-[2px] block bg-current transition-transform duration-400 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    drawerOpen ? 'rotate-45 translate-y-[3px]' : ''
                  }`}
                />
                <span
                  className={`w-5 h-[2px] block bg-current transition-transform duration-400 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    drawerOpen ? '-rotate-45 -translate-y-[3px]' : ''
                  }`}
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Obsidian Architectural Gallery Overlay (Option 1) */}
      {isMenuMounted && (
        <div
          data-navbar-menu
          data-lenis-prevent
          className={`fixed inset-0 z-[950] bg-[#0A0A0A] text-white flex flex-col justify-between px-8 sm:px-12 md:px-16 pt-28 sm:pt-32 pb-8 sm:pb-12 overflow-y-auto overflow-x-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isMenuVisible
              ? 'opacity-100 pointer-events-auto scale-100'
              : 'opacity-0 pointer-events-none scale-[0.98]'
          }`}
          aria-hidden={!drawerOpen}
        >
          {/* Dynamic Background Image Layer (Smooth fade on link hover) */}
          <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            {drawerOpen &&
              Object.entries(hoverImages).map(([key, src]) => (
                <div
                  key={key}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    hoveredItem === key ? 'opacity-35 scale-100' : 'opacity-0 scale-105'
                  }`}
                  style={{ transitionProperty: 'opacity, transform' }}
                >
                  <img
                    src={src}
                    alt={key}
                    className="w-full h-full object-cover filter brightness-90 saturate-125"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/70 to-transparent" />
                </div>
              ))}
          </div>

        {/* Center: Main Nav Links with Crisp White Strokes & Zero Green */}
        <div className="relative z-10 w-full max-w-[1200px] mx-auto my-auto">
          <nav className="flex flex-col w-full divide-y divide-white/20 border-t border-b border-white/20">
            {[
              { key: 'portfolio', num: '01', label: 'Portfolio', path: '/#portfolio' },
              { key: 'services', num: '02', label: 'Services', path: '/#services' },
              { key: 'about', num: '03', label: 'About', path: '/#about' },
              { key: 'contacts', num: '04', label: 'Contacts', path: '/contacts' },
            ].map((item) => (
              <div
                key={item.key}
                onMouseEnter={() => setHoveredItem(item.key)}
                onMouseLeave={() => setHoveredItem(null)}
                className={`w-full transition-opacity duration-300 ${
                  hoveredItem && hoveredItem !== item.key ? 'opacity-25' : 'opacity-100'
                }`}
              >
                <button
                  onClick={() => handleNavClick(item.path)}
                  className="w-full py-6 sm:py-8 md:py-10 flex items-baseline justify-between text-left group cursor-pointer focus:outline-none"
                >
                  <div className="flex items-baseline gap-6 sm:gap-10 md:gap-14">
                    <span className="font-mono text-xs sm:text-sm md:text-base text-white/40 group-hover:text-white transition-colors">
                      {item.num}
                    </span>
                    <span className="font-display text-4xl sm:text-6xl md:text-7xl lg:text-[84px] font-light tracking-tight text-white group-hover:translate-x-3 transition-transform duration-300">
                      {item.label}
                    </span>
                  </div>
                  <span className="font-mono text-sm sm:text-base text-white/30 group-hover:text-white group-hover:translate-x-1 group-hover:-translate-y-1 transition-all">
                    ↗
                  </span>
                </button>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Strip: Pure Monochrome Studio Coordinates & Time (Zero Green) */}
        <div className="relative z-10 w-full max-w-[1200px] mx-auto pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-mono text-white/50">
          <div className="flex items-center gap-6">
            <span>23.7771° N, 90.3994° E</span>
            <DhakaClock />
          </div>

          <div className="flex items-center gap-6">
            <a
              href={studioContactConfig.socials[0]?.url || 'https://www.facebook.com/profile.php?id=61558662402007'}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors"
            >
              Facebook ↗
            </a>
            <a
              href={studioContactConfig.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors"
            >
              WhatsApp ↗
            </a>
            <a
              href={`mailto:${studioContactConfig.primaryEmail}`}
              className="hover:text-white transition-colors"
            >
              Email ↗
            </a>
          </div>
        </div>
      </div>
      )}
    </>
  );
};
