// Patrón de flores del Key Visual (Brandbook p. 17), con degradé de desvanecido. Igual que en la wiki.
export default function PatronFlores({ className, style }) {
  const filas = 7;
  const cols = 14;
  return (
    <div className={className} style={{ pointerEvents: 'none', userSelect: 'none', ...style }} aria-hidden="true">
      <svg viewBox="0 0 700 330" style={{ width: '100%', height: '100%' }} preserveAspectRatio="xMaxYMid slice">
        <defs>
          <linearGradient id="fadeFlores" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.65" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id="maskFlores"><rect width="700" height="330" fill="url(#fadeFlores)" /></mask>
          <symbol id="flor5" viewBox="0 0 100 100">
            {[0, 72, 144, 216, 288].map((r) => (
              <path key={r} transform={`rotate(${r} 50 50)`} d="M50 50 C37 41 28 22 36 11 C41 5 47 8 50 12 C53 8 59 5 64 11 C72 22 63 41 50 50Z" />
            ))}
            <circle cx="50" cy="50" r="6" fill="#3e6c51" />
          </symbol>
        </defs>
        <g mask="url(#maskFlores)" fill="currentColor">
          {Array.from({ length: filas }).flatMap((_, y) =>
            Array.from({ length: cols }).map((__, x) => (
              <use key={`${x}-${y}`} href="#flor5" x={x * 50 + (y % 2 ? 25 : 0)} y={y * 46} width="40" height="40" />
            )),
          )}
        </g>
      </svg>
    </div>
  );
}
