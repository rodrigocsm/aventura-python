import type { ReactNode } from "react";
import { Pixel } from "@/components/ui/pixel";

export function DicaDoPixel({ children }: { children: ReactNode }) {
  return (
    <aside className="my-4 flex items-start gap-3 rounded-2xl border-[3px] border-mar bg-mar/10 p-4">
      <Pixel className="h-14 w-14 shrink-0" />
      <div><p className="mb-1 font-black">Dica do Pixel</p>{children}</div>
    </aside>
  );
}
