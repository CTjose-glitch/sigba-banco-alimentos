import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PASOS = [
  { titulo: 'Revisa las entregas asignadas', texto: 'El administrador aprueba las peticiones y llegan a tu lista de entregas.', ruta: '/voluntario/entregas' },
  { titulo: 'Registra las donaciones que llegan', texto: 'Confirma lo que los donantes traen a la sede o registra lo que te entregan en mano.', ruta: '/voluntario/donaciones' },
  { titulo: 'Entrega y registra', texto: 'Elige los productos del inventario y guarda la entrega. El sistema evita productos vencidos y entregas repetidas.', ruta: '/voluntario/entregas' },
];

const VoluntarioInicio = () => {
  const { usuario } = useAuth();
  return (
    <div className="pagina-estrecha">
      <div className="pagina-cabecera">
        <h1>Tus primeros pasos, {usuario.nombre}.</h1>
        <p>Gracias por ser parte del equipo. Así funciona tu día en la fundación.</p>
      </div>
      <div className="pasos">
        {PASOS.map((p, i) => (
          <Link key={p.titulo} to={p.ruta} className="paso">
            <span className="paso-num">{i + 1}</span>
            <div><h3>{p.titulo}</h3><p>{p.texto}</p></div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default VoluntarioInicio;
