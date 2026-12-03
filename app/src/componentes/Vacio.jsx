// Marcador para lo que todavía no está construido, con la fase en la que llega.
export default function Vacio({ titulo, fase, children }) {
  return (
    <div className="vacio">
      <strong>{titulo}</strong>
      <p>{children}</p>
      {fase && <span className="etiqueta">Llega en la fase {fase}</span>}
    </div>
  );
}
