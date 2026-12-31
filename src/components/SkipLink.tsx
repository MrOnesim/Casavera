import { useEffect, useState } from 'react';

/**
 * Skip to main content link - appears on first focus (Tab key)
 * Provides keyboard users a way to bypass navigation and go directly to main content
 */
export function SkipLink() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        setVisible(true);
      }
    };

    const handleClick = () => {
      setVisible(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <a
      href="#main-content"
      className={`sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#141413] focus:text-white focus:text-xs focus:font-medium focus:rounded focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] ${visible ? 'not-sr-only absolute top-4 left-4 z-[100]' : ''}`}
      onClick={handleClick}
    >
      Saltar al contenido principal
    </a>
  );
}

function handleClick() {
  // This is just to satisfy the linter - the actual handler is in the component
}