import { useEffect, useRef, useState } from 'react';

/**
 * Preloads a list of image URLs and reports real progress (0–100).
 * This is what the Premium Loader's progress bar is actually driven by —
 * the number on screen reflects real network/decode progress, not a
 * fake timer, so the loader can never finish before the hero image is
 * actually ready to paint.
 *
 * @param {string[]} urls
 * @param {{ minDurationMs?: number }} options
 *   minDurationMs — floor so the loader never flashes for 80ms on a warm
 *   cache; keeps the brand moment intentional rather than accidental.
 * @returns {{ progress: number, isComplete: boolean }}
 */
export function useAssetPreloader(urls, { minDurationMs = 1200 } = {}) {
  const [progress, setProgress] = useState(urls.length === 0 ? 100 : 0);
  const [assetsReady, setAssetsReady] = useState(urls.length === 0);
  const [timeElapsed, setTimeElapsed] = useState(minDurationMs === 0);

  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;

    if (urls.length === 0) {
      setAssetsReady(true);
    } else {
      let loaded = 0;
      const handleOne = () => {
        if (cancelledRef.current) return;
        loaded += 1;
        setProgress(Math.round((loaded / urls.length) * 100));
        if (loaded === urls.length) setAssetsReady(true);
      };

      urls.forEach((url) => {
        const img = new Image();
        img.onload = handleOne;
        img.onerror = handleOne; // don't let one bad asset hang the whole site
        img.src = url;
      });
    }

    const timer =
      minDurationMs > 0
        ? setTimeout(() => {
            if (!cancelledRef.current) setTimeElapsed(true);
          }, minDurationMs)
        : null;

    return () => {
      cancelledRef.current = true;
      if (timer) clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isComplete = assetsReady && timeElapsed;

  return { progress: isComplete ? 100 : progress, isComplete };
}
