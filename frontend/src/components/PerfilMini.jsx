import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { redimensionarImagen } from '../utils/rutas';
import Avatar from './Avatar';

// Perfil pequeño del encabezado: foto, nombre y estadísticas del año
const PerfilMini = () => {
  const { usuario, estadisticas, cerrarSesion, cambiarFoto } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const cerrarAlHacerClicFuera = (e) => {
      if (contenedor.current && !contenedor.current.contains(e.target)) setAbierto(false);
    };
    document.addEventListener('mousedown', cerrarAlHacerClicFuera);
    return () => document.removeEventListener('mousedown', cerrarAlHacerClicFuera);
  }, []);

  const alElegirFoto = async (e) => {
    const archivo = e.target.files[0];
    if (archivo) await cambiarFoto(await redimensionarImagen(archivo));
  };

  const salir = () => {
    cerrarSesion();
    setAbierto(false);
    navigate('/');
  };

  const mostrarStats = usuario.rol !== 'administrador' && estadisticas;

  return (
    <div className="perfil" ref={contenedor}>
      <button className="perfil-boton" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
        <Avatar usuario={usuario} />
        <span>{usuario.nombre}</span>
      </button>

      {abierto && (
        <div className="perfil-panel">
          <div className="perfil-cabecera">
            <Avatar usuario={usuario} />
            <p>
              <strong>{usuario.nombre} {usuario.apellido}</strong>
              <br />
              <span className="tenue mono">{usuario.rol}</span>
            </p>
          </div>

          {mostrarStats && (
            <>
              <p className="tenue mono">tu aporte en {new Date().getFullYear()}</p>
              <div className="perfil-stats">
                <div><strong>{estadisticas.donaciones}</strong><span>donaciones</span></div>
                <div><strong>{estadisticas.unidades}</strong><span>unidades</span></div>
                <div><strong>{estadisticas.familias}</strong><span>familias</span></div>
              </div>
            </>
          )}

          <div className="perfil-acciones">
            <label>
              Cambiar foto
              <input type="file" accept="image/*" onChange={alElegirFoto} hidden />
            </label>
            <button onClick={salir}>Cerrar sesión</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerfilMini;
