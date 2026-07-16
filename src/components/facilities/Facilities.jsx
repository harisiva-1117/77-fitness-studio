import { useEffect, useRef } from 'react';
import { FACILITIES_CONTENT } from '../../data/facilitiesContent';
import { initFacilitiesReveal, initFacilitiesParallax } from '../../animations/facilitiesAnimations';
import './Facilities.css';

export default function Facilities() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const introRef = useRef(null);
  const maskRefs = useRef([]);
  const parallaxRefs = useRef([]);

  useEffect(() => {
    initFacilitiesReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      intro: introRef.current,
      tileMasks: maskRefs.current,
      tileParallax: parallaxRefs.current,
    });

    const cleanup = initFacilitiesParallax(sectionRef.current, parallaxRefs.current);
    return cleanup;
  }, []);

  return (
    <section className="facilities" id="facilities" ref={sectionRef}>
      <div className="facilities__inner">
        <div className="facilities__header">
          <p className="eyebrow">{FACILITIES_CONTENT.eyebrow}</p>
          <h2 className="facilities__headline">
            {FACILITIES_CONTENT.headlineLines.map((line, i) => (
              <span className="facilities__headline-mask" key={line}>
                <span
                  className="facilities__headline-line"
                  ref={(el) => (lineRefs.current[i] = el)}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="facilities__intro" ref={introRef}>
            {FACILITIES_CONTENT.intro}
          </p>
        </div>

        <div className="facilities__grid">
          {FACILITIES_CONTENT.zones.map((zone, i) => (
            <div
              className={
                zone.featured ? 'facilities__tile facilities__tile--featured' : 'facilities__tile'
              }
              key={zone.id}
            >
              <div className="facilities__tile-mask" ref={(el) => (maskRefs.current[i] = el)}>
                <div
                  className="facilities__tile-parallax"
                  ref={(el) => (parallaxRefs.current[i] = el)}
                >
                  <img
                    src={zone.image.src}
                    alt={zone.image.alt}
                    className="facilities__tile-image"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="facilities__tile-scrim" />
              </div>
              <div className="facilities__tile-body">
                <h3 className="facilities__tile-label">{zone.label}</h3>
                <p className="facilities__tile-copy">{zone.copy}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
