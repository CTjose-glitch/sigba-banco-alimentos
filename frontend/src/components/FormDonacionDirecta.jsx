import { useState } from 'react';
import { api } from '../api/cliente';
import useFormulario from '../hooks/useFormulario';
import { hoyISO, TIPOS_PRODUCTO } from '../utils/formato';
import Campo from './Campo';
import Aviso from './Aviso';

const INICIAL = { nombre_donante: '', producto: '', tipo: '', cantidad: '', fecha_vencimiento: '', descripcion: '' };

// Registro de una donación recibida en mano (voluntario / administrador): entra directo al inventario
const FormDonacionDirecta = ({ alGuardar }) => {
  const { valores, cambiar, reiniciar } = useFormulario(INICIAL);
  const [mensaje, setMensaje] = useState(null);

  const enviar = async (e) => {
    e.preventDefault();
    try {
      const datos = await api.post('/donaciones/directa', { ...valores, cantidad: Number(valores.cantidad) });
      setMensaje({ tipo: 'ok', texto: datos.mensaje });
      reiniciar();
      alGuardar();
    } catch (error) {
      setMensaje({ tipo: 'error', texto: error.message });
    }
  };

  return (
    <form className="formulario panel" onSubmit={enviar}>
      <p className="panel-titulo">registrar donación recibida</p>
      <div className="fila-doble">
        <Campo etiqueta="Nombre del donante" name="nombre_donante" value={valores.nombre_donante} onChange={cambiar} required />
        <Campo etiqueta="Producto" name="producto" value={valores.producto} onChange={cambiar} required />
      </div>
      <div className="fila-doble">
        <Campo etiqueta="Tipo" como="select" opciones={TIPOS_PRODUCTO} name="tipo" value={valores.tipo} onChange={cambiar} required />
        <Campo etiqueta="Cantidad" type="number" min="1" name="cantidad" value={valores.cantidad} onChange={cambiar} required />
      </div>
      <Campo etiqueta="Fecha de vencimiento" type="date" min={hoyISO()} name="fecha_vencimiento" value={valores.fecha_vencimiento} onChange={cambiar} required />
      <Campo etiqueta="Descripción" opcional como="textarea" name="descripcion" value={valores.descripcion} onChange={cambiar} />
      <Aviso tipo={mensaje?.tipo}>{mensaje?.texto}</Aviso>
      <button className="boton" type="submit">Registrar en el inventario</button>
    </form>
  );
};

export default FormDonacionDirecta;
