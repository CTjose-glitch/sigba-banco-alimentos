const Aviso = ({ tipo = 'error', children }) =>
  children ? <p className={`aviso aviso-${tipo}`} role="status">{children}</p> : null;

export default Aviso;
