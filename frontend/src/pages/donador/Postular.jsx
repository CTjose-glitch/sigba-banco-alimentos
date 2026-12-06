import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/cliente';
import { useAuth } from '../../context/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import Campo from '../../components/Campo';
import Aviso from '../../components/Aviso';

const Postular = () => {
  const { usuario } = useAuth();
  const { valores, cambiar } = useFormulario({
    nombre: `${usuario.nombre} ${usuario.apellido}`,
    direccion: '', correo: usuario.correo, condiciones: '', integrantes: '', ingreso_mensual: '', alimentos_necesarios: '',
  });
  const [error, setError] = useState('');
  const [enviada, setEnviada] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/postulaciones', {
        ...valores,
        integrantes: Number(valores.integrantes),
        ingreso_mensual: Number(valores.ingreso_mensual),
      });
      setEnviada(true);
    } catch (err) {
      setError(err.message);
    }
  };

  if (enviada) {
    return (
      <div className="pagina-estrecha">
        <div className="exito">
          <h2>Recibimos tu postulación.</h2>
          <p>Revisaremos tu caso y te responderemos al correo {valores.correo}.</p>
          <Link className="enlace-texto" to="/">Volver al inicio</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pagina-estrecha">
      <div className="pagina-cabecera">
        <h2>Cuéntanos cómo podemos ayudarte.</h2>
        <p>Tu información es confidencial y solo se usa para evaluar tu postulación.</p>
      </div>
      <form className="formulario" onSubmit={enviar}>
        <Campo etiqueta="Nombre" name="nombre" value={valores.nombre} onChange={cambiar} required />
        <Campo etiqueta="Dirección (nombre de la calle)" name="direccion" value={valores.direccion} onChange={cambiar} required />
        <Campo etiqueta="Correo" type="email" name="correo" value={valores.correo} onChange={cambiar} required />
        <Campo etiqueta="Condiciones en las que vives" como="textarea" name="condiciones" value={valores.condiciones} onChange={cambiar} required />
        <div className="fila-doble">
          <Campo etiqueta="¿Con cuántas personas vives?" type="number" min="1" name="integrantes" value={valores.integrantes} onChange={cambiar} required />
          <Campo etiqueta="Ingreso mensual de la familia (Bs)" type="number" min="0" name="ingreso_mensual" value={valores.ingreso_mensual} onChange={cambiar} required />
        </div>
        <Campo etiqueta="Alimentos que necesitas" como="textarea" name="alimentos_necesarios" value={valores.alimentos_necesarios} onChange={cambiar} required />
        <Aviso>{error}</Aviso>
        <button className="boton" type="submit">Enviar formulario</button>
      </form>
    </div>
  );
};

export default Postular;
