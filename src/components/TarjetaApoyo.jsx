// Tarjeta minimalista de la sección "Apoyo solidario": una cifra y tres garantías
const GARANTIAS = ['Sin costo', 'Respuesta por correo', 'Entrega a domicilio'];

const TarjetaApoyo = () => (
  <div className="apoyo-tarjeta">
    <p className="apoyo-cifra">150+</p>
    <p className="apoyo-cifra-texto">personas reciben apoyo cada día</p>
    <ul className="apoyo-lista">
      {GARANTIAS.map((g) => (
        <li key={g}><span className="apoyo-punto" />{g}</li>
      ))}
    </ul>
  </div>
);

export default TarjetaApoyo;
