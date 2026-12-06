import { useEffect, useState } from 'react';
import { api } from '../../api/cliente';
import useFormulario from '../../hooks/useFormulario';
import { TIPOS_PRODUCTO } from '../../utils/formato';
import Campo from '../../components/Campo';
import Aviso from '../../components/Aviso';
import TablaInventario from '../../components/TablaInventario';
import FormDonacionDirecta from '../../components/FormDonacionDirecta';

const AdminInventario = () => {
  const [inventario, setInventario] = useState({ items: [], resumen: null });
  const [editando, setEditando] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const { valores, cambiar, setValores } = useFormulario({ producto: '', tipo: '', fecha_vencimiento: '', cantidad_disponible: '' });

  const cargar = async () => setInventario(await api.get('/inventario'));

  useEffect(() => {
    cargar().catch((e) => setMensaje({ tipo: 'error', texto: e.message }));
  }, []);

  const empezarEdicion = (item) => {
    setEditando(item);
    setValores({
      producto: item.producto, tipo: item.tipo,
      fecha_vencimiento: item.fecha_vencimiento, cantidad_disponible: item.cantidad_disponible,
    });
  };

  const guardar = async (e) => {
    e.preventDefault();
    try {
      const datos = await api.put(`/inventario/${editando.id}`, { ...valores, cantidad_disponible: Number(valores.cantidad_disponible) });
      setMensaje({ tipo: 'ok', texto: datos.mensaje });
      setEditando(null);
      await cargar();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  const eliminar = async (item) => {
    if (!window.confirm(`¿Eliminar "${item.producto}" del inventario?`)) return;
    try {
      const datos = await api.delete(`/inventario/${item.id}`);
      setMensaje({ tipo: 'ok', texto: datos.mensaje });
      await cargar();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  const { resumen } = inventario;

  return (
    <div className="pagina contenedor">
      <div className="pagina-cabecera">
        <h2>Gestión del inventario</h2>
        <p>Edita cantidades y fechas, o retira productos que ya no sirven.</p>
      </div>
      <Aviso tipo={mensaje?.tipo}>{mensaje?.texto}</Aviso>

      {resumen && (
        <div className="tags" style={{ margin: '1rem 0' }}>
          <span className="tag">{resumen.unidades_disponibles} unidades disponibles</span>
          <span className="etiqueta etiqueta-por_vencer">{resumen.por_vencer} por vencer (≤ {resumen.dias_alerta} días)</span>
          <span className="etiqueta etiqueta-vencido">{resumen.vencidos} vencidos</span>
        </div>
      )}

      {editando && (
        <form className="formulario panel" onSubmit={guardar} style={{ marginBottom: '1.5rem' }}>
          <p className="panel-titulo">editando: {editando.producto}</p>
          <div className="fila-doble">
            <Campo etiqueta="Producto" name="producto" value={valores.producto} onChange={cambiar} required />
            <Campo etiqueta="Tipo" como="select" opciones={TIPOS_PRODUCTO} name="tipo" value={valores.tipo} onChange={cambiar} required />
          </div>
          <div className="fila-doble">
            <Campo etiqueta="Fecha de vencimiento" type="date" name="fecha_vencimiento" value={valores.fecha_vencimiento} onChange={cambiar} required />
            <Campo etiqueta={`Cantidad disponible (máx ${editando.cantidad})`} type="number" min="0" max={editando.cantidad} name="cantidad_disponible" value={valores.cantidad_disponible} onChange={cambiar} required />
          </div>
          <div className="tabla-acciones">
            <button className="boton" type="submit">Guardar cambios</button>
            <button className="boton boton-suave" type="button" onClick={() => setEditando(null)}>Cancelar</button>
          </div>
        </form>
      )}

      <TablaInventario
        items={inventario.items}
        acciones={(item) => (
          <>
            <button className="boton boton-suave boton-chico" onClick={() => empezarEdicion(item)}>Editar</button>
            <button className="boton boton-peligro boton-chico" onClick={() => eliminar(item)}>Eliminar</button>
          </>
        )}
      />

      <div className="seccion">
        <h3>Registrar donación recibida</h3>
        <FormDonacionDirecta alGuardar={cargar} />
      </div>
    </div>
  );
};

export default AdminInventario;
