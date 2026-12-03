import { Botao } from "@/components/ui/botao";
import { Pixel } from "@/components/ui/pixel";

export function Hero() {
  return (
    <section aria-labelledby="titulo-hero" className="-mx-5 -mt-9 mb-8 overflow-hidden bg-gradient-to-b from-[#8fe3f0] via-[#d8f6fb] to-creme px-5 pt-11 text-center">
      <h1 id="titulo-hero" className="mx-auto mb-3 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">Sua aventura em Python começa aqui!</h1>
      <p className="mx-auto mb-5 max-w-2xl text-lg">
        Explore a Ilha dos Comandos, construa invenções na Guilda dos Inventores e crie seu próprio mundo na Academia dos Criadores.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Botao href="/mundo/ilha-dos-comandos" variante="verde" className="text-lg">Começar aventura</Botao>
        <Botao href="/mapa" variante="secundario">Ver mapa</Botao>
      </div>
      <div className="relative mx-auto mt-4 max-w-3xl">
        <svg viewBox="0 0 900 260" role="img" aria-label="Três mundos ligados por um caminho luminoso: ilha tropical, guilda de inventores e academia futurista" className="block h-auto w-full">
          <path d="M0 230 Q150 205 300 230 T600 230 T900 230 V260 H0Z" fill="#19b5c9" />
          <ellipse cx="150" cy="225" rx="135" ry="30" fill="#f5d98a" /><ellipse cx="150" cy="210" rx="105" ry="22" fill="#5fd38d" />
          <rect x="126" y="145" width="7" height="65" fill="#8a5a2b" /><path d="M130 150q-30-22-45-8q22-4 45 8zM130 150q30-26 49-9q-22-1-49 9z" fill="#1f9d55" />
          <rect x="172" y="180" width="40" height="30" fill="#ffb86b" /><path d="M166 182l26-22 26 22z" fill="#e5484d" />
          <ellipse cx="450" cy="225" rx="140" ry="32" fill="#d9a066" />
          <rect x="378" y="172" width="52" height="42" fill="#a8672f" /><path d="M370 174l34-28 34 28z" fill="#5d6b80" />
          <rect x="495" y="130" width="26" height="84" fill="#6e7787" /><path d="M489 132l19-30 19 30z" fill="#ff7a3d" />
          <circle cx="410" cy="150" r="18" fill="none" stroke="#5d6b80" strokeWidth="8" strokeDasharray="7 5" />
          <ellipse cx="750" cy="225" rx="140" ry="32" fill="#9a8cff" />
          <rect x="675" y="145" width="26" height="70" fill="#e8ecff" /><rect x="720" y="105" width="30" height="110" fill="#c9d1ff" /><rect x="770" y="150" width="30" height="65" fill="#e8ecff" />
          <g fill="#fff"><circle cx="690" cy="60" r="4" /><circle cx="760" cy="40" r="3" /><circle cx="830" cy="70" r="4" /></g>
          <path d="M690 60L760 40L830 70" stroke="#fff" strokeWidth="2" strokeDasharray="4 5" fill="none" />
          <path d="M150 215 C250 180 330 250 450 218 S650 180 750 215" fill="none" stroke="#ffe27a" strokeWidth="9" strokeLinecap="round" strokeDasharray="2 16" />
        </svg>
        <Pixel animado className="absolute bottom-[26%] right-[4%] h-auto w-[clamp(64px,11vw,115px)]" />
      </div>
    </section>
  );
}
