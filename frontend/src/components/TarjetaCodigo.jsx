// Tarjeta minimalista de apoyo solidario (reemplaza a TarjetaCodigo)
import { Link } from 'react-router-dom';
import './TarjetaApoyo.css';

const PASOS = [
  'Una necesidad',
  'Un formulario',
  'Respuesta por correo',
  'Sin ningún costo',
];

const TarjetaApoyo = () => (
  <aside className="tarjeta" aria-label="Resumen del apoyo solidario">
    <p className="tarjeta__etiqueta">Apoyo solidario</p>

    <div className="tarjeta__cifra">
      <strong>150</strong>
      <span>familias reciben apoyo cada día</span>
    </div>

    <ul className="tarjeta__lista">
      {PASOS.map((paso) => (
        <li key={paso}>
          <span className="tarjeta__punto" aria-hidden="true" />
          {paso}
        </li>
      ))}
    </ul>

    <Link to="/postular" className="tarjeta__enlace">
      ¿Te sirve? Postula aquí <span aria-hidden="true">→</span>
    </Link>
  </aside>
);

export default TarjetaApoyo;