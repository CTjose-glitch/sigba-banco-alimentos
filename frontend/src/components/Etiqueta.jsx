const TEXTOS = {
  vigente: 'Vigente', por_vencer: 'Por vencer', vencido: 'Vencido',
  pendiente: 'Pendiente', aprobada: 'Aprobada', rechazada: 'Rechazada', entregada: 'Entregada', recibida: 'Recibida',
};

const Etiqueta = ({ tipo }) => <span className={`etiqueta etiqueta-${tipo}`}>{TEXTOS[tipo] || tipo}</span>;

export default Etiqueta;
