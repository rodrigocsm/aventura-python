import { Hero } from "@/components/home/hero";
import { PrimeiraMissao } from "@/components/home/primeira-missao";
import { MundosDestaque } from "@/components/home/mundos-destaque";

export default function Inicio() {
  return (
    <>
      <Hero />
      <PrimeiraMissao />
      <MundosDestaque />
    </>
  );
}
