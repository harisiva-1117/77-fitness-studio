import { useEffect, useRef } from 'react';
import { FaInstagram, FaFacebookF, FaYoutube } from 'react-icons/fa6';
import { BRAND } from '../../data/siteConfig';
import { FOOTER_LINKS, FOOTER_SOCIAL, FOOTER_LEGAL, FOOTER_DISCLAIMER } from '../../data/footerContent';
import { scrollToTarget } from '../../hooks/useLenis';
import { initFooterReveal } from '../../animations/footerAnimations';
import './Footer.css';

const SOCIAL_ICONS = {
  instagram: FaInstagram,
  facebook: FaFacebookF,
  youtube: FaYoutube,
};

export default function Footer() {
  const sectionRef = useRef(null);
  const groupRefs = useRef([]);

  useEffect(() => {
    initFooterReveal({
      section: sectionRef.current,
      groups: groupRefs.current,
    });
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    scrollToTarget(href);
  };

  const year = new Date().getFullYear();

  return (
    <footer className="footer" id="footer" ref={sectionRef}>
      <div className="footer__inner">
        <div className="footer__top">
          <div className="footer__brand" ref={(el) => (groupRefs.current[0] = el)}>
            <span className="footer__logo numeral" aria-hidden="true">
              {BRAND.numeral}
            </span>
            <p className="footer__brand-name">{BRAND.wordmark}</p>
            <p className="footer__tagline">{BRAND.tagline}</p>

            <div className="footer__social">
              {FOOTER_SOCIAL.map((item) => {
                const Icon = SOCIAL_ICONS[item.icon];
                return (
                  <a
                    key={item.id}
                    href="#"
                    aria-label={item.label}
                    className="footer__social-link"
                  >
                    <Icon aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="footer__contact" ref={(el) => (groupRefs.current[1] = el)}>
            <h3>Contact</h3>
            <p className="footer__text">{BRAND.address}</p>
            <p className="footer__text">{BRAND.hours}</p>
            <p className="footer__text footer__text--contact">
              <a href={`tel:${BRAND.phoneTel}`}>{BRAND.phone}</a>
              <br />
              <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>
            </p>
          </div>

          <nav
            className="footer__sitemap"
            aria-label="Footer navigation"
            ref={(el) => (groupRefs.current[2] = el)}
          >
            <h3>Sitemap</h3>
            <ul>
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={(e) => handleNavClick(e, link.href)}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="footer__bottom" ref={(el) => (groupRefs.current[3] = el)}>
          <p className="footer__copyright">
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <div className="footer__legal">
            {FOOTER_LEGAL.map((link) => (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <p className="footer__disclaimer">{FOOTER_DISCLAIMER}</p>
      </div>
    </footer>
  );
}
