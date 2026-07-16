import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAssetPreloader } from '../../hooks/useAssetPreloader';
import {
  buildLoaderEntranceTimeline,
  buildLoaderExitTimeline,
  tweenDisplayedProgress,
} from '../../animations/loaderAnimations';
import { IMAGES, CRITICAL_IMAGE_KEYS } from '../../data/assets';
import { BRAND } from '../../data/siteConfig';
import './PremiumLoader.css';

const CRITICAL_URLS = CRITICAL_IMAGE_KEYS.map((key) => IMAGES[key].src);

/**
 * Full-screen brand loader shown on first paint. Progress is driven by
 * real asset preloading (see useAssetPreloader), not a fake timer, so the
 * "100%" moment always coincides with the hero image actually being
 * ready — the split-panel exit reveals a fully-painted hero, never a
 * flash of unstyled or unloaded content.
 *
 * @param {{ onFinish: () => void, onExitStart?: () => void }} props
 *   onFinish - called once the loader has fully unmounted (panels off-screen)
 *   onExitStart - called earlier, the instant the panel-split begins, so a
 *     dependent entrance (the Hero) can start in step with the reveal
 */
export default function PremiumLoader({ onFinish, onExitStart }) {
  const { progress, isComplete } = useAssetPreloader(CRITICAL_URLS, {
    minDurationMs: 1200,
  });

  const [displayedProgress, setDisplayedProgress] = useState(0);
  const proxyRef = useRef({ value: 0 });
  const hasExitedRef = useRef(false);

  const rootRef = useRef(null);
  const numeralRef = useRef(null);
  const sublabelRef = useRef(null);
  const barTrackRef = useRef(null);
  const panelTopRef = useRef(null);
  const panelBottomRef = useRef(null);

  // Lock body scroll for the duration of the loader.
  useLayoutEffect(() => {
    document.body.classList.add('is-loading');
    return () => document.body.classList.remove('is-loading');
  }, []);

  // Entrance, played once on mount.
  useEffect(() => {
    buildLoaderEntranceTimeline({
      numeral: numeralRef.current,
      sublabel: sublabelRef.current,
      barTrack: barTrackRef.current,
    });
  }, []);

  // Smoothly animate the displayed counter toward real progress.
  useEffect(() => {
    tweenDisplayedProgress(proxyRef.current, progress, (val) =>
      setDisplayedProgress(Math.round(val))
    );
  }, [progress]);

  // Fire the exit choreography once assets are ready. onExitStart fires
  // mid-timeline, while the panels are still sliding apart, so a dependent
  // entrance (the Hero) can begin in step with the reveal rather than
  // waiting for the loader to disappear completely first.
  useEffect(() => {
    if (!isComplete || hasExitedRef.current) return;
    hasExitedRef.current = true;

    const holdAt100 = setTimeout(() => {
      buildLoaderExitTimeline(
        {
          numeral: numeralRef.current,
          sublabel: sublabelRef.current,
          barTrack: barTrackRef.current,
          panelTop: panelTopRef.current,
          panelBottom: panelBottomRef.current,
        },
        {
          onExitStart,
          onComplete: () => {
            document.body.classList.remove('is-loading');
            onFinish();
          },
        }
      );
    }, 280); // let 100% register visually before the reveal begins

    return () => clearTimeout(holdAt100);
  }, [isComplete, onFinish, onExitStart]);

  return (
    <div className="loader-root" ref={rootRef}>
      <div className="loader-panel loader-panel--top" ref={panelTopRef} />
      <div className="loader-panel loader-panel--bottom" ref={panelBottomRef} />

      <div className="loader-content">
        <div className="loader-numeral" ref={numeralRef} aria-hidden="true">
          <span className="numeral">{displayedProgress}</span>
          <span className="loader-percent">%</span>
        </div>

        <div className="loader-bar-track" ref={barTrackRef}>
          <div
            className="loader-bar-fill"
            style={{ transform: `scaleX(${displayedProgress / 100})` }}
          />
        </div>

        <p className="loader-sublabel" ref={sublabelRef} aria-hidden="true">
          {BRAND.loaderLine}
        </p>
      </div>

      {/* Accessible status, decoupled from the rapidly-updating visual counter */}
      <p className="sr-only" role="status" aria-live="polite">
        {isComplete ? `${BRAND.name} loaded` : `Loading ${BRAND.name}`}
      </p>
    </div>
  );
}
