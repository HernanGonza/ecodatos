import PatronFlores from './PatronFlores';
import misiones from '../assets/misiones.svg';
import classes from './Footer.module.css';

// Pie de página con el patrón de flores del Key Visual y la firma de Misiones (igual que en los demás sistemas Eco).
export default function Footer() {
  return (
    <footer className={classes.footer}>
      <PatronFlores className={classes.patron} />
      <div className={classes.contenido}>
        <p className={classes.texto}>
          <strong>ECOdatos</strong>
          <span className={classes.punto}>·</span>
          Ministerio de Ecología y Recursos Naturales Renovables de Misiones
        </p>
        {/* La firma de Misiones no se recolorea: va sobre una placa clara. */}
        <img src={misiones} alt="Misiones, Gobierno de la Provincia" className={classes.firma} />
      </div>
    </footer>
  );
}
