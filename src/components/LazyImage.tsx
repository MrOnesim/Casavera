import { useEffect, useRef, useState } from 'react';

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  placeholder?: string;
  sizes?: string;
  priority?: boolean; // For above-the-fold images
  onLoad?: () => void;
  onError?: () => void;
}

/**
 * LazyImage component using IntersectionObserver for efficient image loading.
 * - Supports priority loading for above-the-fold images
 * - Provides smooth blur-up placeholder effect using a tiny base64 placeholder
 * - Handles loading states and errors gracefully
 * - Uses native lazy loading as fallback
 */
export function LazyImage({
  src,
  alt,
  className = '',
  placeholder,
  sizes,
  priority = false,
  onLoad,
  onError,
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // IntersectionObserver for lazy loading - observe the container, not the img
  useEffect(() => {
    if (priority || isInView) return;

    const container = containerRef.current;
    if (!container) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observerRef.current?.disconnect();
          }
        });
      },
      {
        rootMargin: '100px', // Start loading 100px before entering viewport
        threshold: 0.01,
      }
    );

    observerRef.current.observe(container);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [priority, isInView]);

  const handleLoad = () => {
    setIsLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setHasError(true);
    onError?.();
  };

  // Use provided placeholder or a tiny transparent base64 SVG as placeholder
  // This avoids loading the full image as a blurred placeholder
  const placeholderSrc = placeholder || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"%3E%3Crect fill="%23F6F6F4" width="20" height="20"/%3E%3C/svg%3E';

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`} style={{ position: 'relative' }}>
      {/* Blur-up placeholder - shows a tiny base64 SVG stretched and blurred */}
      {!isLoaded && !hasError && (
        <img
          src={placeholderSrc}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          } blur-[20px]`}
          style={{ filter: 'blur(20px)' }}
        />
      )}

      {/* Actual image - fades in when loaded */}
      {isInView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          sizes={sizes}
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full object-cover transition-opacity duration-700 ease-out ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Fallback for when image fails to load */}
      {hasError && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#F6F6F4] px-6 text-center">
          <span className="font-serif-display text-xl text-[#141413]">{alt}</span>
        </div>
      )}
    </div>
  );
}

/**
 * Picture element wrapper for responsive images with multiple sources
 */
interface ResponsiveImageProps {
  sources: {
    srcSet: string;
    type?: string;
    media?: string;
  }[];
  src: string; // Fallback src
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function ResponsiveImage({
  sources,
  src,
  alt,
  className = '',
  sizes,
  priority = false,
}: ResponsiveImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(priority);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (priority || isInView) return;

    const container = containerRef.current;
    if (!container) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observerRef.current?.disconnect();
          }
        });
      },
      {
        rootMargin: '100px',
        threshold: 0.01,
      }
    );

    observerRef.current.observe(container);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [priority, isInView]);

  const handleLoad = () => setIsLoaded(true);
  const handleError = () => setHasError(true);

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`} style={{ position: 'relative' }}>
      {/* Placeholder - solid color with blur, no image loading */}
      {!isLoaded && !hasError && (
        <div
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          } blur-[20px}`}
          style={{ filter: 'blur(20px)', backgroundColor: '#F6F6F4' }}
        />
      )}

      {isInView && (
        <picture>
          {sources.map((source, index) => (
            <source key={index} srcSet={source.srcSet} type={source.type} media={source.media} />
          ))}
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            sizes={sizes}
            onLoad={handleLoad}
            onError={handleError}
            className={`w-full h-full object-cover transition-opacity duration-700 ease-out ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </picture>
      )}

      {hasError && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#F6F6F4] px-6 text-center">
          <span className="font-serif-display text-xl text-[#141413]">{alt}</span>
        </div>
      )}
    </div>
  );
}