import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { rutaInicio } from '../utils/rutas';
import PerfilMini from './PerfilMini';

const Linea = ({ children }) => (
  <>
    <span className="nav-linea" />
    {children}
  </>
);

const Header = () => {
  const { usuario, cambiarRol } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // El logo lleva al inicio de la pantalla del rol; si ya estás ahí, sube al principio
  const irAlInicio = () => {
    const destino = rutaInicio(usuario?.rol);
    if (pathname === destino) window.scrollTo({ top: 0, behavior: 'smooth' });
    else navigate(destino);
  };

  const irAApoyo = () => navigate('/', { state: { scrollTo: 'apoyo' } });

  const serVoluntario = async () => {
    if (!usuario) return navigate('/login', { state: { aviso: 'Inicia sesión para ser voluntario.' } });
    await cambiarRol('voluntario');
    navigate('/voluntario');
  };

  const volverADonador = async () => {
    await cambiarRol('donador');
    navigate('/');
  };

  const enlacesPorRol = {
    publico: [
      { texto: 'Apoyo solidario', accion: irAApoyo },
      { texto: 'Ser voluntario', accion: serVoluntario },
    ],
    voluntario: [
      { texto: 'Entregas', ruta: '/voluntario/entregas' },
      { texto: 'Registro de donaciones', ruta: '/voluntario/donaciones' },
      { texto: 'Donador', accion: volverADonador },
    ],
    administrador: [
      { texto: 'Apoyo solidario', accion: irAApoyo },
      { texto: 'Peticiones', ruta: '/admin/peticiones' },
      { texto: 'Reportes', ruta: '/admin/reportes' },
      { texto: 'Gestión del inventario', ruta: '/admin/inventario' },
    ],
  };
  const enlaces = enlacesPorRol[usuario?.rol] || enlacesPorRol.publico;

  return (
    <header className="header">
      <div className="header-interior">
        <button className="logo" onClick={irAlInicio} aria-label="Alimenta y Comparte, ir al inicio">
          <span className="logo-marca">A&amp;C</span>
          Alimenta y Comparte
        </button>

        <nav className="nav" aria-label="Principal">
          {enlaces.map((e) =>
            e.ruta ? (
              <NavLink key={e.texto} to={e.ruta} className={({ isActive }) => `nav-link${isActive ? ' activo' : ''}`}>
                <Linea>{e.texto}</Linea>
              </NavLink>
            ) : (
              <button key={e.texto} className="nav-link" onClick={e.accion}>
                <Linea>{e.texto}</Linea>
              </button>
            )
          )}

          {usuario ? (
            <PerfilMini />
          ) : (
            <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' activo' : ''}`}>
              <Linea>Iniciar sesión</Linea>
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
