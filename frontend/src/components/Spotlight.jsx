import { useEffect } from 'react';

// Luz suave que sigue al cursor (inspirada en brittanychiang.com)
const Spotlight = () => {
  useEffect(() => {
    const mover = (e) => {
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
    };
    window.addEventListener('mousemove', mover);
    return () => window.removeEventListener('mousemove', mover);
  }, []);

  return <div className="spotlight" aria-hidden="true" />;
};

export default Spotlight;
