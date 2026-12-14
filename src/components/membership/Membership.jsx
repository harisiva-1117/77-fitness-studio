import { useEffect, useRef, useState } from 'react';
import { HiOutlineCheck } from 'react-icons/hi2';
import { MEMBERSHIP_CONTENT } from '../../data/membershipContent';
import { scrollToTarget } from '../../hooks/useLenis';
import { initMembershipReveal } from '../../animations/membershipAnimations';
import MagneticButton from '../ui/MagneticButton';
import { formatINR } from '../../utils/currency';
import { getMemberships } from '../../services/membershipService';
import './Membership.css';

function normalizePlan(plan, index) {
  return {
    id: plan.id || plan.name?.toLowerCase() || `plan-${index}`,
    name: plan.name,
    priceInr: Number(plan.price_inr ?? plan.priceInr ?? 0),
    billingPeriod: plan.billing_period || plan.billingPeriod || 'month',
    desc: plan.description || plan.desc || '',
    features: Array.isArray(plan.features) ? plan.features : [],
    cta: plan.cta || 'Enquire now',
    featured: Boolean(plan.is_featured ?? plan.featured),
    tag: plan.is_featured || plan.featured ? (plan.tag || 'Recommended') : plan.tag,
  };
}

export default function Membership() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const introRef = useRef(null);
  const cardRefs = useRef([]);
  const [tiers, setTiers] = useState(MEMBERSHIP_CONTENT.tiers);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initMembershipReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      intro: introRef.current,
      cards: cardRefs.current,
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    getMemberships()
      .then((data) => {
        if (!mounted) return;
        setLoading(false);
        if (!Array.isArray(data) || data.length === 0) return;
        setTiers(data.map(normalizePlan));
      })
      .catch((err) => {
        if (!mounted) return;
        // Fallback to local content; keep site usable if API is unavailable.
        setLoading(false);
        setLoadError(err?.message || 'unavailable');
      });
    return () => { mounted = false; };
  }, []);

  const handleCtaClick = (e, tier) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('harisiva77:select-plan', { detail: { planId: tier.id, planName: tier.name } }));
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
          {tiers.map((tier, i) => (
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
                <span className="numeral membership__card-amount">{formatINR(tier.priceInr)}</span>
                <span className="membership__card-period">/{tier.billingPeriod === 'year' ? 'yr' : 'mo'}</span>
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
                onClick={(e) => handleCtaClick(e, tier)}
              >
                {tier.cta}
              </MagneticButton>
            </div>
          ))}
        </div>

        <p className="membership__disclaimer">{MEMBERSHIP_CONTENT.disclaimer}</p>
        {loading ? (
          <p className="membership__disclaimer" role="status">
            Loading live pricing…
          </p>
        ) : null}
        {!loading && loadError ? (
          <p className="membership__disclaimer" role="status">
            Live pricing unavailable; showing configured plans.
          </p>
        ) : null}
      </div>
    </section>
  );
}
