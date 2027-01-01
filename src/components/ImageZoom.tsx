import { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize, Minimize, X, ZoomIn, ZoomOut } from 'lucide-react';

interface ImageZoomProps {
  src: string;
  alt: string;
}

export function ImageZoom({ src, alt }: ImageZoomProps) {
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (!zoomed) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setScale((prev) => Math.min(Math.max(1, prev + delta), 4));
    },
    [zoomed]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!zoomed || !containerRef.current || !imgRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setPosition({ x, y });
    },
    [zoomed]
  );

  useEffect(() => {
    if (containerRef.current && zoomed) {
      containerRef.current.addEventListener('wheel', handleWheel as EventListener, { passive: false });
    }
    return () => {
      if (containerRef.current) {
        containerRef.current.removeEventListener('wheel', handleWheel as EventListener);
      }
    };
  }, [zoomed, handleWheel]);

  useEffect(() => {
    setZoomed(false);
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, [src]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <>
      {/* Thumbnail with zoom trigger */}
      <div className="relative group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]" role="button" tabIndex={0} aria-label={`Ampliar imagen: ${alt}`} onClick={() => setOpen(true)} onKeyDown={(e) => e.key === 'Enter' && setOpen(true)}>
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="bg-white/90 p-2 rounded shadow-md">
            <Maximize className="w-4 h-4 text-[#141413]" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Lightbox dialog: only mounted while open so closed dialog styles cannot cover the page */}
      {open && (
        <dialog
          open
          onCancel={(e) => {
            e.preventDefault();
            setOpen(false);
          }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
          className="fixed inset-0 z-[100] m-0 h-full max-h-none w-full max-w-none border-0 bg-black/90 flex items-center justify-center p-4 sm:p-6 md:p-8"
        >
        <div className="relative flex flex-col items-center justify-center w-full max-h-full">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar imagen ampliada"
            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div
            ref={containerRef}
            className="relative w-full max-w-full max-h-[85vh] overflow-hidden bg-black cursor-crosshair"
            onMouseMove={handleMouseMove}
            onClick={() => setZoomed((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false);
              if (e.key === 'Enter') setZoomed((prev) => !prev);
            }}
            tabIndex={0}
          >
            <img
              src={src}
              alt={alt}
              className="w-full h-full object-contain max-h-[85vh]"
              style={{
                transform: `scale(${scale}) translate(${position.x - 50}%, ${position.y - 50}%)`,
                transformOrigin: `${position.x}% ${position.y}%`,
                cursor: zoomed ? 'grab' : 'zoom-in',
              }}
            />

            {zoomed && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <button
                  type="button"
                  onClick={() => setScale((prev) => Math.max(1, prev - 0.2))}
                  aria-label="Alejar"
                  className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  <ZoomOut className="w-3 h-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setScale((prev) => Math.min(4, prev + 0.2))}
                  aria-label="Acercar"
                  className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  <ZoomIn className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <p className="mt-3 text-xs text-white/70 text-center">{alt}</p>
        </div>
        </dialog>
      )}
    </>
  );
}
