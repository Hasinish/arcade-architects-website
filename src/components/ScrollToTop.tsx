import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();

  useEffect(() => {
    // Preserve browser scroll restoration on Back/Forward (POP) or explicit hash/anchor targets
    const hasScrollTarget = Boolean(sessionStorage.getItem('arcade_scroll_target') || hash);
    if (navType === 'POP' || hasScrollTarget) {
      return;
    }

    // Reset scroll immediately via Lenis if active, fallback to native window
    const lenis = (window as any).lenis;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, navType]);

  return null;
};

