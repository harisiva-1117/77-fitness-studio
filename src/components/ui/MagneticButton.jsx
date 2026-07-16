import { forwardRef } from 'react';
import { useMagnetic } from '../../hooks/useMagnetic';
import './MagneticButton.css';

function mergeRefs(...refs) {
  return (node) => {
    refs.forEach((ref) => {
      if (!ref) return;
      if (typeof ref === 'function') ref(node);
      else ref.current = node;
    });
  };
}

/**
 * Brand CTA button used across the site (nav, hero, membership...).
 * `as="a"` renders an anchor with the same look; any extra props
 * (href, onClick, target) pass straight through.
 */
const MagneticButton = forwardRef(function MagneticButton(
  { as: Component = 'button', children, className = '', strength = 0.35, ...rest },
  forwardedRef
) {
  const magneticRef = useMagnetic({ strength });

  return (
    <Component
      ref={mergeRefs(magneticRef, forwardedRef)}
      type={Component === 'button' ? 'button' : undefined}
      className={`magnetic-btn ${className}`.trim()}
      {...rest}
    >
      <span className="magnetic-btn__label">{children}</span>
    </Component>
  );
});

export default MagneticButton;
