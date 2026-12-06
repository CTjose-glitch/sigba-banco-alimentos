// Campo de formulario reutilizable: input, textarea o select
const Campo = ({ etiqueta, opcional = false, como = 'input', opciones = [], ...props }) => (
  <label className="campo">
    <span className="campo-etiqueta">
      {etiqueta}
      {opcional && <em> · opcional</em>}
    </span>
    {como === 'textarea' && <textarea rows="3" {...props} />}
    {como === 'select' && (
      <select {...props}>
        <option value="">Selecciona…</option>
        {opciones.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    )}
    {como === 'input' && <input {...props} />}
  </label>
);

export default Campo;
