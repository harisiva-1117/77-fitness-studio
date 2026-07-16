import { HERO_CONTENT } from '../../data/heroContent';

/**
 * Floating stat strip along the bottom of the Hero. Cards start at
 * opacity 0 — playHeroEntrance animates them in and drives the count-up;
 * this component only renders structure, refs, and static markup.
 *
 * @param {{ cardRefs: React.MutableRefObject<HTMLElement[]>, valueRefs: React.MutableRefObject<HTMLElement[]> }} props
 */
export default function HeroStats({ cardRefs, valueRefs }) {
  return (
    <div className="hero-stats">
      {HERO_CONTENT.stats.map((stat, i) => (
        <div className="hero-stat" key={stat.id} ref={(el) => (cardRefs.current[i] = el)}>
          <span className="hero-stat__value numeral">
            <span ref={(el) => (valueRefs.current[i] = el)} data-target={stat.value}>
              0
            </span>
            {stat.suffix}
          </span>
          <span className="hero-stat__label">{stat.label}</span>
        </div>
      ))}
    </div>
  );
}
