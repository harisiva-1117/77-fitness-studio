import { useEffect, useRef, useState } from 'react';

/**
 * Reports scroll direction ('up' | 'down') and whether the page has
 * scrolled past `threshold`. Used by the navbar to hide on scroll-down,
 * reveal on scroll-up, and switch to its condensed glass background.
 */
export function useScrollDirection({ threshold = 80 } = {}) {
  const [direction, setDirection] = useState('up');
  const [isScrolled, setIsScrolled] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      const diff = y - lastY.current;

      if (Math.abs(diff) > 4) {
        setDirection(diff > 0 ? 'down' : 'up');
        lastY.current = y;
      }
      setIsScrolled(y > threshold);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return { direction, isScrolled };
}
