import { fechaCorta } from '../utils/formato';

// Elemento de la lista de entregas satisfactorias
const EntregaResumen = ({ entrega }) => (
  <li className="tarjeta">
    <span className="mono tenue">{fechaCorta(entrega.fecha)}</span>
    <div>
      <h3>{entrega.beneficiario}</h3>
      <p>{entrega.items.map((i) => `${i.producto} ×${i.cantidad}`).join(' · ')}</p>
      <p>Entregó {entrega.voluntario}</p>
    </div>
  </li>
);

export default EntregaResumen;
