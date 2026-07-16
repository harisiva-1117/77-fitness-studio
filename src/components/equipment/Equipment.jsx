import { useEffect, useRef } from 'react';
import {
  HiOutlineCube,
  HiOutlineHeart,
  HiOutlineAdjustmentsHorizontal,
  HiOutlineFire,
} from 'react-icons/hi2';
import { EQUIPMENT_CONTENT } from '../../data/equipmentContent';
import { initEquipmentReveal, initEquipmentParallax } from '../../animations/equipmentAnimations';
import './Equipment.css';

const SPEC_ICONS = {
  'free-weights': HiOutlineCube,
  cardio: HiOutlineHeart,
  machines: HiOutlineAdjustmentsHorizontal,
  functional: HiOutlineFire,
};

export default function Equipment() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const introRef = useRef(null);
  const bannerImageRef = useRef(null);
  const specsContainerRef = useRef(null);
  const specCardRefs = useRef([]);

  useEffect(() => {
    initEquipmentReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      intro: introRef.current,
      specsContainer: specsContainerRef.current,
      specCards: specCardRefs.current,
    });

    const cleanup = initEquipmentParallax(sectionRef.current, bannerImageRef.current);
    return cleanup;
  }, []);

  return (
    <section className="equipment" id="equipment" ref={sectionRef}>
      <div className="equipment__banner">
        <img
          ref={bannerImageRef}
          src={EQUIPMENT_CONTENT.image.src}
          alt={EQUIPMENT_CONTENT.image.alt}
          className="equipment__banner-image"
          loading="lazy"
          decoding="async"
        />
        <div className="equipment__banner-scrim" />

        <div className="equipment__banner-content">
          <p className="eyebrow">{EQUIPMENT_CONTENT.eyebrow}</p>
          <h2 className="equipment__headline">
            {EQUIPMENT_CONTENT.headlineLines.map((line, i) => (
              <span className="equipment__headline-mask" key={line}>
                <span
                  className="equipment__headline-line"
                  ref={(el) => (lineRefs.current[i] = el)}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="equipment__intro" ref={introRef}>
            {EQUIPMENT_CONTENT.intro}
          </p>
        </div>
      </div>

      <div className="equipment__specs" ref={specsContainerRef}>
        {EQUIPMENT_CONTENT.specs.map((spec, i) => {
          const Icon = SPEC_ICONS[spec.id];
          return (
            <div
              className="equipment__spec"
              key={spec.id}
              ref={(el) => (specCardRefs.current[i] = el)}
            >
              <Icon className="equipment__spec-icon" aria-hidden="true" />
              <h3 className="equipment__spec-label">{spec.label}</h3>
              <p className="equipment__spec-copy">{spec.copy}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
