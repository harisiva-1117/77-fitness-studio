import { useEffect, useRef } from 'react';
import { HiOutlineCheck } from 'react-icons/hi2';
import { MEMBERSHIP_CONTENT } from '../../data/membershipContent';
import { scrollToTarget } from '../../hooks/useLenis';
import { initMembershipReveal } from '../../animations/membershipAnimations';
import MagneticButton from '../ui/MagneticButton';
import './Membership.css';

export default function Membership() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const introRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    initMembershipReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      intro: introRef.current,
      cards: cardRefs.current,
    });
  }, []);

  const handleCtaClick = (e) => {
    e.preventDefault();
    scrollToTarget('#contact');
  };

  return (
    <section className="membership" id="membership" ref={sectionRef}>
      <div className="membership__inner">
        <div className="membership__header">
          <p className="eyebrow">{MEMBERSHIP_CONTENT.eyebrow}</p>
          <h2 className="membership__headline">
            {MEMBERSHIP_CONTENT.headlineLines.map((line, i) => (
              <span className="membership__headline-mask" key={line}>
                <span
                  className="membership__headline-line"
                  ref={(el) => (lineRefs.current[i] = el)}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="membership__intro" ref={introRef}>
            {MEMBERSHIP_CONTENT.intro}
          </p>
        </div>

        <div className="membership__grid">
          {MEMBERSHIP_CONTENT.tiers.map((tier, i) => (
            <div
              className={
                tier.featured
                  ? 'membership__card membership__card--featured'
                  : 'membership__card'
              }
              key={tier.id}
              ref={(el) => (cardRefs.current[i] = el)}
            >
              {tier.tag && <span className="membership__card-tag">{tier.tag}</span>}

              <h3 className="membership__card-name">{tier.name}</h3>

              <p className="membership__card-price">
                <span className="membership__card-currency">$</span>
                <span className="numeral membership__card-amount">{tier.price}</span>
                <span className="membership__card-period">/mo</span>
              </p>

              <p className="membership__card-desc">{tier.desc}</p>

              <ul className="membership__card-features">
                {tier.features.map((feature) => (
                  <li key={feature}>
                    <HiOutlineCheck aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <MagneticButton
                as="a"
                href="#contact"
                strength={0.2}
                className={
                  tier.featured ? 'membership__card-cta' : 'membership__card-cta magnetic-btn--ghost'
                }
                onClick={handleCtaClick}
              >
                {tier.cta}
              </MagneticButton>
            </div>
          ))}
        </div>

        <p className="membership__disclaimer">{MEMBERSHIP_CONTENT.disclaimer}</p>
      </div>
    </section>
  );
}
