import { useEffect } from 'react';
import { Flor } from './Logo';
import classes from './BrandLoader.module.css';

// Carga: la flor que respira, igual en todos los sistemas Eco. Avisa al terminar un mínimo de tiempo
// para que no parpadee cuando la sesión ya está lista.
const MINIMO_MS = 900;

export default function BrandLoader({ onFinished }) {
  useEffect(() => {
    const t = setTimeout(() => onFinished?.(), MINIMO_MS);
    return () => clearTimeout(t);
  }, [onFinished]);

  return (
    <div className={classes.overlay} role="status" aria-label="Cargando">
      <Flor size={72} className={classes.flor} />
      <p className={classes.texto}>Cargando…</p>
    </div>
  );
}
