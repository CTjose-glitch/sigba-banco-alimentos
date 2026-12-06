import { useEffect, useState } from 'react';
import { api } from '../../api/cliente';
import { fechaCorta } from '../../utils/formato';
import Aviso from '../../components/Aviso';
import TablaInventario from '../../components/TablaInventario';
import FormDonacionDirecta from '../../components/FormDonacionDirecta';

const VoluntarioDonaciones = () => {
  const [pendientes, setPendientes] = useState([]);
  const [inventario, setInventario] = useState({ items: [], resumen: null });
  const [mensaje, setMensaje] = useState(null);

  const cargar = async () => {
    const [p, i] = await Promise.all([api.get('/donaciones/pendientes'), api.get('/inventario')]);
    setPendientes(p.donaciones);
    setInventario(i);
  };

  useEffect(() => {
    cargar().catch((e) => setMensaje({ tipo: 'error', texto: e.message }));
  }, []);

  const recibir = async (id) => {
    try {
      const datos = await api.patch(`/donaciones/${id}/recibir`);
      setMensaje({ tipo: 'ok', texto: datos.mensaje });
      await cargar();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  const { resumen } = inventario;

  return (
    <div className="pagina contenedor">
      <div className="pagina-cabecera">
        <h2>Registro de donaciones</h2>
        <p>Confirma lo que llega a la sede y revisa qué productos están por vencer.</p>
      </div>
      <Aviso tipo={mensaje?.tipo}>{mensaje?.texto}</Aviso>

      <div className="seccion">
        <h3>Esperando recepción</h3>
        {!pendientes.length && <p className="tenue">No hay donaciones pendientes.</p>}
        <ul className="grupo">
          {pendientes.map((d) => (
            <li className="tarjeta" key={d.id}>
              <span className="mono tenue">vence {fechaCorta(d.fecha_vencimiento)}</span>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div>
                  <h3>{d.producto} ×{d.cantidad}</h3>
                  <p>Donante: {d.nombre_donante} · {d.tipo}</p>
                </div>
                <button className="boton boton-chico" onClick={() => recibir(d.id)}>Confirmar recepción</button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="seccion">
        <h3>Registrar donación en mano</h3>
        <FormDonacionDirecta alGuardar={cargar} />
      </div>

      <div className="seccion">
        <h3>Inventario</h3>
        {resumen && (
          <div className="tags">
            <span className="tag">{resumen.unidades_disponibles} unidades disponibles</span>
            <span className="etiqueta etiqueta-por_vencer">{resumen.por_vencer} por vencer (≤ {resumen.dias_alerta} días)</span>
            <span className="etiqueta etiqueta-vencido">{resumen.vencidos} vencidos</span>
          </div>
        )}
        <TablaInventario items={inventario.items} />
      </div>
    </div>
  );
};

export default VoluntarioDonaciones;
