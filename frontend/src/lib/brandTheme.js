// Tema de Mantine con la marca del Ministerio (Brandbook 2024). Mismos valores que la wiki y los demás sistemas Eco.
import { createTheme } from '@mantine/core';

// Escala del verde institucional #3E6C51 (índice 6 en claro, 4 en oscuro, como --primary de la wiki).
const verde = ['#f0f6f2', '#dfeae3', '#c4d9cb', '#a5c8b3', '#86b99a', '#5f9377', '#3e6c51', '#345a44', '#2a4838', '#1f3329'];
// Grises cálidos de la marca (claro).
const gray = ['#f5f3ef', '#ece9e2', '#dedad0', '#cfd3c8', '#b3b9ad', '#8f9a92', '#5d6a62', '#46524b', '#2f3b34', '#1c2a22'];
// Fondos y bordes del modo oscuro (Mantine usa `dark`: 7 = fondo, 6 = tarjetas, 4 = bordes, 0 = texto).
const dark = ['#e9efe9', '#b4c4b9', '#96a79b', '#2e4035', '#243329', '#1b2a21', '#141f18', '#0d1611', '#0a110d', '#070c09'];

export const brandTheme = createTheme({
  primaryColor: 'verde',
  primaryShade: { light: 6, dark: 4 },
  fontFamily: "'Oak Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
  headings: { fontFamily: "'Oak Sans', system-ui, sans-serif", fontWeight: '700' },
  defaultRadius: 'md',
  radius: { xs: '0.3rem', sm: '0.5rem', md: '0.75rem', lg: '0.9rem', xl: '1.4rem' },
  cursorType: 'pointer',

  colors: {
    verde,
    // Alias transitorio: el código viejo todavía dice "cyan"; se va eliminando pantalla por pantalla.
    cyan: verde,
    gray,
    dark,
  },

  shadows: {
    xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    sm: '0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 6px 16px -6px rgb(0 0 0 / 0.14)',
    lg: '0 12px 30px -10px rgb(0 0 0 / 0.2)',
    xl: '0 30px 80px -20px rgb(0 0 0 / 0.35)',
  },

  components: {
    Button: {
      defaultProps: { fw: 600, radius: 'xl' },
      styles: { root: { transition: 'transform .15s, filter .15s, background-color .15s' } },
    },
    ActionIcon: { defaultProps: { radius: 'xl' } },
    TextInput: { styles: { input: { backgroundColor: 'var(--background)', borderColor: 'var(--input)' } } },
    PasswordInput: { styles: { input: { backgroundColor: 'var(--background)', borderColor: 'var(--input)' } } },
    NumberInput: { styles: { input: { backgroundColor: 'var(--background)', borderColor: 'var(--input)' } } },
    Textarea: { styles: { input: { backgroundColor: 'var(--background)', borderColor: 'var(--input)' } } },
    Select: {
      styles: {
        input: { backgroundColor: 'var(--background)', borderColor: 'var(--input)' },
        dropdown: { backgroundColor: 'var(--popover)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' },
        option: { borderRadius: '0.5rem' },
      },
    },
    Paper: { defaultProps: { withBorder: true, shadow: 'sm', radius: 'lg' }, styles: { root: { backgroundColor: 'var(--card)', borderColor: 'var(--border)' } } },
    Card: { defaultProps: { withBorder: true, shadow: 'sm', radius: 'lg' }, styles: { root: { backgroundColor: 'var(--card)', borderColor: 'var(--border)' } } },
    Checkbox: { styles: { input: { cursor: 'pointer', borderRadius: '4px' } } },
    Table: {
      defaultProps: { verticalSpacing: 'md', horizontalSpacing: 'md' },
      vars: () => ({ root: { '--table-bg': 'var(--card)', '--table-hover-color': 'var(--secondary)', '--table-border-color': 'var(--border)' } }),
      styles: {
        th: {
          textTransform: 'uppercase',
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.05em',
          backgroundColor: 'var(--secondary)',
          color: 'var(--muted-foreground)',
        },
      },
    },
    Modal: { defaultProps: { radius: 'xl', shadow: 'xl', overlayProps: { backgroundOpacity: 0.45, blur: 4 } }, styles: { title: { fontWeight: 700 }, content: { backgroundColor: 'var(--card)' }, header: { backgroundColor: 'var(--card)' } } },
    Drawer: {
      defaultProps: { position: 'right', size: 'lg', overlayProps: { backgroundOpacity: 0.45, blur: 4 } },
      styles: { content: { backgroundColor: 'var(--card)' }, header: { backgroundColor: 'var(--card)', borderBottom: '1px solid var(--border)' }, title: { flex: 1, minWidth: 0 } },
    },
    Tooltip: { defaultProps: { radius: 'md' } },
  },
});
