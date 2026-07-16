import { useEffect, useRef } from 'react';
import { PERSONAL_TRAINING_CONTENT } from '../../data/personalTrainingContent';
import {
  initPersonalTrainingReveal,
  initPersonalTrainingParallax,
} from '../../animations/personalTrainingAnimations';
import './PersonalTraining.css';

export default function PersonalTraining() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const bodyRef = useRef(null);
  const badgeRef = useRef(null);
  const mediaMaskRef = useRef(null);
  const mediaImageRef = useRef(null);
  const stepRefs = useRef([]);

  useEffect(() => {
    initPersonalTrainingReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      body: bodyRef.current,
      badge: badgeRef.current,
      mediaMask: mediaMaskRef.current,
      mediaImage: mediaImageRef.current,
      steps: stepRefs.current,
    });

    const cleanup = initPersonalTrainingParallax(sectionRef.current, mediaImageRef.current);
    return cleanup;
  }, []);

  return (
    <section className="pt" id="personal-training" ref={sectionRef}>
      <div className="pt__grid">
        <div className="pt__media">
          <div className="pt__media-mask" ref={mediaMaskRef}>
            <img
              ref={mediaImageRef}
              src={PERSONAL_TRAINING_CONTENT.image.src}
              alt={PERSONAL_TRAINING_CONTENT.image.alt}
              className="pt__media-image"
              loading="lazy"
              decoding="async"
            />
          </div>
          <span className="pt__badge" ref={badgeRef}>
            {PERSONAL_TRAINING_CONTENT.badge}
          </span>
        </div>

        <div className="pt__content">
          <p className="eyebrow">{PERSONAL_TRAINING_CONTENT.eyebrow}</p>

          <h2 className="pt__headline">
            {PERSONAL_TRAINING_CONTENT.headlineLines.map((line, i) => (
              <span className="pt__headline-mask" key={line}>
                <span className="pt__headline-line" ref={(el) => (lineRefs.current[i] = el)}>
                  {line}
                </span>
              </span>
            ))}
          </h2>

          <p className="pt__body" ref={bodyRef}>
            {PERSONAL_TRAINING_CONTENT.body}
          </p>

          <ol className="pt__steps">
            {PERSONAL_TRAINING_CONTENT.steps.map((step, i) => (
              <li className="pt__step" key={step.id} ref={(el) => (stepRefs.current[i] = el)}>
                <span className="pt__step-number numeral" aria-hidden="true">
                  {step.number}
                </span>
                <div>
                  <h3 className="pt__step-title">{step.title}</h3>
                  <p className="pt__step-copy">{step.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
