import { useEffect, useRef } from 'react';
import { GALLERY_CONTENT } from '../../data/galleryContent';
import { initGalleryReveal } from '../../animations/galleryAnimations';
import './Gallery.css';

export default function Gallery() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const introRef = useRef(null);
  const tileRefs = useRef([]);

  useEffect(() => {
    initGalleryReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      intro: introRef.current,
      tiles: tileRefs.current,
    });
  }, []);

  return (
    <section className="gallery" id="gallery" ref={sectionRef}>
      <div className="gallery__inner">
        <div className="gallery__header">
          <p className="eyebrow">{GALLERY_CONTENT.eyebrow}</p>
          <h2 className="gallery__headline">
            {GALLERY_CONTENT.headlineLines.map((line, i) => (
              <span className="gallery__headline-mask" key={line}>
                <span className="gallery__headline-line" ref={(el) => (lineRefs.current[i] = el)}>
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="gallery__intro" ref={introRef}>
            {GALLERY_CONTENT.intro}
          </p>
        </div>

        <div className="gallery__grid">
          {GALLERY_CONTENT.tiles.map((tile, i) => (
            <div
              className={
                tile.variant
                  ? `gallery__tile gallery__tile--${tile.variant}`
                  : 'gallery__tile'
              }
              key={tile.id}
              ref={(el) => (tileRefs.current[i] = el)}
            >
              <img
                src={tile.image.src}
                alt={tile.image.alt}
                className={
                  tile.treatment === 'duotone'
                    ? 'gallery__tile-image gallery__tile-image--treated'
                    : 'gallery__tile-image'
                }
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
