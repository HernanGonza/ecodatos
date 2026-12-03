import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, TextInput, PasswordInput, Stack, Group } from '@mantine/core';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import ThemeSwitcher from '../components/ThemeSwitcher';
import Logo, { Flor } from '../components/Logo';
import patron from '../assets/patron-flores.svg';
import { alerta, pedirTexto, toast } from '../lib/feedback';
import BrandLoader from '../components/BrandLoader';
import classes from './Login.module.css';

export default function Login() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  // Si llega desde ECOportal, la dirección trae el token en el hash: se muestra la carga en vez del formulario.
  const [vieneDelPortal] = useState(() => window.location.hash.includes('access_token='));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [sacudir, setSacudir] = useState(0);

  useEffect(() => {
    // Redirigir si ya está logueado y no está en un flujo de recuperación
    if (user && !window.location.hash.includes('type=recovery')) {
      navigate('/formularios');
    }
  }, [user, navigate]);

  const entrando = !!user || (vieneDelPortal && authLoading);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (loginError) {
      const mensaje = loginError.message === 'Invalid login credentials'
        ? 'Credenciales incorrectas. Verifique sus datos.'
        : loginError.message;
      setPassword('');
      setSacudir((n) => n + 1);
      setLoading(false);
      alerta('Revise los datos', mensaje, 'error');
    }
  };

  const handleForgotPassword = async () => {
    const correo = await pedirTexto({
      titulo: 'Recuperar contraseña',
      texto: 'Ingresá tu correo y te enviaremos un enlace para restablecerla.',
      etiqueta: 'Correo de tu cuenta',
      valor: email,
      confirmar: 'Enviar enlace',
    });
    if (!correo) return;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(correo.trim(), {
      // Importante: Redirige a la página de recuperación
      redirectTo: `${window.location.origin}/recuperacion`,
    });
    if (resetError) alerta('No se pudo enviar', resetError.message, 'error');
    else toast.ok('Enlace enviado: revisá tu bandeja de entrada');
  };

  if (entrando && !window.location.hash.includes('type=recovery')) return (
      <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: 'var(--background)' }}>
        <BrandLoader />
      </div>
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
          <h2 className={classes.titulo}>Ingresar</h2>
          <p className={classes.subtitulo}>Con tu cuenta de ECOdatos.</p>

          <motion.form
            key={sacudir}
            animate={sacudir ? { x: [0, -10, 10, -6, 6, 0] } : {}}
            transition={{ duration: 0.4 }}
            onSubmit={handleLogin}
          >
            <Stack gap="md">
              <TextInput
                label="Correo electrónico"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                size="md"
                radius="xl"
              />
              <PasswordInput
                label="Contraseña"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                size="md"
                radius="xl"
              />
              <Group justify="flex-end" mt={-6}>
                <button type="button" className={classes.olvido} onClick={handleForgotPassword}>
                  ¿Olvidaste tu contraseña?
                </button>
              </Group>
              <Button type="submit" size="md" fullWidth loading={loading} mt="xs">
                Ingresar
              </Button>
            </Stack>
          </motion.form>

        </motion.div>
      </section>
    </main>
  );
}
