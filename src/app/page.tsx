import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 py-12 font-serif text-white">
      <section className="w-full max-w-3xl">
        <p className="mb-6 text-xs font-medium tracking-[0.22em] text-blue-400 uppercase sm:text-sm sm:tracking-[0.3em]">
          Atividade de Programação Orientada a Serviços
        </p>

        <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">
          Olá, eu sou
          <span className="block text-blue-400">Samuel Andrey.</span>
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-400">
          Este é meu projeto de desenvolvimento frontend com Next.js,
          TypeScript, Tailwind CSS e shadcn/ui.
        </p>

        <div className="mt-10">
          <Button
            render={<Link href="/auth" />}
            nativeButton={false}
            className="border-zinc-800 bg-zinc-900 px-3 text-zinc-100 hover:bg-zinc-800 hover:text-white"
          >
            Acessar minha conta
          </Button>
        </div>

        <footer className="mt-20 border-t border-zinc-800 pt-6 text-sm text-zinc-500 sm:mt-24">
          IFRN · Informática para Internet
        </footer>
      </section>
    </main>
  );
}
