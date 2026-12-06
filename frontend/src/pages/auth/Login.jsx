import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { rutaInicio } from '../../utils/rutas';
import Campo from '../../components/Campo';
import Aviso from '../../components/Aviso';
import AuthLayout from './AuthLayout';

const Login = () => {
  const { iniciarSesion } = useAuth();
  const { valores, cambiar } = useFormulario({ usuario: '', password: '' });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();
  const ubicacion = useLocation();
  const { from, aviso } = ubicacion.state || {};

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const u = await iniciarSesion(valores.usuario, valores.password);
      // Administrador y voluntario van a su panel; el donador vuelve a donde iba
      navigate(u.rol === 'donador' && from ? from : rutaInicio(u.rol), { replace: true });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <AuthLayout titulo="Iniciar sesión" subtitulo="Entra para donar, postular o ayudar como voluntario.">
      <form className="formulario" onSubmit={enviar}>
        <Aviso tipo="ok">{aviso}</Aviso>
        <Campo etiqueta="Usuario" name="usuario" autoComplete="username" value={valores.usuario} onChange={cambiar} required />
        <Campo etiqueta="Contraseña" type="password" name="password" autoComplete="current-password" value={valores.password} onChange={cambiar} required />
        <Aviso>{error}</Aviso>
        <button className="boton" type="submit" disabled={enviando}>{enviando ? 'Entrando…' : 'Iniciar sesión'}</button>
      </form>
      <div className="auth-pie">
        <Link className="enlace-texto" to="/olvide">¿Olvidaste la contraseña?</Link>
        <p>¿Aún no tienes cuenta? <Link className="enlace-texto" to="/registro" state={{ from }}>Regístrate</Link></p>
      </div>
    </AuthLayout>
  );
};

export default Login;
