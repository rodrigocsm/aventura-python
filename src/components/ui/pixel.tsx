/** Pixel, o robô mascote. */
export function Pixel({ className = "", animado = false }: { className?: string; animado?: boolean }) {
  return (
    <svg viewBox="0 0 160 170" role="img" aria-label="Pixel, o robô amigo" className={`${animado ? "animate-flutuar motion-reduce:animate-none" : ""} ${className}`}>
      <line x1="80" y1="14" x2="80" y2="34" stroke="#1d2b4f" strokeWidth="4" />
      <circle cx="80" cy="12" r="8" fill="#ffc83d" />
      <rect x="30" y="34" width="100" height="84" rx="42" fill="#fff" stroke="#1d2b4f" strokeWidth="4" />
      <rect x="42" y="48" width="76" height="46" rx="23" fill="#2f7bff" />
      <circle cx="65" cy="70" r="12" fill="#fff" /><circle cx="95" cy="70" r="12" fill="#fff" />
      <circle cx="67" cy="72" r="6" fill="#1d2b4f" /><circle cx="97" cy="72" r="6" fill="#1d2b4f" />
      <path d="M68 86q12 8 24 0" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="46" y="118" width="68" height="34" rx="16" fill="#2f7bff" stroke="#1d2b4f" strokeWidth="4" />
      <rect x="118" y="100" width="26" height="12" rx="6" fill="#fff" stroke="#1d2b4f" strokeWidth="3" />
      <rect x="2" y="122" width="40" height="26" rx="4" fill="#d9e3ff" stroke="#1d2b4f" strokeWidth="3" transform="rotate(-12 22 135)" />
    </svg>
  );
}
