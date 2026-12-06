import { useState } from 'react';

// Imagen de bienvenida: se inclina suavemente con el cursor y se funde con el fondo (ver paginas.css)
// Coloca tu imagen en frontend/public/hero.png (idealmente PNG con fondo transparente)
const HeroImagen = () => {
  const [giro, setGiro] = useState({ x: 0, y: 0 });
  const [faltaImagen, setFaltaImagen] = useState(false);

  const mover = (e) => {
    const caja = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - caja.left) / caja.width - 0.5;
    const py = (e.clientY - caja.top) / caja.height - 0.5;
    setGiro({ x: -py * 8, y: px * 10 });
  };

  return (
    <div className="hero-imagen" onMouseMove={mover} onMouseLeave={() => setGiro({ x: 0, y: 0 })}>
      {faltaImagen ? (
        <p className="hero-vacio mono">{'// coloca tu imagen en frontend/public/hero.png'}</p>
      ) : (
        <img
          src="/hero.png"
          alt="Voluntarios compartiendo alimentos con una familia"
          onError={() => setFaltaImagen(true)}
          style={{ transform: `rotateX(${giro.x}deg) rotateY(${giro.y}deg) scale(1.02)` }}
        />
      )}
      <span className="chip-flotante chip-1">+120 familias hoy</span>
      <span className="chip-flotante chip-2">3 sedes abiertas</span>
    </div>
  );
};

export default HeroImagen;
