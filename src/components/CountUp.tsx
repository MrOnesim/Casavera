import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  /** The number to count up to */
  end: number;
  /** Starting number (default: 0) */
  start?: number;
  /** Duration of animation in milliseconds (default: 2000) */
  duration?: number;
  /** Delay before starting animation in milliseconds (default: 0) */
  delay?: number;
  /** Format the number (default: adds commas for thousands) */
  format?: (value: number) => string;
  /** Suffix to append (e.g., '+') */
  suffix?: string;
  /** Prefix to prepend (e.g., '€') */
  prefix?: string;
  /** Additional className for the number element */
  className?: string;
  /** Whether to animate on scroll (default: true) */
  animateOnScroll?: boolean;
  /** Root margin for intersection observer (default: '0px 0px -10% 0px') */
  rootMargin?: string;
  /** Threshold for intersection observer (default: 0.1) */
  threshold?: number;
}

const defaultFormat = (value: number) => value.toLocaleString();

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Animates a number from `start` to `end` once it enters the viewport.
 * The final value is always shown: it is never reset to `start` after the
 * animation, and it re-animates only when `end` or `start` changes.
 */
export function CountUp({
  end,
  start = 0,
  duration = 2000,
  delay = 0,
  format = defaultFormat,
  suffix = '',
  prefix = '',
  className = '',
  animateOnScroll = true,
  rootMargin = '0px 0px -10% 0px',
  threshold = 0.1,
}: CountUpProps) {
  const [count, setCount] = useState(end);
  const [isVisible, setIsVisible] = useState(!animateOnScroll);
  const elementRef = useRef<HTMLSpanElement>(null);

  // Step 1: detect when the element is on screen (one-shot).
  useEffect(() => {
    if (!animateOnScroll || isVisible) return;
    const el = elementRef.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          io.disconnect();
        }
      },
      { rootMargin, threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [animateOnScroll, isVisible, rootMargin, threshold]);

  // Step 2: run the animation once visible; always end on the exact target value.
  useEffect(() => {
    if (!isVisible) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(end);
      return;
    }

    let frame: number | null = null;
    const startTime = performance.now() + delay;
    setCount(start);

    const tick = (now: number) => {
      const progress = Math.min(Math.max(now - startTime, 0) / duration, 1);
      setCount(progress >= 1 ? end : Math.floor(start + (end - start) * easeOutCubic(progress)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [isVisible, start, end, duration, delay]);

  return (
    <span ref={elementRef} className={`count-up ${className}`} aria-live="polite" aria-atomic="true">
      {prefix}
      {format(count)}
      {suffix}
    </span>
  );
}

export default CountUp;
