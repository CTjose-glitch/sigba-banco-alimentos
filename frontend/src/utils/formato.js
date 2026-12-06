// Acepta "2026-12-05" (solo fecha) o una fecha ISO completa
export const fechaCorta = (valor) => {
  if (!valor) return '—';
  const fecha = String(valor).length === 10 ? new Date(`${valor}T00:00:00`) : new Date(valor);
  return fecha.toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const nombreMes = (aaaaMm) => {
  const [anio, mes] = aaaaMm.split('-');
  return new Date(Number(anio), Number(mes) - 1, 1).toLocaleDateString('es-BO', { month: 'short' });
};

export const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const TIPOS_PRODUCTO = [
  'Granos y cereales', 'Enlatados', 'Lácteos', 'Frutas y verduras',
  'Panadería', 'Aceites y condimentos', 'Bebidas', 'Otros',
];
