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
 * - Provides blur-up placeholder effect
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
  const observerRef = useRef<IntersectionObserver | null>(null);

  // IntersectionObserver for lazy loading
  useEffect(() => {
    if (priority || isInView) return;

    const imgElement = imgRef.current;
    if (!imgElement) return;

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

    observerRef.current.observe(imgElement);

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

  // Generate a low-quality placeholder if not provided
  const placeholderSrc = placeholder || src;

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ position: 'relative' }}>
      {/* Blur-up placeholder */}
      {!isLoaded && !hasError && (
        <img
          src={placeholderSrc}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          } ${isInView ? 'blur-md' : 'blur-[20px]'}`}
          style={{ filter: isLoaded ? 'none' : 'blur(20px)' }}
        />
      )}

      {/* Actual image */}
      {isInView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          sizes={sizes}
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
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
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (priority || isInView) return;

    const imgElement = imgRef.current;
    if (!imgElement) return;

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

    observerRef.current.observe(imgElement);

    return () => {
      observerRef.current?.disconnect();
    };
  }, [priority, isInView]);

  const handleLoad = () => setIsLoaded(true);
  const handleError = () => setHasError(true);

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ position: 'relative' }}>
      {!isLoaded && !hasError && (
        <div
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            isLoaded ? 'opacity-0' : 'opacity-100'
          } ${isInView ? 'blur-md' : 'blur-[20px]'}`}
          style={{ filter: isLoaded ? 'none' : 'blur(20px)', backgroundColor: '#F6F6F4' }}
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
            className={`w-full h-full object-cover transition-opacity duration-500 ${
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