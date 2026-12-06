import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import HeroImagen from '../components/HeroImagen';
import ContadorUnidos from '../components/ContadorUnidos';
import TarjetaApoyo from '../components/TarjetaApoyo';

const Home = () => {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const ubicacion = useLocation();

  // "Apoyo solidario" del encabezado llega aquí con scrollTo; si no, se abre desde arriba
  useEffect(() => {
    const destino = ubicacion.state?.scrollTo;
    if (destino) document.getElementById(destino)?.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [ubicacion.key]);

  // Sin sesión te lleva al login; con sesión, directo al formulario
  const ir = (ruta) => navigate(usuario ? ruta : '/login', { state: { from: ruta } });

  return (
    <>
      <section className="hero">
        <div className="hero-texto">
          <h1>Un alimento hoy, una mesa llena mañana.</h1>
          <p>Dona lo que tienes de sobra y nosotros lo llevamos a las familias que más lo necesitan.</p>
          <button className="boton boton-grande hero-boton" onClick={() => ir('/donar')}>
            ¿Quieres apoyar? <span className="flecha">→</span>
          </button>
          <ContadorUnidos />
        </div>
        <HeroImagen />
      </section>

      <section className="apoyo" id="apoyo">
        <div className="apoyo-texto">
          <h2>¿Buscas apoyo solidario?</h2>
          <p>Más de 150 personas reciben ayuda cada día. Cuéntanos qué necesitas y una persona de la fundación revisará tu caso.</p>
          <button className="enlace-flecha" onClick={() => ir('/postular')}>
            Postular aquí <span className="flecha">↗</span>
          </button>
        </div>
        <TarjetaApoyo />
      </section>
    </>
  );
};

export default Home;
