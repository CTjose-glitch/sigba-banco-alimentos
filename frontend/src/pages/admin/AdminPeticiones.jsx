import { useEffect, useState } from 'react';
import { api } from '../../api/cliente';
import { fechaCorta } from '../../utils/formato';
import Aviso from '../../components/Aviso';
import Etiqueta from '../../components/Etiqueta';

const Peticion = ({ p, children }) => (
  <article className="peticion">
    <div className="peticion-cabecera">
      <div><h3>{p.nombre}</h3><span className="tenue mono">{fechaCorta(p.creado_en)}</span></div>
      <Etiqueta tipo={p.estado} />
    </div>
    <dl className="peticion-datos">
      <div><dt>Dirección</dt><dd>{p.direccion}</dd></div>
      <div><dt>Correo</dt><dd>{p.correo}</dd></div>
      <div><dt>Integrantes</dt><dd>{p.integrantes}</dd></div>
      <div><dt>Ingreso mensual</dt><dd>Bs {p.ingreso_mensual}</dd></div>
      <div><dt>Condiciones</dt><dd>{p.condiciones}</dd></div>
      <div><dt>Alimentos que necesita</dt><dd>{p.alimentos_necesarios}</dd></div>
    </dl>
    {p.respuesta_admin && <p className="tenue">Respuesta enviada: {p.respuesta_admin}</p>}
    {children}
  </article>
);

const AdminPeticiones = () => {
  const [pestana, setPestana] = useState('pendientes');
  const [postulaciones, setPostulaciones] = useState([]);
  const [beneficiarios, setBeneficiarios] = useState([]);
  const [rechazando, setRechazando] = useState(null);
  const [respuesta, setRespuesta] = useState('');
  const [edicion, setEdicion] = useState(null);
  const [mensaje, setMensaje] = useState(null);

  const cargar = async () => {
    const [p, b] = await Promise.all([api.get('/postulaciones'), api.get('/beneficiarios')]);
    setPostulaciones(p.postulaciones);
    setBeneficiarios(b.beneficiarios);
  };

  useEffect(() => {
    cargar().catch((e) => setMensaje({ tipo: 'error', texto: e.message }));
  }, []);

  // Ejecuta una acción, muestra el mensaje del backend y recarga los datos
  const ejecutar = async (accion) => {
    try {
      const datos = await accion();
      setMensaje({ tipo: 'ok', texto: datos.mensaje });
      await cargar();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  const aprobar = (id) => ejecutar(() => api.patch(`/postulaciones/${id}/aprobar`));

  const confirmarRechazo = (id) =>
    ejecutar(async () => {
      const datos = await api.patch(`/postulaciones/${id}/rechazar`, { respuesta });
      setRechazando(null);
      setRespuesta('');
      return datos;
    });

  const guardarBeneficiario = (e) => {
    e.preventDefault();
    ejecutar(async () => {
      const datos = await api.put(`/beneficiarios/${edicion.id}`, { ...edicion, integrantes: Number(edicion.integrantes) });
      setEdicion(null);
      return datos;
    });
  };

  const eliminarBeneficiario = (b) => {
    if (window.confirm(`¿Eliminar a ${b.nombre}?`)) ejecutar(() => api.delete(`/beneficiarios/${b.id}`));
  };

  const pendientes = postulaciones.filter((p) => p.estado === 'pendiente');
  const resueltas = postulaciones.filter((p) => p.estado !== 'pendiente');

  const pestanas = [
    { id: 'pendientes', texto: `Pendientes (${pendientes.length})` },
    { id: 'resueltas', texto: 'Resueltas' },
    { id: 'beneficiarios', texto: 'Beneficiarios' },
  ];

  return (
    <div className="pagina contenedor">
      <div className="pagina-cabecera">
        <h2>Peticiones de apoyo</h2>
        <p>Aprueba las que cumplan los criterios: pasan al voluntariado para su entrega. Si rechazas una, el postulante recibe tu respuesta por correo.</p>
      </div>

      <div className="pestanas" role="tablist">
        {pestanas.map((t) => (
          <button key={t.id} role="tab" className={`pestana${pestana === t.id ? ' activa' : ''}`} onClick={() => setPestana(t.id)}>{t.texto}</button>
        ))}
      </div>
      <Aviso tipo={mensaje?.tipo}>{mensaje?.texto}</Aviso>

      {pestana === 'pendientes' && (
        <div className="lista-vertical" style={{ marginTop: '1rem' }}>
          {!pendientes.length && <p className="tenue">No hay peticiones pendientes.</p>}
          {pendientes.map((p) => (
            <Peticion key={p.id} p={p}>
              {rechazando === p.id ? (
                <div className="formulario">
                  <textarea
                    rows="3" placeholder="Explica el motivo; se enviará al correo del postulante" value={respuesta}
                    onChange={(e) => setRespuesta(e.target.value)}
                    style={{ font: 'inherit', padding: '0.7rem', borderRadius: 10, border: '1px solid var(--tostado)', background: 'rgba(255,255,255,.45)' }}
                  />
                  <div className="tabla-acciones">
                    <button className="boton boton-peligro boton-chico" onClick={() => confirmarRechazo(p.id)}>Enviar rechazo</button>
                    <button className="boton boton-suave boton-chico" onClick={() => setRechazando(null)}>Cancelar</button>
                  </div>
                </div>
              ) : (
                <div className="tabla-acciones">
                  <button className="boton boton-chico" onClick={() => aprobar(p.id)}>Aprobar</button>
                  <button className="boton boton-peligro boton-chico" onClick={() => setRechazando(p.id)}>Rechazar</button>
                </div>
              )}
            </Peticion>
          ))}
        </div>
      )}

      {pestana === 'resueltas' && (
        <div className="lista-vertical" style={{ marginTop: '1rem' }}>
          {!resueltas.length && <p className="tenue">Todavía no hay peticiones resueltas.</p>}
          {resueltas.map((p) => <Peticion key={p.id} p={p} />)}
        </div>
      )}

      {pestana === 'beneficiarios' && (
        <>
          {edicion && (
            <form className="formulario panel" onSubmit={guardarBeneficiario} style={{ margin: '1rem 0' }}>
              <p className="panel-titulo">editando beneficiario</p>
              <div className="fila-doble">
                {['nombre', 'direccion', 'correo'].map((campo) => (
                  <label className="campo" key={campo}>
                    <span className="campo-etiqueta">{campo}</span>
                    <input value={edicion[campo]} onChange={(e) => setEdicion({ ...edicion, [campo]: e.target.value })} required />
                  </label>
                ))}
                <label className="campo">
                  <span className="campo-etiqueta">integrantes</span>
                  <input type="number" min="1" value={edicion.integrantes} onChange={(e) => setEdicion({ ...edicion, integrantes: e.target.value })} required />
                </label>
              </div>
              <div className="tabla-acciones">
                <button className="boton boton-chico" type="submit">Guardar</button>
                <button className="boton boton-suave boton-chico" type="button" onClick={() => setEdicion(null)}>Cancelar</button>
              </div>
            </form>
          )}
          <div className="tabla-scroll" style={{ marginTop: '1rem' }}>
            <table className="tabla">
              <thead>
                <tr><th>Familia</th><th>Dirección</th><th>Integrantes</th><th>Entregas</th><th>Última entrega</th><th>Estado</th><th /></tr>
              </thead>
              <tbody>
                {beneficiarios.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.nombre}</strong><br /><span className="tenue">{b.correo}</span></td>
                    <td>{b.direccion}</td>
                    <td>{b.integrantes}</td>
                    <td>{b.total_entregas}</td>
                    <td>{fechaCorta(b.ultima_entrega)}</td>
                    <td><span className={`etiqueta ${b.activo ? 'etiqueta-vigente' : 'etiqueta-vencido'}`}>{b.activo ? 'Activo' : 'Inactivo'}</span></td>
                    <td>
                      <div className="tabla-acciones">
                        <button className="boton boton-suave boton-chico" onClick={() => setEdicion({ ...b })}>Editar</button>
                        <button className="boton boton-peligro boton-chico" onClick={() => eliminarBeneficiario(b)}>Eliminar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminPeticiones;
