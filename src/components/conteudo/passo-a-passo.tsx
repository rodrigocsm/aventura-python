import type { ReactNode } from "react";

export function PassoAPasso({ children }: { children: ReactNode }) {
  return (
    <section role="status" className="my-4 animate-entrar rounded-2xl border-[3px] border-ink bg-white p-4 motion-reduce:animate-none">
      <h2 className="mb-3 text-xl font-black text-ink">
        🧭 Vamos tentar juntos
      </h2>

      {children}
    </section>
  );
}