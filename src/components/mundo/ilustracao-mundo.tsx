const CENAS: Record<string, { fundo: string; chao: string; alt: string; formas: React.ReactNode }> = {
  "ilha-dos-comandos": {
    fundo: "#bdeffa", chao: "#5fd38d", alt: "Pequena ilha com palmeira, vila e baú",
    formas: (<><rect x="150" y="50" width="8" height="62" fill="#8a5a2b" /><path d="M154 54q-40-30-60-10q30-5 60 10zM154 54q40-35 65-12q-30-2-65 12z" fill="#1f9d55" /><rect x="300" y="80" width="50" height="32" fill="#ffb86b" /><path d="M292 82l33-28 33 28z" fill="#e5484d" /><rect x="220" y="95" width="30" height="18" rx="4" fill="#b8742a" /></>),
  },
  "guilda-dos-inventores": {
    fundo: "#ffd9a8", chao: "#b8742a", alt: "Oficinas com engrenagens e poções",
    formas: (<><rect x="40" y="55" width="110" height="58" fill="#a8672f" /><path d="M30 57l65-36 65 36z" fill="#5d6b80" /><rect x="210" y="65" width="100" height="48" fill="#8a8f99" /><circle cx="175" cy="50" r="22" fill="none" stroke="#5d6b80" strokeWidth="9" strokeDasharray="8 6" /><rect x="470" y="80" width="18" height="30" rx="7" fill="#7b5cff" /><rect x="498" y="88" width="18" height="22" rx="7" fill="#2fbf71" /></>),
  },
  "academia-dos-criadores": {
    fundo: "#2b2470", chao: "#5a3fd6", alt: "Torres tecnológicas, tela holográfica e constelações",
    formas: (<><g fill="#fff"><circle cx="40" cy="22" r="3" /><circle cx="100" cy="44" r="4" /><circle cx="160" cy="18" r="3" /></g><rect x="90" y="68" width="30" height="52" fill="#e8ecff" /><rect x="240" y="36" width="38" height="84" fill="#c9d1ff" /><rect x="420" y="60" width="34" height="60" fill="#e8ecff" /><path d="M310 52l70 8v38l-70 8z" fill="#19b5c9" opacity=".5" stroke="#fff" strokeWidth="3" /></>),
  },
};

export function IlustracaoMundo({ mundoId }: { mundoId: string }) {
  const c = CENAS[mundoId];
  if (!c) return null;
  return (
    <svg viewBox="0 0 560 150" role="img" aria-label={c.alt} className="mb-5 block h-auto w-full max-w-xl rounded-2xl border-[3px] border-ink">
      <rect width="560" height="150" fill={c.fundo} />
      <ellipse cx="280" cy="125" rx="250" ry="30" fill={c.chao} />
      {c.formas}
    </svg>
  );
}
