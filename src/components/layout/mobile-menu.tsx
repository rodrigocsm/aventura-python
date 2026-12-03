"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export const LINKS = [
  { href: "/", rotulo: "Início" },
  { href: "/mapa", rotulo: "Mapa" },
  { href: "/progresso", rotulo: "Progresso" },
  { href: "/ajuda", rotulo: "Ajuda" },
];

const ativo = (atual: string, href: string) =>
  href === "/" ? atual === "/" : atual.startsWith(href) || (href === "/mapa" && /^\/(mundo|missao)/.test(atual));

export function MobileMenu() {
  const [aberto, setAberto] = useState(false);
  const atual = usePathname();
  return (
    <div className="md:hidden">
      <button
        type="button" aria-expanded={aberto} aria-controls="menu-movel" onClick={() => setAberto(!aberto)}
        className="rounded-xl bg-mar px-4 py-2 font-extrabold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-uva"
      >
        ☰ Menu
      </button>
      {aberto && (
        <nav id="menu-movel" aria-label="Principal" className="absolute inset-x-0 top-full flex flex-col gap-1 border-b-[3px] border-sol bg-white p-4">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setAberto(false)} aria-current={ativo(atual, l.href) ? "page" : undefined}
              className="rounded-full px-4 py-2 font-extrabold aria-[current=page]:bg-ink aria-[current=page]:text-white">
              {l.rotulo}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
