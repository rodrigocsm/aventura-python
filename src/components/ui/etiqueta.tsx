import type { ComponentProps } from "react";

export function Etiqueta({ className = "", ...resto }: ComponentProps<"span">) {
  return <span className={`inline-block rounded-full bg-white px-3 py-0.5 text-sm font-extrabold text-ink ${className}`} {...resto} />;
}
