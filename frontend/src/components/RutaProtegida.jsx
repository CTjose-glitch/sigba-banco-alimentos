import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { rutaInicio } from '../utils/rutas';

// Sin sesión -> login. Con sesión pero sin el rol adecuado -> su pantalla de inicio.
const RutaProtegida = ({ roles, children }) => {
  const { usuario, cargando } = useAuth();
  const ubicacion = useLocation();

  if (cargando) return <p className="cargando">Cargando…</p>;
  if (!usuario) return <Navigate to="/login" replace state={{ from: ubicacion.pathname }} />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to={rutaInicio(usuario.rol)} replace />;
  return children;
};

export default RutaProtegida;
