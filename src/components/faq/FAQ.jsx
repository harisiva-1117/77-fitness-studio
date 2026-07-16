import { useEffect, useRef, useState } from 'react';
import { HiChevronDown } from 'react-icons/hi2';
import { FAQ_CONTENT } from '../../data/faqContent';
import { initFaqReveal } from '../../animations/faqAnimations';
import './FAQ.css';

export default function FAQ() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const introRef = useRef(null);
  const itemRefs = useRef([]);
  const [openId, setOpenId] = useState(FAQ_CONTENT.items[0]?.id ?? null);

  useEffect(() => {
    initFaqReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      intro: introRef.current,
      items: itemRefs.current,
    });
  }, []);

  const toggleItem = (id) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section className="faq" id="faq" ref={sectionRef}>
      <div className="faq__inner">
        <div className="faq__header">
          <p className="eyebrow">{FAQ_CONTENT.eyebrow}</p>
          <h2 className="faq__headline">
            {FAQ_CONTENT.headlineLines.map((line, i) => (
              <span className="faq__headline-mask" key={line}>
                <span className="faq__headline-line" ref={(el) => (lineRefs.current[i] = el)}>
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="faq__intro" ref={introRef}>
            {FAQ_CONTENT.intro}
          </p>
        </div>

        <div className="faq__list">
          {FAQ_CONTENT.items.map((item, i) => {
            const isOpen = openId === item.id;
            const buttonId = `faq-question-${item.id}`;
            const panelId = `faq-answer-${item.id}`;

            return (
              <div
                className={isOpen ? 'faq__item faq__item--open' : 'faq__item'}
                key={item.id}
                ref={(el) => (itemRefs.current[i] = el)}
              >
                <h3 className="faq__item-heading">
                  <button
                    type="button"
                    id={buttonId}
                    className="faq__question"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                  >
                    <span>{item.question}</span>
                    <HiChevronDown className="faq__chevron" aria-hidden="true" />
                  </button>
                </h3>

                <div className="faq__answer-wrap">
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="faq__answer-inner"
                  >
                    <p className="faq__answer">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
