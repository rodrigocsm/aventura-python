import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: { default: "Aventura Python", template: "%s · Aventura Python" },
  description: "Aprenda Python em uma aventura com missões, medalhas e o robô Pixel.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-full focus:bg-sol focus:px-4 focus:py-2 focus:font-bold">Pular para o conteúdo</a>
        <Header />
        <main id="conteudo" className="mx-auto min-h-screen max-w-5xl animate-entrar px-5 pb-14 pt-[104px] motion-reduce:animate-none">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
