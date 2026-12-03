"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LINKS, MobileMenu } from "./mobile-menu";

export function Header() {
  const atual = usePathname();
  const ativo = (href: string) =>
    href === "/" ? atual === "/" : atual.startsWith(href) || (href === "/mapa" && /^\/(mundo|missao)/.test(atual));
  return (
    <header className="fixed inset-x-0 top-0 z-20 border-b-[3px] border-sol bg-white/95">
      <div className="relative mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-2">
        <Link href="/" className="flex items-center gap-2 text-xl font-black text-ink">
          <span aria-hidden="true">🤖</span> Aventura Python
        </Link>
        <nav aria-label="Principal" className="hidden gap-1 md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} aria-current={ativo(l.href) ? "page" : undefined}
              className="rounded-full px-4 py-2 font-extrabold transition hover:bg-mar/20 aria-[current=page]:bg-ink aria-[current=page]:text-white">
              {l.rotulo}
            </Link>
          ))}
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
