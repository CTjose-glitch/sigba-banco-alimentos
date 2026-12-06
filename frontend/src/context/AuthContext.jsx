import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/cliente';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [estadisticas, setEstadisticas] = useState(null);
  const [cargando, setCargando] = useState(true);

  const aplicar = ({ token, usuario: u, estadisticas: e }) => {
    if (token) localStorage.setItem('token', token);
    setUsuario(u);
    setEstadisticas(e);
  };

  const refrescar = useCallback(async () => {
    try {
      aplicar(await api.get('/auth/me'));
    } catch {
      localStorage.removeItem('token');
      setUsuario(null);
    }
  }, []);

  // Al abrir la página se recupera la sesión guardada
  useEffect(() => {
    const iniciar = localStorage.getItem('token') ? refrescar() : Promise.resolve();
    iniciar.finally(() => setCargando(false));
  }, [refrescar]);

  const iniciarSesion = async (credencial, password) => {
    const datos = await api.post('/auth/login', { usuario: credencial, password });
    aplicar(datos);
    return datos.usuario;
  };

  const registrarse = async (formulario) => {
    const datos = await api.post('/auth/registro', formulario);
    aplicar(datos);
    return datos.usuario;
  };

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    setUsuario(null);
    setEstadisticas(null);
  };

  const cambiarRol = async (rol) => aplicar(await api.post('/usuarios/me/rol', { rol }));
  const cambiarFoto = async (foto) => aplicar(await api.patch('/usuarios/me/foto', { foto }));

  const valor = {
    usuario, estadisticas, cargando,
    iniciarSesion, registrarse, cerrarSesion, cambiarRol, cambiarFoto, refrescar,
  };
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
