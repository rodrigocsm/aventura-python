import { mundos } from "@/lib/content";
import { CartaoMundo } from "./cartao-mundo";

export function MapaMundos() {
  return (
    <div className="relative mt-9 grid grid-cols-1 gap-11 md:grid-cols-3 md:gap-14">
      {/* caminho luminoso: vertical no celular, horizontal no desktop */}
      <div aria-hidden="true" className="absolute inset-y-5 left-1/2 w-4 -translate-x-1/2 rounded-full bg-[repeating-linear-gradient(#ffc83d_0_16px,#fff_16px_26px)] shadow-[0_0_16px_#ffc83d] md:inset-x-[10%] md:inset-y-auto md:top-[70px] md:h-4 md:w-auto md:translate-x-0 md:bg-[repeating-linear-gradient(90deg,#ffc83d_0_16px,#fff_16px_26px)]" />
      {mundos.map((m, i) => <CartaoMundo key={m.id} mundo={m} voceEstaAqui={i === 0} />)}
    </div>
  );
}
