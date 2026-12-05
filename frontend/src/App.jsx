
import { Navigate, Route, Routes } from 'react-router-dom';
import Spotlight from './components/Spotlight';
import Header from './components/Header';
import Footer from './components/Footer';
import RutaProtegida from './components/RutaProtegida';

import Home from './pages/Home';
import Login from './pages/auth/Login';
import Registro from './pages/auth/Registro';
import OlvideContrasena from './pages/auth/OlvideContrasena';
import Donar from './pages/donador/Donar';
import Postular from './pages/donador/Postular';
import VoluntarioInicio from './pages/voluntario/VoluntarioInicio';
import VoluntarioEntregas from './pages/voluntario/VoluntarioEntregas';
import VoluntarioDonaciones from './pages/voluntario/VoluntarioDonaciones';
import AdminInicio from './pages/admin/AdminInicio';
import AdminPeticiones from './pages/admin/AdminPeticiones';
import AdminReportes from './pages/admin/AdminReportes';
import AdminInventario from './pages/admin/AdminInventario';
import AdminHistorial from './pages/admin/AdminHistorial';

const solo = (roles, pagina) => <RutaProtegida roles={roles}>{pagina}</RutaProtegida>;

const App = () => (
  <>
    <Spotlight />
    <Header />
    <main className="contenido">
      <Routes>
        {/* Públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/olvide" element={<OlvideContrasena />} />

        {/* Donador (también disponibles para el voluntario) */}
        <Route path="/donar" element={solo(['donador', 'voluntario'], <Donar />)} />
        <Route path="/postular" element={solo(['donador', 'voluntario'], <Postular />)} />

        {/* Voluntario */}
        <Route path="/voluntario" element={solo(['voluntario'], <VoluntarioInicio />)} />
        <Route path="/voluntario/entregas" element={solo(['voluntario'], <VoluntarioEntregas />)} />
        <Route path="/voluntario/donaciones" element={solo(['voluntario'], <VoluntarioDonaciones />)} />

        {/* Administrador */}
        <Route path="/admin" element={solo(['administrador'], <AdminInicio />)} />
        <Route path="/admin/peticiones" element={solo(['administrador'], <AdminPeticiones />)} />
        <Route path="/admin/reportes" element={solo(['administrador'], <AdminReportes />)} />
        <Route path="/admin/inventario" element={solo(['administrador'], <AdminInventario />)} />
        <Route path="/admin/historial" element={solo(['administrador'], <AdminHistorial />)} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
    <Footer />
  </>
);

export default App;
