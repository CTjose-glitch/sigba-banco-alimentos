import { useEffect, useState } from 'react';
import { api } from '../../api/cliente';
import { nombreMes } from '../../utils/formato';
import Aviso from '../../components/Aviso';

const Barras = ({ datos, etiqueta, valor }) => {
  const maximo = Math.max(1, ...datos.map((d) => d[valor]));
  return (
    <div className="barras">
      {datos.map((d) => (
        <div className="barra-fila" key={d[etiqueta]}>
          <span className="barra-fila-nombre">{d.nombreMostrado || d[etiqueta]}</span>
          <div className="barra"><span style={{ width: `${(d[valor] / maximo) * 100}%` }} /></div>
          <strong>{d[valor]}</strong>
        </div>
      ))}
    </div>
  );
};

const AdminReportes = () => {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/reportes/resumen').then(setDatos).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="pagina contenedor"><Aviso>{error}</Aviso></div>;
  if (!datos) return <p className="cargando">Cargando reportes…</p>;

  const { inventario: inv, entregas, postulaciones_pendientes } = datos;
  const metricas = [
    { valor: inv.recibidas, texto: 'unidades donadas' },
    { valor: entregas.unidades, texto: 'unidades entregadas' },
    { valor: entregas.familias, texto: 'familias atendidas' },
    { valor: inv.por_vencer, texto: 'productos por vencer' },
    { valor: inv.vencidos, texto: 'productos vencidos' },
    { valor: postulaciones_pendientes, texto: 'peticiones pendientes' },
  ];

  return (
    <div className="pagina contenedor">
      <div className="pagina-cabecera">
        <h2>Reportes</h2>
        <p>Un vistazo a lo que entra, lo que sale y lo que necesita atención.</p>
      </div>

      <div className="metricas">
        {metricas.map((m) => (
          <div className="metrica" key={m.texto}><strong>{m.valor}</strong><span>{m.texto}</span></div>
        ))}
      </div>

      <div className="reportes-doble">
        <div className="panel">
          <p className="panel-titulo">entregas por mes</p>
          {datos.entregas_por_mes.length
            ? <Barras datos={datos.entregas_por_mes.map((m) => ({ ...m, nombreMostrado: nombreMes(m.mes) }))} etiqueta="mes" valor="total" />
            : <p className="tenue">Sin entregas en los últimos meses.</p>}
        </div>
        <div className="panel">
          <p className="panel-titulo">productos más entregados</p>
          {datos.productos_mas_entregados.length
            ? <Barras datos={datos.productos_mas_entregados} etiqueta="producto" valor="total" />
            : <p className="tenue">Sin datos todavía.</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminReportes;
