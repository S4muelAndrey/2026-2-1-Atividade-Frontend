"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginWithDummyJson, saveStoredUser } from "@/lib/auth";

type FieldErrors = {
  username?: string;
  password?: string;
};

function validateCredentials(username: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedUsername = username.trim();

  if (!trimmedUsername) {
    errors.username = "Informe seu apelido (usuário).";
  } else if (trimmedUsername.length < 3) {
    errors.username = "O apelido deve ter pelo menos 3 caracteres.";
  }

  if (!password.trim()) {
    errors.password = "Informe sua senha.";
  } else if (password.trim().length < 4) {
    errors.password = "A senha deve ter pelo menos 4 caracteres.";
  }

  return errors;
}

export function LoginForm() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const errors = validateCredentials(username, password);
    setFieldErrors(errors);

    if (errors.username || errors.password) {
      return;
    }

    try {
      setLoading(true);
      const user = await loginWithDummyJson(username, password);
      saveStoredUser(user);
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível realizar o login.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md border-zinc-800 bg-zinc-900 text-white">
      <CardHeader>
        <CardTitle className="text-2xl">Acessar conta</CardTitle>
        <CardDescription className="text-zinc-400">
          Entre com seu usuário e senha.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="username">Usuário</Label>
            <Input
              id="username"
              name="username"
              autoComplete="username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({ ...prev, username: undefined }));
                }
              }}
              placeholder="Digite seu usuário"
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={
                fieldErrors.username ? "username-error" : undefined
              }
            />
            {fieldErrors.username && (
              <p
                id="username-error"
                className="text-xs text-red-400"
                role="alert"
              >
                {fieldErrors.username}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="Digite sua senha"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "password-error" : undefined
              }
            />
            {fieldErrors.password && (
              <p
                id="password-error"
                className="text-xs text-red-400"
                role="alert"
              >
                {fieldErrors.password}
              </p>
            )}
          </div>

          {error && (
            <p
              className="rounded-lg border border-red-900/60 bg-red-950/40 px-3 py-2 text-sm text-red-300"
              role="alert"
            >
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        <p className="mt-4 text-center text-xs text-zinc-500">
          Teste DummyJSON: usuário{" "}
          <span className="font-mono text-zinc-300">emilys</span> · senha{" "}
          <span className="font-mono text-zinc-300">emilyspass</span>
        </p>

        <p className="mt-4 text-center text-sm text-zinc-400">
          <Link href="/" className="transition-colors hover:text-white">
            Voltar para o início
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
