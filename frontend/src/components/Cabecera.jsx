import { Button } from '@mantine/core';
import { IconLogout } from '@tabler/icons-react';
import Logo from './Logo';
import ThemeSwitcher from './ThemeSwitcher';
import classes from './Cabecera.module.css';

// Barra superior fija, igual a la de los demás sistemas Eco: logo a la izquierda, acciones a la derecha.
export default function Cabecera({ nombre, rol, onSalir }) {
  return (
    <header className={classes.cabecera}>
      <Logo compacto />
      <div className={classes.acciones}>
        <ThemeSwitcher />
        {nombre && (
          <div className={classes.usuario}>
            <span className={classes.nombre}>{nombre}</span>
            {rol && <span className={classes.rol}>{rol}</span>}
          </div>
        )}
        <Button variant="default" radius="xl" size="sm" leftSection={<IconLogout size={16} />} onClick={onSalir}>
          Cerrar sesión
        </Button>
      </div>
    </header>
  );
}
