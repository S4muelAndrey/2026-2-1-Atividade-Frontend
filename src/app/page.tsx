import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 text-white">
      <Card className="w-full max-w-md border-zinc-800 bg-zinc-900 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            Samuel Andrey Teixeira Rigo
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Atividade de desenvolvimento frontend.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex justify-center">
          <Button render={<Link href="/auth" />} nativeButton={false}>
            Acessar conta
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
