// Contenedor común de login / registro / recuperar contraseña
const AuthLayout = ({ titulo, subtitulo, children }) => (
  <section className="auth">
    <div className="auth-tarjeta">
      <div className="auth-logo">
        <span className="logo">
          <span className="logo-marca">A&amp;C</span>
          Alimenta y Comparte
        </span>
      </div>
      <div className="auth-titulo">
        <h2>{titulo}</h2>
        {subtitulo && <p>{subtitulo}</p>}
      </div>
      {children}
    </div>
  </section>
);

export default AuthLayout;
