import { useEffect, useRef } from 'react';
import { HERO_CONTENT } from '../../data/heroContent';
import { scrollToTarget } from '../../hooks/useLenis';
import {
  playHeroEntrance,
  initHeroScrollEffects,
  initHeroPointerParallax,
} from '../../animations/heroAnimations';
import MagneticButton from '../ui/MagneticButton';
import HeroStats from './HeroStats';
import './Hero.css';

/**
 * Full-screen opening section. `isReady` is driven by PremiumLoader's
 * `onExitStart` (see App.jsx) — the entrance timeline plays in step with
 * the loader's panel-split rather than waiting for it to fully finish.
 *
 * @param {{ isReady: boolean }} props
 */
export default function Hero({ isReady }) {
  const sectionRef = useRef(null);
  const bgImageRef = useRef(null);
  const contentRef = useRef(null);
  const eyebrowRef = useRef(null);
  const lineRefs = useRef([]);
  const subheadlineRef = useRef(null);
  const ctaGroupRef = useRef(null);
  const scrollIndicatorRef = useRef(null);
  const statCardRefs = useRef([]);
  const statValueRefs = useRef([]);
  const hasPlayedRef = useRef(false);

  // Entrance plays exactly once, the moment the loader hands off.
  useEffect(() => {
    if (!isReady || hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    playHeroEntrance({
      eyebrow: eyebrowRef.current,
      headlineLines: lineRefs.current,
      subheadline: subheadlineRef.current,
      ctaGroup: ctaGroupRef.current,
      statCards: statCardRefs.current,
      statValues: statValueRefs.current,
      scrollIndicator: scrollIndicatorRef.current,
    });
  }, [isReady]);

  // Scroll + pointer parallax are independent of the loader handoff — safe
  // to wire up on mount since the section is covered by the loader anyway
  // until isReady flips.
  useEffect(() => {
    const cleanupScroll = initHeroScrollEffects({
      section: sectionRef.current,
      bg: bgImageRef.current,
      content: contentRef.current,
      scrollIndicator: scrollIndicatorRef.current,
    });
    const cleanupPointer = initHeroPointerParallax(sectionRef.current, statCardRefs.current);

    return () => {
      cleanupScroll();
      cleanupPointer();
    };
  }, []);

  const handleCtaClick = (e, href) => {
    e.preventDefault();
    scrollToTarget(href);
  };

  return (
    <section className="hero" id="hero" ref={sectionRef}>
      <div className="hero__bg">
        <img
          ref={bgImageRef}
          src={HERO_CONTENT.background.src}
          alt={HERO_CONTENT.background.alt}
          className="hero__bg-image"
          fetchPriority="high"
          decoding="async"
        />
        <div className="hero__scrim" />
      </div>

      <div className="hero__inner" ref={contentRef}>
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow" ref={eyebrowRef}>
            {HERO_CONTENT.eyebrow}
          </p>

          <h1 className="hero__headline">
            {HERO_CONTENT.headlineLines.map((line, i) => (
              <span className="hero__headline-mask" key={line}>
                <span className="hero__headline-line" ref={(el) => (lineRefs.current[i] = el)}>
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p className="hero__subheadline" ref={subheadlineRef}>
            {HERO_CONTENT.subheadline}
          </p>

          <div className="hero__cta-group" ref={ctaGroupRef}>
            <MagneticButton
              as="a"
              href={HERO_CONTENT.primaryCta.href}
              strength={0.25}
              onClick={(e) => handleCtaClick(e, HERO_CONTENT.primaryCta.href)}
            >
              {HERO_CONTENT.primaryCta.label}
            </MagneticButton>
            <MagneticButton
              as="a"
              href={HERO_CONTENT.secondaryCta.href}
              className="magnetic-btn--ghost"
              strength={0.25}
              onClick={(e) => handleCtaClick(e, HERO_CONTENT.secondaryCta.href)}
            >
              {HERO_CONTENT.secondaryCta.label}
            </MagneticButton>
          </div>
        </div>

        <HeroStats cardRefs={statCardRefs} valueRefs={statValueRefs} />
      </div>

      <div className="hero-scroll" ref={scrollIndicatorRef} aria-hidden="true">
        <span className="hero-scroll__label">{HERO_CONTENT.scrollHint}</span>
        <span className="hero-scroll__line">
          <span className="hero-scroll__dot" />
        </span>
      </div>
    </section>
  );
}
