import classes from './TituloPanel.module.css';

// Título de modales y cajones: ícono verde en un cuadrito suave + texto normal (sin mayúsculas), como en la wiki.
export default function TituloPanel({ icono, titulo, subtitulo }) {
  return (
    <div className={classes.fila}>
      {icono && <span className={classes.icono}>{icono}</span>}
      <div className={classes.textos}>
        <div className={classes.titulo}>{titulo}</div>
        {subtitulo && <div className={classes.sub}>{subtitulo}</div>}
      </div>
    </div>
  );
}
