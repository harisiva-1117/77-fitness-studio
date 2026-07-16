import { useEffect, useRef } from 'react';
import { HiOutlineBolt, HiOutlineUserGroup, HiOutlineSparkles } from 'react-icons/hi2';
import { ABOUT_CONTENT } from '../../data/aboutContent';
import { initAboutReveal, initAboutParallax } from '../../animations/aboutAnimations';
import './About.css';

const PILLAR_ICONS = {
  equipment: HiOutlineBolt,
  coaching: HiOutlineUserGroup,
  design: HiOutlineSparkles,
};

export default function About() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const bodyRef = useRef(null);
  const pillarRefs = useRef([]);
  const mediaMaskRef = useRef(null);
  const mediaImageRef = useRef(null);
  const captionRef = useRef(null);

  useEffect(() => {
    initAboutReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      body: bodyRef.current,
      pillars: pillarRefs.current,
      mediaMask: mediaMaskRef.current,
      mediaImage: mediaImageRef.current,
      caption: captionRef.current,
    });

    const cleanupParallax = initAboutParallax(sectionRef.current, mediaImageRef.current);
    return cleanupParallax;
  }, []);

  return (
    <section className="about" id="about" ref={sectionRef}>
      <div className="about__grid">
        <div className="about__text">
          <p className="eyebrow">{ABOUT_CONTENT.eyebrow}</p>

          <h2 className="about__headline">
            {ABOUT_CONTENT.headlineLines.map((line, i) => (
              <span className="about__headline-mask" key={line}>
                <span className="about__headline-line" ref={(el) => (lineRefs.current[i] = el)}>
                  {line}
                </span>
              </span>
            ))}
          </h2>

          <p className="about__body" ref={bodyRef}>
            {ABOUT_CONTENT.body}
          </p>

          <ul className="about__pillars">
            {ABOUT_CONTENT.pillars.map((pillar, i) => {
              const Icon = PILLAR_ICONS[pillar.icon];
              return (
                <li
                  className="about__pillar"
                  key={pillar.id}
                  ref={(el) => (pillarRefs.current[i] = el)}
                >
                  <Icon className="about__pillar-icon" aria-hidden="true" />
                  <div>
                    <h3 className="about__pillar-label">{pillar.label}</h3>
                    <p className="about__pillar-copy">{pillar.copy}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="about__media">
          <div className="about__media-mask" ref={mediaMaskRef}>
            <img
              ref={mediaImageRef}
              src={ABOUT_CONTENT.image.src}
              alt={ABOUT_CONTENT.image.alt}
              className="about__media-image"
              loading="lazy"
              decoding="async"
            />
          </div>
          <p className="about__caption" ref={captionRef}>
            {ABOUT_CONTENT.imageCaption}
          </p>
        </div>
      </div>
    </section>
  );
}
