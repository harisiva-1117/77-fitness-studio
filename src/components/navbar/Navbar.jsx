import { useEffect, useRef, useState } from 'react';
import { HiBars3, HiXMark } from 'react-icons/hi2';
import { NAV_LINKS, BRAND } from '../../data/siteConfig';
import { useScrollDirection } from '../../hooks/useScrollDirection';
import { useActiveSection } from '../../hooks/useActiveSection';
import { scrollToTarget } from '../../hooks/useLenis';
import { playMobileMenuOpen, playMobileMenuClose } from '../../animations/navAnimations';
import MagneticButton from '../ui/MagneticButton';
import './Navbar.css';

const SECTION_IDS = NAV_LINKS.map((link) => link.href.replace('#', ''));

export default function Navbar() {
  const { direction, isScrolled } = useScrollDirection({ threshold: 96 });
  const activeId = useActiveSection(SECTION_IDS);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const overlayRef = useRef(null);
  const isFirstRender = useRef(true);

  // Open/close the overlay's GSAP timeline in response to state — skips the
  // very first render since the closed state is already correct via CSS.
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    (isMenuOpen ? playMobileMenuOpen : playMobileMenuClose)(overlay);
  }, [isMenuOpen]);

  // Escape to close + move focus into the menu when it opens.
  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    overlayRef.current?.querySelector('.mobile-menu__link')?.focus();

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen]);

  useEffect(() => () => {
    document.body.style.overflow = '';
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setIsMenuOpen(false);
    scrollToTarget(href);
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    setIsMenuOpen(false);
    scrollToTarget(0);
  };

  const isHidden = direction === 'down' && isScrolled && !isMenuOpen;

  const navbarClassName = [
    'navbar',
    isScrolled && 'navbar--condensed',
    isHidden && 'navbar--hidden',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className={navbarClassName}>
        <div className="navbar__inner">
          <a
            href="/"
            className="navbar__logo"
            onClick={handleLogoClick}
            aria-label={`${BRAND.name} — back to top`}
          >
            <span className="navbar__logo-numeral numeral">{BRAND.numeral}</span>
            <span className="navbar__logo-word">{BRAND.wordmark}</span>
          </a>

          <nav className="navbar__links" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const id = link.href.replace('#', '');
              const isActive = activeId === id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`navbar__link ${isActive ? 'navbar__link--active' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => handleNavClick(e, link.href)}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="navbar__actions">
            <MagneticButton
              as="a"
              href="#membership"
              className="navbar__cta"
              strength={0.3}
              onClick={(e) => handleNavClick(e, '#membership')}
            >
              Join now
            </MagneticButton>

            <button
              type="button"
              className="navbar__toggle"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              {isMenuOpen ? <HiXMark /> : <HiBars3 />}
            </button>
          </div>
        </div>
      </header>

      <div
        className="mobile-menu"
        ref={overlayRef}
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen ? '' : undefined}
      >
        <nav className="mobile-menu__links" aria-label="Mobile">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="mobile-menu__link"
              onClick={(e) => handleNavClick(e, link.href)}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <MagneticButton
          as="a"
          href="#membership"
          className="mobile-menu__cta"
          onClick={(e) => handleNavClick(e, '#membership')}
        >
          Join now
        </MagneticButton>
      </div>
    </>
  );
}
