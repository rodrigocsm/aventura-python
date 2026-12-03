import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-extrabold text-center transition hover:-translate-y-0.5 active:translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-uva disabled:cursor-not-allowed disabled:opacity-60";
const variantes = {
  primario: "bg-sol text-ink shadow-[0_4px_0_#d69e00]",
  verde: "bg-folha text-white shadow-[0_6px_0_#1c8a50]",
  secundario: "bg-white text-ink shadow-[0_4px_0_#b8c4e0]",
};
const tamanhos = { normal: "px-6 py-3", grande: "w-full px-8 py-4 text-xl", pequeno: "px-4 py-2 text-sm" };

type Props = {
  variante?: keyof typeof variantes;
  tamanho?: keyof typeof tamanhos;
  href?: string;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<"button">, "className" | "children">;

export function Botao({ variante = "primario", tamanho = "normal", href, className = "", children, ...resto }: Props) {
  const classes = `${base} ${variantes[variante]} ${tamanhos[tamanho]} ${className}`;
  if (href) return <Link href={href} className={classes}>{children}</Link>;
  return <button type="button" className={classes} {...resto}>{children}</button>;
}
