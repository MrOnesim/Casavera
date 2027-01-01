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

/**
 * CountUp component that animates a number from start to end when it enters the viewport.
 * Uses IntersectionObserver for scroll-triggered animation with reduced-motion support.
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
  const [count, setCount] = useState(start);
  const [isVisible, setIsVisible] = useState(!animateOnScroll);
  const [hasAnimated, setHasAnimated] = useState(false);
  const elementRef = useRef<HTMLSpanElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const previousValuesRef = useRef({ start, end, animateOnScroll });

  // Easing function for smooth animation (ease-out cubic)
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

  useEffect(() => {
    if (!animateOnScroll) {
      setIsVisible(true);
      return;
    }
    if (hasAnimated) return;

    const el = elementRef.current;
    if (!el) return;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    if (!('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setIsVisible(true);
            setHasAnimated(true);
            io.disconnect();
          }
        });
      },
      { rootMargin, threshold }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [animateOnScroll, hasAnimated, rootMargin, threshold]);

  useEffect(() => {
    if (!isVisible || hasAnimated) return;

    const startTime = performance.now() + delay;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;

      if (elapsed < 0) {
        animationFrameRef.current = requestAnimationFrame(animate);
        return;
      }

      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutCubic(progress);
      const currentValue = start + (end - start) * easedProgress;

      setCount(Math.floor(currentValue));

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        setCount(end);
        setHasAnimated(true);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isVisible, start, end, duration, delay, hasAnimated]);

  // Reset only when the target values change, never when the animation completes.
  useEffect(() => {
    const previous = previousValuesRef.current;
    if (
      previous.start === start &&
      previous.end === end &&
      previous.animateOnScroll === animateOnScroll
    ) {
      return;
    }

    previousValuesRef.current = { start, end, animateOnScroll };
    setCount(start);
    setHasAnimated(false);
    setIsVisible((visible) => !animateOnScroll || visible);
  }, [animateOnScroll, end, isVisible, start]);

  return (
    <span
      ref={elementRef}
      className={`count-up ${className}`}
      aria-live="polite"
      aria-atomic="true"
    >
      {prefix}{format(count)}{suffix}
    </span>
  );
}

export default CountUp;