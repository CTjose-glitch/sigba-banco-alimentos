const REDES = [
  { nombre: 'Instagram', url: 'https://instagram.com' },
  { nombre: 'Facebook', url: 'https://facebook.com' },
  { nombre: 'YouTube', url: 'https://youtube.com' },
];

const Footer = () => (
  <footer className="footer">
    <div className="footer-interior">
      <div>
        <strong>Fundación Alimenta y Comparte</strong>
        <p>Creada en 2018 · La Paz, Bolivia</p>
      </div>
      <p className="footer-frase">Compartir un alimento es multiplicar la esperanza.</p>
      <nav className="footer-redes" aria-label="Redes sociales">
        {REDES.map((r) => (
          <a key={r.nombre} href={r.url} target="_blank" rel="noreferrer">{r.nombre}</a>
        ))}
      </nav>
    </div>
  </footer>
);

export default Footer;
