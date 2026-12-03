import type { ComponentProps } from "react";

export function Cartao({ className = "", ...resto }: ComponentProps<"div">) {
  return <div className={`rounded-3xl border-[3px] border-ink bg-white p-5 shadow-[0_6px_0_#1d2b4f] ${className}`} {...resto} />;
}
