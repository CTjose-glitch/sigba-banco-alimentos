import { useEffect, useState } from 'react';
import { api } from '../../api/cliente';
import { fechaCorta } from '../../utils/formato';
import Campo from '../../components/Campo';

// Historial completo de entregas: familia, qué recibió y quién entregó
const AdminHistorial = () => {
  const [entregas, setEntregas] = useState([]);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    api.get('/entregas').then((d) => setEntregas(d.entregas)).catch(() => {});
  }, []);

  const filtradas = entregas.filter((e) =>
    `${e.beneficiario} ${e.voluntario} ${e.direccion}`.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="pagina contenedor">
      <div className="pagina-cabecera">
        <h2>Historial de entregas</h2>
        <p>Todo lo que se entregó a lo largo del tiempo.</p>
      </div>
      <div className="buscador">
        <Campo etiqueta="Buscar por familia, dirección o voluntario" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
      </div>
      <div className="tabla-scroll">
        <table className="tabla">
          <thead>
            <tr><th>Fecha</th><th>Familia</th><th>Recibió</th><th>Entregó</th></tr>
          </thead>
          <tbody>
            {filtradas.map((e) => (
              <tr key={e.id}>
                <td>{fechaCorta(e.fecha)}</td>
                <td>
                  <strong>{e.beneficiario}</strong><br />
                  <span className="tenue">{e.direccion} · {e.integrantes} integrantes</span>
                </td>
                <td>{e.items.map((i) => <div key={i.producto}>{i.producto} ×{i.cantidad}</div>)}</td>
                <td>{e.voluntario}</td>
              </tr>
            ))}
            {!filtradas.length && <tr><td colSpan="4" className="tenue">Sin resultados.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminHistorial;
