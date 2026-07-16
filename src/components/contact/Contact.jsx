import { useEffect, useRef, useState } from 'react';
import { HiOutlineMapPin, HiOutlineClock, HiOutlinePhone, HiOutlineEnvelope } from 'react-icons/hi2';
import { CONTACT_CONTENT } from '../../data/contactContent';
import { initContactReveal } from '../../animations/contactAnimations';
import MagneticButton from '../ui/MagneticButton';
import './Contact.css';

const INFO_ICONS = {
  address: HiOutlineMapPin,
  hours: HiOutlineClock,
  phone: HiOutlinePhone,
  email: HiOutlineEnvelope,
};

const INITIAL_FORM = { name: '', email: '', phone: '', message: '' };

export default function Contact() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const bodyRef = useRef(null);
  const mediaMaskRef = useRef(null);
  const mediaImageRef = useRef(null);
  const infoItemRefs = useRef([]);
  const formFieldRefs = useRef([]);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitted'

  useEffect(() => {
    initContactReveal({
      section: sectionRef.current,
      headlineLines: lineRefs.current,
      body: bodyRef.current,
      mediaMask: mediaMaskRef.current,
      mediaImage: mediaImageRef.current,
      infoItems: infoItemRefs.current,
      formFields: formFieldRefs.current,
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // No backend is wired up yet — see the disclaimer in contactContent.js.
  // This only manages client-side UI state (validation + a success view).
  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus('submitted');
  };

  const { fields } = CONTACT_CONTENT.form;
  const fieldKeys = Object.keys(fields);

  return (
    <section className="contact" id="contact" ref={sectionRef}>
      <div className="contact__grid">
        <div className="contact__media">
          <div className="contact__media-mask" ref={mediaMaskRef}>
            <img
              ref={mediaImageRef}
              src={CONTACT_CONTENT.image.src}
              alt={CONTACT_CONTENT.image.alt}
              className="contact__media-image"
              loading="lazy"
              decoding="async"
            />
            <div className="contact__media-scrim" />
          </div>

          <ul className="contact__info">
            {CONTACT_CONTENT.info.map((item, i) => {
              const Icon = INFO_ICONS[item.icon];
              return (
                <li key={item.id} ref={(el) => (infoItemRefs.current[i] = el)}>
                  <Icon aria-hidden="true" />
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="contact__content">
          <p className="eyebrow">{CONTACT_CONTENT.eyebrow}</p>

          <h2 className="contact__headline">
            {CONTACT_CONTENT.headlineLines.map((line, i) => (
              <span className="contact__headline-mask" key={line}>
                <span className="contact__headline-line" ref={(el) => (lineRefs.current[i] = el)}>
                  {line}
                </span>
              </span>
            ))}
          </h2>

          <p className="contact__body" ref={bodyRef}>
            {CONTACT_CONTENT.body}
          </p>

          {status === 'submitted' ? (
            <div className="contact__success" role="status">
              <h3>{CONTACT_CONTENT.form.successTitle}</h3>
              <p>{CONTACT_CONTENT.form.successBody}</p>
            </div>
          ) : (
            <form className="contact__form" onSubmit={handleSubmit} noValidate>
              {fieldKeys.map((key, i) => {
                const field = fields[key];
                const isTextarea = field.type === 'textarea';
                const isRequired = field.required !== false;

                return (
                  <div
                    className="contact__field"
                    key={key}
                    ref={(el) => (formFieldRefs.current[i] = el)}
                  >
                    <label htmlFor={`contact-${key}`}>{field.label}</label>
                    {isTextarea ? (
                      <textarea
                        id={`contact-${key}`}
                        name={key}
                        rows={4}
                        required={isRequired}
                        value={formData[key]}
                        onChange={handleChange}
                      />
                    ) : (
                      <input
                        id={`contact-${key}`}
                        name={key}
                        type={field.type}
                        autoComplete={field.autoComplete}
                        required={isRequired}
                        value={formData[key]}
                        onChange={handleChange}
                      />
                    )}
                  </div>
                );
              })}

              <div ref={(el) => (formFieldRefs.current[fieldKeys.length] = el)}>
                <MagneticButton type="submit" strength={0.2} className="contact__submit">
                  {CONTACT_CONTENT.form.submitLabel}
                </MagneticButton>
              </div>
            </form>
          )}
        </div>
      </div>

      <p className="contact__disclaimer">{CONTACT_CONTENT.disclaimer}</p>
    </section>
  );
}
