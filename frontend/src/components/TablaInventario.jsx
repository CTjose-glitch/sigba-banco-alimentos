import { fechaCorta } from '../utils/formato';
import Etiqueta from './Etiqueta';

// Inventario con alertas de vencimiento. "acciones" es opcional: (item) => botones
const TablaInventario = ({ items, acciones }) => {
  if (!items.length) return <p className="tenue">Aún no hay productos en el inventario.</p>;

  return (
    <div className="tabla-scroll">
      <table className="tabla">
        <thead>
          <tr>
            <th>Producto</th><th>Tipo</th><th>Disponible</th><th>Vence</th><th>Alerta</th>
            {acciones && <th />}
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id} className={`fila-${i.alerta}`}>
              <td><strong>{i.producto}</strong><br /><span className="tenue">de {i.nombre_donante}</span></td>
              <td>{i.tipo}</td>
              <td>{i.cantidad_disponible} <span className="tenue">/ {i.cantidad}</span></td>
              <td>
                {fechaCorta(i.fecha_vencimiento)}<br />
                <span className="tenue">
                  {i.dias_restantes < 0 ? `hace ${-i.dias_restantes} d` : i.dias_restantes === 0 ? 'hoy' : `en ${i.dias_restantes} d`}
                </span>
              </td>
              <td><Etiqueta tipo={i.alerta} /></td>
              {acciones && <td><div className="tabla-acciones">{acciones(i)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TablaInventario;
