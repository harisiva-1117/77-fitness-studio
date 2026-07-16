import { useEffect, useRef } from 'react';
import { HiStar } from 'react-icons/hi2';
import { TESTIMONIALS_CONTENT } from '../../data/testimonialsContent';
import { initTestimonialsReveal } from '../../animations/testimonialsAnimations';
import './Testimonials.css';

const RATING = 5;

export default function Testimonials() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const introRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    initTestimonialsReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      intro: introRef.current,
      cards: cardRefs.current,
    });
  }, []);

  return (
    <section className="testimonials" id="testimonials" ref={sectionRef}>
      <div className="testimonials__inner">
        <div className="testimonials__header">
          <p className="eyebrow">{TESTIMONIALS_CONTENT.eyebrow}</p>
          <h2 className="testimonials__headline">
            {TESTIMONIALS_CONTENT.headlineLines.map((line, i) => (
              <span className="testimonials__headline-mask" key={line}>
                <span
                  className="testimonials__headline-line"
                  ref={(el) => (lineRefs.current[i] = el)}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="testimonials__intro" ref={introRef}>
            {TESTIMONIALS_CONTENT.intro}
          </p>
        </div>

        <div className="testimonials__grid">
          {TESTIMONIALS_CONTENT.quotes.map((item, i) => (
            <figure
              className="testimonials__card"
              key={item.id}
              ref={(el) => (cardRefs.current[i] = el)}
            >
              <span className="testimonials__mark" aria-hidden="true">
                &rdquo;
              </span>

              <div className="testimonials__stars" aria-label={`${RATING} out of 5 stars`}>
                {Array.from({ length: RATING }).map((_, starIndex) => (
                  <HiStar key={starIndex} aria-hidden="true" />
                ))}
              </div>

              <blockquote className="testimonials__quote">{item.quote}</blockquote>

              <figcaption className="testimonials__author">
                <span className="testimonials__avatar" aria-hidden="true">
                  {item.initials}
                </span>
                <span>
                  <span className="testimonials__name">{item.name}</span>
                  <span className="testimonials__role">{item.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="testimonials__disclaimer">{TESTIMONIALS_CONTENT.disclaimer}</p>
      </div>
    </section>
  );
}
