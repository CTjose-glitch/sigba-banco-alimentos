const Avatar = ({ usuario }) => (
  <span className="avatar">
    {usuario.foto ? (
      <img src={usuario.foto} alt="" />
    ) : (
      `${usuario.nombre[0]}${usuario.apellido[0]}`.toUpperCase()
    )}
  </span>
);

export default Avatar;
