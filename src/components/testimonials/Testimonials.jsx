import { useEffect, useRef, useState } from 'react';
import { HiStar } from 'react-icons/hi2';
import { TESTIMONIALS_CONTENT } from '../../data/testimonialsContent';
import { initTestimonialsReveal } from '../../animations/testimonialsAnimations';
import { getTestimonials } from '../../services/testimonialService';
import './Testimonials.css';

const RATING = 5;

function normalizeTestimonial(item, index) {
  const name = item.customer_name || item.name || `Member ${index + 1}`;
  const initials = name.split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  return {
    id: item.id || `testimonial-${index}`,
    name,
    role: item.role || 'Member',
    initials: item.initials || initials,
    quote: item.review || item.quote || '',
    rating: Math.max(1, Math.min(5, Number(item.rating || RATING))),
  };
}

export default function Testimonials() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const introRef = useRef(null);
  const cardRefs = useRef([]);
  const [quotes, setQuotes] = useState(TESTIMONIALS_CONTENT.quotes);
  const [statusNote, setStatusNote] = useState('Loading member reviews…');

  useEffect(() => {
    initTestimonialsReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      intro: introRef.current,
      cards: cardRefs.current,
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    getTestimonials()
      .then((data) => {
        if (!mounted) return;
        if (Array.isArray(data) && data.length > 0) {
          setQuotes(data.map(normalizeTestimonial));
          setStatusNote('');
        } else if (Array.isArray(data) && data.length === 0) {
          // Keep local fallback so the section is never empty; admin can publish real ones.
          setStatusNote('Published testimonials will appear here once added.');
        }
      })
      .catch(() => {
        if (!mounted) return;
        setStatusNote('Live member reviews are unavailable; showing illustrative placeholders.');
      });
    return () => { mounted = false; };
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
          {quotes.map((item, i) => (
            <figure
              className="testimonials__card"
              key={item.id}
              ref={(el) => (cardRefs.current[i] = el)}
            >
              <span className="testimonials__mark" aria-hidden="true">
                &rdquo;
              </span>

              <div className="testimonials__stars" aria-label={`${item.rating || RATING} out of 5 stars`}>
                {Array.from({ length: item.rating || RATING }).map((_, starIndex) => (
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

        <p className="testimonials__disclaimer">{statusNote || TESTIMONIALS_CONTENT.disclaimer}</p>
      </div>
    </section>
  );
}
