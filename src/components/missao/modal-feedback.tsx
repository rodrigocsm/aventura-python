"use client";
import { Modal } from "@/components/ui/modal";

type Props = { aberto: boolean; aoFechar: () => void; titulo: string; mensagem: string };

export function ModalFeedback({ aberto, aoFechar, titulo, mensagem }: Props) {
  return <Modal aberto={aberto} aoFechar={aoFechar} titulo={titulo}><p>{mensagem}</p></Modal>;
}
