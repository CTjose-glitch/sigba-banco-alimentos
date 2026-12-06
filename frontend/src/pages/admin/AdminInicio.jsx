import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/cliente';
import { useAuth } from '../../context/AuthContext';
import EntregaResumen from '../../components/EntregaResumen';

// Bienvenida del administrador: una sola pantalla con las entregas de las últimas 2 semanas
const AdminInicio = () => {
  const { usuario } = useAuth();
  const [entregas, setEntregas] = useState([]);
  const [pendientes, setPendientes] = useState(0);

  useEffect(() => {
    api.get('/entregas?dias=14').then((d) => setEntregas(d.entregas)).catch(() => {});
    api.get('/reportes/resumen').then((d) => setPendientes(d.postulaciones_pendientes)).catch(() => {});
  }, []);

  return (
    <section className="admin-inicio">
      <div className="admin-bienvenida">
        <h1>Bienvenido nuevamente, {usuario.nombre}.</h1>
        <p>
          {pendientes > 0
            ? `Tienes ${pendientes} ${pendientes === 1 ? 'petición esperando' : 'peticiones esperando'} tu respuesta.`
            : 'No hay peticiones pendientes. Buen trabajo.'}
        </p>
        <Link className="boton" to="/admin/peticiones">Revisar peticiones <span className="flecha">→</span></Link>
      </div>

      <aside className="admin-lista">
        <p className="panel-titulo">entregas realizadas · últimas 2 semanas</p>
        {!entregas.length && <p className="tenue">Aún no hay entregas en este periodo.</p>}
        <ul className="grupo scroll-limitado">
          {entregas.map((e) => <EntregaResumen key={e.id} entrega={e} />)}
        </ul>
        <Link className="enlace-flecha" to="/admin/historial">Ver historial completo <span className="flecha">↗</span></Link>
      </aside>
    </section>
  );
};

export default AdminInicio;
