import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import Campo from '../../components/Campo';
import Aviso from '../../components/Aviso';
import AuthLayout from './AuthLayout';

const Registro = () => {
  const { registrarse } = useAuth();
  const { valores, cambiar } = useFormulario({ nombre: '', apellido: '', correo: '', password: '' });
  const [error, setError] = useState('');
  const [creado, setCreado] = useState(null);
  const navigate = useNavigate();
  const { from } = useLocation().state || {};

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setCreado(await registrarse(valores));
    } catch (err) {
      setError(err.message);
    }
  };

  if (creado) {
    return (
      <AuthLayout titulo="¡Bienvenido a la comunidad!" subtitulo="Tu cuenta ya está lista.">
        <div className="panel">
          <p>Tu usuario para iniciar sesión es:</p>
          <p className="mono"><strong>{creado.usuario}</strong></p>
          <p className="tenue">También puedes entrar con tu correo.</p>
        </div>
        <button className="boton" onClick={() => navigate(from || '/', { replace: true })}>Continuar</button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout titulo="Crear cuenta" subtitulo="Solo te pediremos lo necesario.">
      <form className="formulario" onSubmit={enviar}>
        <div className="fila-doble">
          <Campo etiqueta="Nombre" name="nombre" value={valores.nombre} onChange={cambiar} required />
          <Campo etiqueta="Apellido" name="apellido" value={valores.apellido} onChange={cambiar} required />
        </div>
        <Campo etiqueta="Correo" type="email" name="correo" autoComplete="email" value={valores.correo} onChange={cambiar} required />
        <Campo etiqueta="Contraseña" type="password" minLength="6" name="password" autoComplete="new-password" value={valores.password} onChange={cambiar} required />
        <Aviso>{error}</Aviso>
        <button className="boton" type="submit">Registrar</button>
      </form>
      <div className="auth-pie">
        <p>¿Ya tienes cuenta? <Link className="enlace-texto" to="/login" state={{ from }}>Inicia sesión</Link></p>
      </div>
    </AuthLayout>
  );
};

export default Registro;
