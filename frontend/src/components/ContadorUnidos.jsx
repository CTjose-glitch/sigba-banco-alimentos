import { useEffect, useState } from 'react';

// Contador de personas que se unen (cifras inventadas, solo ambientación)
const ContadorUnidos = () => {
  const [total, setTotal] = useState(1284);

  useEffect(() => {
    const id = setInterval(() => setTotal((t) => t + 1 + Math.floor(Math.random() * 2)), 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="contador">
      <div className="contador-avatares" aria-hidden="true">
        {['AM', 'CR', 'LP', 'JV', 'SQ'].map((i) => <span key={i}>{i}</span>)}
      </div>
      <p className="contador-codigo">
        <span className="t-k">const</span> unidos = <strong key={total}>{total.toLocaleString('es-BO')}</strong>;
      </p>
      <p className="contador-texto"><span className="vivo" />personas se están uniendo a la causa</p>
    </div>
  );
};

export default ContadorUnidos;
