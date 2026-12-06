import { useEffect, useState } from 'react';
import { api } from '../../api/cliente';
import { fechaCorta } from '../../utils/formato';
import Aviso from '../../components/Aviso';
import EntregaResumen from '../../components/EntregaResumen';
import FormEntrega from './FormEntrega';

const VoluntarioEntregas = () => {
  const [peticiones, setPeticiones] = useState([]);
  const [dias, setDias] = useState(15);
  const [inventario, setInventario] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [abierta, setAbierta] = useState(null);
  const [mensaje, setMensaje] = useState(null);

  const cargar = async () => {
    const [p, i, h] = await Promise.all([api.get('/postulaciones/por-entregar'), api.get('/inventario'), api.get('/entregas')]);
    setPeticiones(p.postulaciones);
    setDias(p.dias_entre_entregas);
    setInventario(i.items);
    setHistorial(h.entregas);
  };

  useEffect(() => {
    cargar().catch((e) => setMensaje({ tipo: 'error', texto: e.message }));
  }, []);

  const alTerminar = async () => {
    setAbierta(null);
    setMensaje({ tipo: 'ok', texto: 'Entrega registrada correctamente.' });
    await cargar();
  };

  return (
    <div className="pagina contenedor">
      <div className="pagina-cabecera">
        <h2>Entregas asignadas</h2>
        <p>Peticiones aprobadas por el administrador, listas para entregar.</p>
      </div>
      <Aviso tipo={mensaje?.tipo}>{mensaje?.texto}</Aviso>

      <div className="lista-vertical" style={{ marginTop: '1rem' }}>
        {!peticiones.length && <p className="tenue">No hay entregas pendientes por ahora.</p>}
        {peticiones.map((p) => (
          <article className="peticion" key={p.id}>
            <div className="peticion-cabecera">
              <h3>{p.nombre}</h3>
              {p.bloqueado
                ? <span className="etiqueta etiqueta-por_vencer">Recibió una entrega el {fechaCorta(p.ultima_entrega)}</span>
                : <button className="boton boton-chico" onClick={() => setAbierta(abierta === p.id ? null : p.id)}>
                    {abierta === p.id ? 'Cerrar' : 'Registrar entrega'}
                  </button>}
            </div>
            <dl className="peticion-datos">
              <div><dt>Dirección</dt><dd>{p.direccion}</dd></div>
              <div><dt>Integrantes</dt><dd>{p.integrantes}</dd></div>
              <div><dt>Necesita</dt><dd>{p.alimentos_necesarios}</dd></div>
              <div><dt>Condiciones</dt><dd>{p.condiciones}</dd></div>
            </dl>
            {p.bloqueado && <p className="tenue">Para evitar entregas duplicadas, podrá recibir otra pasados {dias} días.</p>}
            {abierta === p.id && <FormEntrega peticion={p} inventario={inventario} alTerminar={alTerminar} />}
          </article>
        ))}
      </div>

      <div className="seccion">
        <h2>Mis entregas</h2>
        {!historial.length && <p className="tenue">Todavía no registraste entregas.</p>}
        <ul className="grupo">
          {historial.map((e) => <EntregaResumen key={e.id} entrega={e} />)}
        </ul>
      </div>
    </div>
  );
};

export default VoluntarioEntregas;
