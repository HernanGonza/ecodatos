import flor from '../assets/flor.svg';

// Logo del sistema: flor del Lapacho (vector oficial) + ECOdatos, igual que en los demás sistemas Eco.
// La flor no se recolorea, gira ni deforma (Brandbook p. 14).
export function Flor({ size = 36, className, style }) {
  return <img src={flor} alt="" aria-hidden="true" width={size} height={size} className={className} style={{ flexShrink: 0, ...style }} />;
}

export default function Logo({ grande = false, compacto = false }) {
  return (
    <span role="img" aria-label="ECOdatos" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', lineHeight: 1 }}>
      <Flor size={grande ? 48 : 36} />
      <span
        aria-hidden="true"
        className={compacto ? 'logo-texto-compacto' : undefined}
        style={{ fontWeight: 700, letterSpacing: '-0.02em', fontSize: grande ? '1.9rem' : '1.5rem' }}
      >
        <span style={{ color: 'var(--primary)' }}>ECO</span>
        <span style={{ color: 'var(--foreground)' }}>datos</span>
      </span>
    </span>
  );
}
