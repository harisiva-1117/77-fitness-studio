import { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, A11y } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { HiArrowLongLeft, HiArrowLongRight } from 'react-icons/hi2';
import { PROGRAMS_CONTENT } from '../../data/programsContent';
import { initProgramsReveal } from '../../animations/programsAnimations';
import { getPrograms } from '../../services/programService';
import './Programs.css';

function normalizeProgram(item, index) {
  const fallback = PROGRAMS_CONTENT.items[index % PROGRAMS_CONTENT.items.length];
  return {
    id: item.id || `program-${index}`,
    title: item.name || item.title || fallback.title,
    meta: item.duration || item.meta || fallback.meta,
    copy: item.description || item.copy || fallback.copy,
    image: item.image_url ? { src: item.image_url, alt: item.name || 'Gym program' } : (item.image || fallback.image),
    treatment: item.treatment || fallback.treatment,
  };
}

export default function Programs() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const introRef = useRef(null);
  const navControlsRef = useRef(null);
  const cardRefs = useRef([]);
  const swiperRef = useRef(null);
  const [items, setItems] = useState(PROGRAMS_CONTENT.items);
  const [loadState, setLoadState] = useState('loading');

  useEffect(() => {
    initProgramsReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      intro: introRef.current,
      navControls: navControlsRef.current,
      cards: cardRefs.current,
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    getPrograms()
      .then((data) => {
        if (!mounted) return;
        if (Array.isArray(data) && data.length > 0) {
          setItems(data.map(normalizeProgram));
          setLoadState('ready');
        } else {
          setLoadState('empty');
        }
      })
      .catch(() => {
        if (mounted) setLoadState('error');
      });
    return () => { mounted = false; };
  }, []);

  return (
    <section className="programs" id="programs" ref={sectionRef}>
      <div className="programs__inner">
        <div className="programs__header">
          <div className="programs__heading">
            <p className="eyebrow">{PROGRAMS_CONTENT.eyebrow}</p>
            <h2 className="programs__headline">
              {PROGRAMS_CONTENT.headlineLines.map((line, i) => (
                <span className="programs__headline-mask" key={line}>
                  <span
                    className="programs__headline-line"
                    ref={(el) => (lineRefs.current[i] = el)}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h2>
            <p className="programs__intro" ref={introRef}>
              {PROGRAMS_CONTENT.intro}
            </p>
          </div>

          <div className="programs__nav" ref={navControlsRef}>
            <button
              type="button"
              className="programs__nav-btn"
              aria-label="Previous program"
              onClick={() => swiperRef.current?.slidePrev()}
            >
              <HiArrowLongLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              className="programs__nav-btn"
              aria-label="Next program"
              onClick={() => swiperRef.current?.slideNext()}
            >
              <HiArrowLongRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <Swiper
          modules={[Navigation, A11y]}
          onSwiper={(instance) => (swiperRef.current = instance)}
          spaceBetween={24}
          slidesPerView={1.1}
          breakpoints={{
            640: { slidesPerView: 1.4, spaceBetween: 28 },
            900: { slidesPerView: 2.1, spaceBetween: 32 },
            1280: { slidesPerView: 2.6, spaceBetween: 32 },
          }}
          a11y={{ enabled: true }}
          className="programs__swiper"
        >
          {items.map((item, i) => (
            <SwiperSlide key={item.id}>
              <article className="programs__card" ref={(el) => (cardRefs.current[i] = el)}>
                <div className="programs__card-media">
                  <img
                    src={item.image.src}
                    alt={item.image.alt}
                    className={
                      item.treatment === 'duotone'
                        ? 'programs__card-image programs__card-image--treated'
                        : 'programs__card-image'
                    }
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="programs__card-scrim" />
                </div>
                <div className="programs__card-body">
                  <span className="programs__card-meta">{item.meta}</span>
                  <h3 className="programs__card-title">{item.title}</h3>
                  <p className="programs__card-copy">{item.copy}</p>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>

        {loadState !== 'ready' ? (
          <p className="programs__status" role="status">
            {loadState === 'loading'
              ? 'Loading live program details…'
              : loadState === 'empty'
                ? 'New programs will appear here once published.'
                : 'Live program data is unavailable; showing configured programs.'}
          </p>
        ) : null}
      </div>
    </section>
  );
}
