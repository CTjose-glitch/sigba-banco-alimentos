import { useState } from 'react';
import { api } from '../../api/cliente';
import { fechaCorta } from '../../utils/formato';
import Aviso from '../../components/Aviso';
import Etiqueta from '../../components/Etiqueta';

// Formulario para registrar la entrega de una petición aprobada.
// Los productos vencidos o sin stock no aparecen; el backend vuelve a validar todo.
const FormEntrega = ({ peticion, inventario, alTerminar }) => {
  const [cantidades, setCantidades] = useState({});
  const [observaciones, setObservaciones] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const disponibles = inventario.filter((i) => i.alerta !== 'vencido' && i.cantidad_disponible > 0);

  const enviar = async (e) => {
    e.preventDefault();
    const items = Object.entries(cantidades)
      .filter(([, cantidad]) => Number(cantidad) > 0)
      .map(([id, cantidad]) => ({ donacion_id: Number(id), cantidad: Number(cantidad) }));
    if (!items.length) return setError('Elige al menos un producto y su cantidad.');

    setEnviando(true);
    try {
      await api.post('/entregas', {
        beneficiario_id: peticion.beneficiario_id,
        postulacion_id: peticion.id,
        items,
        observaciones,
      });
      alTerminar();
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <form className="formulario" onSubmit={enviar}>
      <p className="panel-titulo">productos a entregar (solo vigentes y con stock)</p>
      {disponibles.map((i) => (
        <div className="seleccion-fila" key={i.id}>
          <span>
            <strong>{i.producto}</strong>
            <br />
            <span className="tenue">vence {fechaCorta(i.fecha_vencimiento)}</span>
          </span>
          <Etiqueta tipo={i.alerta} />
          <input
            type="number" min="0" max={i.cantidad_disponible} placeholder={`máx ${i.cantidad_disponible}`}
            aria-label={`Cantidad de ${i.producto}`}
            value={cantidades[i.id] || ''}
            onChange={(e) => setCantidades({ ...cantidades, [i.id]: e.target.value })}
          />
        </div>
      ))}
      {!disponibles.length && <p className="tenue">No hay productos disponibles en el inventario.</p>}
      <textarea
        rows="2" placeholder="Observaciones (opcional)" value={observaciones}
        onChange={(e) => setObservaciones(e.target.value)}
        style={{ font: 'inherit', padding: '0.7rem', borderRadius: 10, border: '1px solid var(--tostado)', background: 'rgba(255,255,255,.45)' }}
      />
      <Aviso>{error}</Aviso>
      <button className="boton" type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar entrega'}</button>
    </form>
  );
};

export default FormEntrega;
