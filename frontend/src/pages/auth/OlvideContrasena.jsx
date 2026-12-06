import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/cliente';
import Campo from '../../components/Campo';
import Aviso from '../../components/Aviso';
import AuthLayout from './AuthLayout';

const OlvideContrasena = () => {
  const [correo, setCorreo] = useState('');
  const [mensaje, setMensaje] = useState(null);

  const enviar = async (e) => {
    e.preventDefault();
    try {
      const datos = await api.post('/auth/olvide', { correo });
      setMensaje({ tipo: 'ok', texto: datos.mensaje });
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  return (
    <AuthLayout titulo="Recupera tu acceso" subtitulo="Te enviaremos a tu correo lo necesario para volver a entrar.">
      <form className="formulario" onSubmit={enviar}>
        <Campo etiqueta="Correo de tu cuenta" type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        <Aviso tipo={mensaje?.tipo}>{mensaje?.texto}</Aviso>
        <button className="boton" type="submit">Enviar a mi correo</button>
      </form>
      <div className="auth-pie">
        <Link className="enlace-texto" to="/login">Volver a iniciar sesión</Link>
      </div>
    </AuthLayout>
  );
};

export default OlvideContrasena;
