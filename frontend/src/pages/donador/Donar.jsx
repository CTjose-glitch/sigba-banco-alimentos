import { useEffect, useState } from 'react';
import { api } from '../../api/cliente';
import { useAuth } from '../../context/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { hoyISO, TIPOS_PRODUCTO } from '../../utils/formato';
import Campo from '../../components/Campo';
import Aviso from '../../components/Aviso';

const Donar = () => {
  const { usuario, refrescar } = useAuth();
  const { valores, cambiar, reiniciar } = useFormulario({
    nombre_donante: `${usuario.nombre} ${usuario.apellido}`,
    producto: '', tipo: '', cantidad: '', fecha_vencimiento: '', descripcion: '',
  });
  const [error, setError] = useState('');
  const [registrada, setRegistrada] = useState(false);
  const [sedes, setSedes] = useState([]);

  useEffect(() => {
    api.get('/sedes').then((d) => setSedes(d.sedes)).catch(() => {});
  }, []);

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/donaciones', { ...valores, cantidad: Number(valores.cantidad) });
      setRegistrada(true);
      refrescar(); // actualiza las estadísticas del perfil
    } catch (err) {
      setError(err.message);
    }
  };

  const otraDonacion = () => {
    reiniciar();
    setRegistrada(false);
  };

  return (
    <div className="pagina-estrecha">
      {registrada ? (
        <div className="exito">
          <h2>Se registró tu donación, gracias por colaborar.</h2>
          <p>Llévala a cualquiera de nuestras sedes. Un voluntario la recibirá y la sumará al inventario.</p>
          <button className="boton boton-suave" style={{ justifySelf: 'start' }} onClick={otraDonacion}>Registrar otra donación</button>
        </div>
      ) : (
        <>
          <div className="pagina-cabecera">
            <h2>Tu ayuda ya está en camino a una mesa.</h2>
            <p>Gracias por sumarte. Cuéntanos qué vas a donar para recibirlo sin contratiempos.</p>
          </div>
          <form className="formulario" onSubmit={enviar}>
            <Campo etiqueta="Nombre del donante" name="nombre_donante" value={valores.nombre_donante} onChange={cambiar} required />
            <Campo etiqueta="Producto que deseas donar" name="producto" value={valores.producto} onChange={cambiar} required />
            <div className="fila-doble">
              <Campo etiqueta="Tipo" como="select" opciones={TIPOS_PRODUCTO} name="tipo" value={valores.tipo} onChange={cambiar} required />
              <Campo etiqueta="Cantidad" type="number" min="1" name="cantidad" value={valores.cantidad} onChange={cambiar} required />
            </div>
            <Campo etiqueta="Fecha de vencimiento" type="date" min={hoyISO()} name="fecha_vencimiento" value={valores.fecha_vencimiento} onChange={cambiar} required />
            <Campo etiqueta="Descripción" opcional como="textarea" name="descripcion" value={valores.descripcion} onChange={cambiar} />
            <Aviso>{error}</Aviso>
            <button className="boton" type="submit">Registrar donación</button>
          </form>
        </>
      )}

      <div className="sedes">
        <p className="panel-titulo">dónde entregar tu donación</p>
        {sedes.map((s) => (
          <div className="sede" key={s.id}>
            <h3>{s.nombre}</h3>
            <p>{s.direccion}</p>
            <p className="tenue">{s.horario}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Donar;
