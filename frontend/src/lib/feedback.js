// Todas las alertas, confirmaciones y avisos de la app pasan por acá (SweetAlert2 con la marca), igual que en la wiki.
// Los estilos viven en index.css (.eco-swal / .eco-toast) y leen las variables del tema, así respetan el modo oscuro.
import Swal from 'sweetalert2';

const base = Swal.mixin({
  buttonsStyling: false,
  reverseButtons: true,
  focusCancel: false,
  customClass: { popup: 'eco-swal', confirmButton: 'swal2-confirm', cancelButton: 'swal2-cancel' },
  showClass: { popup: 'swal2-show' },
});

const toastBase = Swal.mixin({
  toast: true,
  position: 'bottom',
  showConfirmButton: false,
  timer: 3200,
  timerProgressBar: true,
  customClass: { popup: 'eco-toast' },
  didOpen: (el) => {
    el.addEventListener('mouseenter', Swal.stopTimer);
    el.addEventListener('mouseleave', Swal.resumeTimer);
  },
});

/** Confirmación. `peligro`: acción destructiva (botón rojo e ícono de advertencia). Devuelve true/false. */
export async function confirmar({ titulo, texto, confirmar = 'Confirmar', cancelar = 'Cancelar', peligro = false }) {
  const r = await base.fire({
    title: titulo,
    text: texto,
    icon: peligro ? 'warning' : 'question',
    iconColor: peligro ? 'var(--destructive)' : 'var(--primary)',
    showCancelButton: true,
    confirmButtonText: confirmar,
    cancelButtonText: cancelar,
    customClass: {
      popup: 'eco-swal',
      confirmButton: peligro ? 'swal2-confirm swal-peligro' : 'swal2-confirm',
      cancelButton: 'swal2-cancel',
    },
  });
  return r.isConfirmed;
}

/** Atajo para borrados: "¿Borrar X?" con botón rojo. */
export const confirmarBorrado = (que, detalle) =>
  confirmar({ titulo: `¿Borrar ${que}?`, texto: detalle ?? 'Esta acción no se puede deshacer.', confirmar: 'Sí, borrar', peligro: true });

export async function pedirTexto({ titulo, texto, etiqueta, tipo = 'text', minimo, confirmar = 'Aceptar', valor }) {
  const r = await base.fire({
    title: titulo,
    text: texto,
    input: tipo,
    inputLabel: etiqueta,
    inputValue: valor,
    inputAttributes: { autocomplete: 'off', autocapitalize: 'off' },
    showCancelButton: true,
    confirmButtonText: confirmar,
    cancelButtonText: 'Cancelar',
    inputValidator: (v) => (minimo && v.length < minimo ? `Mínimo ${minimo} caracteres` : undefined),
  });
  return r.isConfirmed ? String(r.value) : null;
}

export const alerta = (titulo, texto, icono = 'info') =>
  base.fire({ title: titulo, text: texto, icon: icono, confirmButtonText: 'Entendido' });

export const toast = {
  ok: (t) => toastBase.fire({ icon: 'success', title: t }),
  error: (t) => toastBase.fire({ icon: 'error', title: t, timer: 5000 }),
  info: (t) => toastBase.fire({ icon: 'info', title: t }),
};
