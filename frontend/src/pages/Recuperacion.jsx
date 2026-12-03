import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button, PasswordInput, Alert, Paper,
  Stack, Text, List, ThemeIcon
} from '@mantine/core';
import { IconAlertCircle, IconCheck, IconLock, IconX, IconCircleCheck } from '@tabler/icons-react';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import ThemeSwitcher from '../components/ThemeSwitcher';
import Logo, { Flor } from '../components/Logo';
import patron from '../assets/patron-flores.svg';
import classes from './Login.module.css';

export default function Recuperacion() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);


  // Validaciones en tiempo real
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    match: password === confirmPassword && password.length > 0
  };

  const allValid = Object.values(checks).every(Boolean);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'PASSWORD_RECOVERY') {
        console.log("Evento de recuperación detectado");
      }
    });

    const checkInitialSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session && !window.location.hash) {
        setError("Acceso denegado o enlace expirado.");
      }
    };
    
    checkInitialSession();
    return () => subscription.unsubscribe();
  }, []);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!allValid) return;

    setLoading(true);
    setError(null);

    const { error: updateError } = await supabase.auth.updateUser({ 
      password: password 
    });

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
      setTimeout(async () => {
        await supabase.auth.signOut();
        navigate('/');
      }, 3000);
    }
  };

  const Requirement = ({ met, label }) => (
    <List.Item
      icon={
        <ThemeIcon color={met ? 'verde' : 'gray'} size={16} radius="xl">
          {met ? <IconCheck size={12} /> : <IconX size={12} />}
        </ThemeIcon>
      }
    >
      <Text size="xs" c={met ? 'verde' : 'dimmed'} fw={met ? 700 : 400}>
        {label}
      </Text>
    </List.Item>
  );

  return (
    <main className={classes.main}>
      <section className={classes.panel}>
        <div aria-hidden className={classes.panelFondo} style={{ backgroundImage: `url(${patron})` }} />
        <div className={classes.panelDegrade} />
        <Flor size={112} className="flor-entrada" />
        <div>
          <p className={classes.panelEtiqueta}>Ecología Misiones · ECOdatos</p>
          <h1 className={classes.panelTitulo}>Los datos del <span>Ministerio</span>, en un solo lugar.</h1>
          <p className={classes.panelTexto}>Formularios, registros y mapas del Observatorio Ambiental.</p>
        </div>
      </section>

      <section className={classes.columna}>
        <div className={classes.tema}><ThemeSwitcher /></div>
        <motion.div
          className={classes.formulario}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={classes.logo}><Logo grande /></div>
          <h2 className={classes.titulo}>Restablecer contraseña</h2>
          <p className={classes.subtitulo}>Creá una contraseña segura para tu cuenta.</p>

          {success ? (
            <Stack align="center" py="md" gap="xs">
              <IconCircleCheck size={48} color="var(--primary)" />
              <Text fw={700} ta="center">¡Contraseña actualizada!</Text>
              <Text size="sm" c="dimmed" ta="center">Cerrando sesión y redirigiendo...</Text>
            </Stack>
          ) : (
            <form onSubmit={handleUpdatePassword}>
              <Stack gap="md">
                <PasswordInput
                  label="Nueva contraseña"
                  placeholder="••••••••"
                  required
                  size="md"
                  radius="xl"
                  value={password}
                  onChange={(e) => setPassword(e.currentTarget.value)}
                  leftSection={<IconLock size={18} />}
                />
                <PasswordInput
                  label="Confirmar contraseña"
                  placeholder="••••••••"
                  required
                  size="md"
                  radius="xl"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.currentTarget.value)}
                  leftSection={<IconLock size={18} />}
                  error={!checks.match && confirmPassword.length > 0 ? "No coinciden" : null}
                />

                <Paper withBorder p="sm" radius="lg" bg="var(--secondary)">
                  <Text size="xs" fw={700} mb={8} c="dimmed">Requisitos</Text>
                  <List spacing="xs" size="sm" center>
                    <Requirement met={checks.length} label="Mínimo 8 caracteres" />
                    <Requirement met={checks.upper} label="Una letra mayúscula" />
                    <Requirement met={checks.number} label="Al menos un número" />
                    <Requirement met={checks.special} label="Un carácter especial" />
                    <Requirement met={checks.match} label="Las contraseñas coinciden" />
                  </List>
                </Paper>

                {error && (
                  <Alert color="red" variant="light" radius="lg" icon={<IconAlertCircle size={20} />}>
                    <Text size="xs" fw={600}>{error}</Text>
                  </Alert>
                )}

                <Button type="submit" fullWidth size="md" loading={loading} disabled={!allValid} fw={700}>
                  Actualizar y salir
                </Button>
              </Stack>
            </form>
          )}
        </motion.div>
      </section>
    </main>
  );
}
