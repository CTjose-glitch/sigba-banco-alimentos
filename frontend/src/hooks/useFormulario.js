import { useState } from 'react';

// Manejo simple de formularios: valores, cambiar (onChange) y reiniciar
const useFormulario = (inicial) => {
  const [valores, setValores] = useState(inicial);
  const cambiar = (e) => setValores((v) => ({ ...v, [e.target.name]: e.target.value }));
  const reiniciar = () => setValores(inicial);
  return { valores, cambiar, setValores, reiniciar };
};

export default useFormulario;
