import { motion } from 'framer-motion';
import classes from './TarjetaEco.module.css';

// Tarjeta de los sistemas Eco (la misma del portal): superficie blanca, borde fino, radio grande, ícono verde,
// y al pasar el mouse sube un poco, se marca el borde y aparece la barra amarilla abajo.
// Si recibe `onClick` toda la tarjeta es accionable; `acciones` son botones propios dentro de la tarjeta.
export default function TarjetaEco({ icono, titulo, descripcion, insignias, acciones, onClick, gris = false, delay = 0 }) {
  const accionable = typeof onClick === 'function';
  const alTeclear = (e) => {
    if (accionable && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick(e);
    }
  };
  return (
    <motion.li
      className={classes.celda}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(delay, 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className={`${classes.tarjeta} ${accionable ? classes.clic : ''} ${gris ? classes.gris : ''}`}
        onClick={accionable ? onClick : undefined}
        onKeyDown={alTeclear}
        role={accionable ? 'button' : undefined}
        tabIndex={accionable ? 0 : undefined}
      >
        <div className={classes.cabecera}>
          <span className={classes.icono}>{icono}</span>
          {insignias && <div className={classes.insignias}>{insignias}</div>}
        </div>
        <span className={classes.nombre}>{titulo}</span>
        {descripcion && <span className={classes.desc}>{descripcion}</span>}
        {acciones && (
          <div className={classes.acciones} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
            {acciones}
          </div>
        )}
      </div>
    </motion.li>
  );
}
