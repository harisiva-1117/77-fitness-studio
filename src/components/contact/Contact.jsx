import { useEffect, useRef, useState } from 'react';
import { HiOutlineMapPin, HiOutlineClock, HiOutlinePhone, HiOutlineEnvelope } from 'react-icons/hi2';
import { CONTACT_CONTENT } from '../../data/contactContent';
import { MEMBERSHIP_CONTENT } from '../../data/membershipContent';
import { initContactReveal } from '../../animations/contactAnimations';
import MagneticButton from '../ui/MagneticButton';
import { submitContactMessage } from '../../services/contactService';
import { submitMembershipEnquiry, getMemberships } from '../../services/membershipService';
import './Contact.css';

const INFO_ICONS = {
  address: HiOutlineMapPin,
  hours: HiOutlineClock,
  phone: HiOutlinePhone,
  email: HiOutlineEnvelope,
};

const INITIAL_FORM = { name: '', email: '', phone: '', plan: '', message: '' };

export default function Contact() {
  const sectionRef = useRef(null);
  const lineRefs = useRef([]);
  const bodyRef = useRef(null);
  const mediaMaskRef = useRef(null);
  const mediaImageRef = useRef(null);
  const infoItemRefs = useRef([]);
  const formFieldRefs = useRef([]);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [planOptions, setPlanOptions] = useState(() =>
    MEMBERSHIP_CONTENT.tiers.map((tier) => ({ id: tier.id, name: tier.name }))
  );
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'submitted' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let mounted = true;
    getMemberships()
      .then((plans) => {
        if (mounted && Array.isArray(plans) && plans.length > 0) {
          setPlanOptions(plans.map((plan) => ({ id: plan.id, name: plan.name })));
        }
      })
      .catch(() => {
        // Keep the configured fallback plan list if the API is unavailable.
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const onSelectPlan = (event) => {
      const planId = event.detail?.planId || '';
      setFormData((prev) => ({ ...prev, plan: planId }));
    };
    window.addEventListener('harisiva77:select-plan', onSelectPlan);
    return () => window.removeEventListener('harisiva77:select-plan', onSelectPlan);
  }, []);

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
    if (status === 'error') {
      setStatus('idle');
      setErrorMessage('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');

    try {
      if (formData.plan) {
        await submitMembershipEnquiry({
          full_name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || null,
          membership_plan_id: formData.plan,
          message: formData.message.trim(),
        });
      } else {
        await submitContactMessage({
          full_name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || null,
          subject: 'Website contact form',
          message: formData.message.trim(),
        });
      }
      setStatus('submitted');
      setFormData(INITIAL_FORM);
    } catch (error) {
      setStatus('error');
      setErrorMessage(error?.message || CONTACT_CONTENT.form.errorBody);
    }
  };

  const { fields } = CONTACT_CONTENT.form;
  const fieldKeys = Object.keys(fields);

  return (
    <section className="contact" id="contact" ref={sectionRef}>
      <div className="contact__grid">
        <div className="contact__media">
          <div className="contact__media-mask" ref={mediaMaskRef}>
            <img
              src={CONTACT_CONTENT.image.src}
              alt={CONTACT_CONTENT.image.alt}
              className="contact__media-image"
              ref={mediaImageRef}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="contact__info">
            {CONTACT_CONTENT.info.map((item, i) => {
              const Icon = INFO_ICONS[item.icon];
              return (
                <div
                  className="contact__info-item"
                  key={item.id}
                  ref={(el) => (infoItemRefs.current[i] = el)}
                >
                  <Icon aria-hidden="true" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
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
            <form className="contact__form" onSubmit={handleSubmit}>
              {status === 'error' && (
                <div className="contact__error" role="alert">
                  <h3>{CONTACT_CONTENT.form.errorTitle}</h3>
                  <p>{errorMessage || CONTACT_CONTENT.form.errorBody}</p>
                </div>
              )}
              {fieldKeys.map((key, i) => {
                const field = fields[key];
                const isTextarea = field.type === 'textarea';
                const isSelect = field.type === 'select';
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
                    ) : isSelect ? (
                      <select
                        id={`contact-${key}`}
                        name={key}
                        value={formData[key]}
                        onChange={handleChange}
                      >
                        <option value="">General enquiry</option>
                        {formData.plan && !planOptions.some((plan) => plan.id === formData.plan) ? (
                          <option value={formData.plan}>Selected membership plan</option>
                        ) : null}
                        {planOptions.map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {plan.name}
                          </option>
                        ))}
                      </select>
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
                <MagneticButton type="submit" strength={0.2} className="contact__submit" disabled={status === 'submitting'}>
                  {status === 'submitting' ? CONTACT_CONTENT.form.submittingLabel : CONTACT_CONTENT.form.submitLabel}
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
