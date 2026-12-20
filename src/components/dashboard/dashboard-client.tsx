"use client";

import { LogOut, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { QuoteCard } from "@/components/dashboard/quote-card";
import { QuoteForm } from "@/components/dashboard/quote-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  type AuthUser,
  clearStoredUser,
  ensureSessionCookie,
  getStoredUser,
} from "@/lib/auth";
import {
  fetchQuotesFromApi,
  getStoredAuthors,
  getStoredQuotes,
  mergeAuthors,
  nextQuoteId,
  type Quote,
  saveStoredAuthors,
  saveStoredQuotes,
} from "@/lib/quotes";

export function DashboardClient() {
  const router = useRouter();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [authors, setAuthors] = useState<string[]>([]);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const savedUser = getStoredUser();

    if (!savedUser) {
      router.replace("/auth");
      return;
    }

    ensureSessionCookie();
    setUser(savedUser);
  }, [router]);

  useEffect(() => {
    if (!user) {
      return;
    }

    let cancelled = false;

    async function loadInitialData() {
      const savedQuotes = getStoredQuotes();
      const savedAuthors = getStoredAuthors();

      if (savedQuotes !== null) {
        const mergedAuthors = mergeAuthors(
          savedAuthors,
          savedQuotes.map((item) => item.author),
        );
        saveStoredAuthors(mergedAuthors);

        if (!cancelled) {
          setQuotes(savedQuotes);
          setAuthors(mergedAuthors);
          setLoading(false);
        }
        return;
      }

      try {
        const apiQuotes = await fetchQuotesFromApi(20);
        const mergedAuthors = mergeAuthors(
          savedAuthors,
          apiQuotes.map((item) => item.author),
        );

        saveStoredQuotes(apiQuotes);
        saveStoredAuthors(mergedAuthors);

        if (!cancelled) {
          setQuotes(apiQuotes);
          setAuthors(mergedAuthors);
        }
      } catch {
        if (!cancelled) {
          setError("Erro ao carregar as frases. Tente novamente.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadInitialData();

    return () => {
      cancelled = true;
    };
  }, [user]);

  function persistQuotesAndAuthor(nextQuotes: Quote[], authorToSave?: string) {
    setQuotes(nextQuotes);
    saveStoredQuotes(nextQuotes);

    if (authorToSave) {
      const mergedAuthors = mergeAuthors(authors, [authorToSave]);
      setAuthors(mergedAuthors);
      saveStoredAuthors(mergedAuthors);
    }
  }

  function handleCreateQuote(quote: string, author: string) {
    const newQuote: Quote = {
      id: nextQuoteId(quotes),
      quote,
      author,
    };

    persistQuotesAndAuthor([newQuote, ...quotes], author);
    setError("");
    setFeedback("Frase adicionada com sucesso.");
  }

  function handleUpdateQuote(id: number, quote: string, author: string) {
    const nextQuotes = quotes.map((item) =>
      item.id === id ? { ...item, quote, author } : item,
    );

    persistQuotesAndAuthor(nextQuotes, author);
    setEditingQuote(null);
    setError("");
    setFeedback("Frase atualizada com sucesso.");
  }

  function handleDeleteQuote(id: number) {
    const nextQuotes = quotes.filter((item) => item.id !== id);
    persistQuotesAndAuthor(nextQuotes);

    if (editingQuote?.id === id) {
      setEditingQuote(null);
    }

    setError("");
    setFeedback("Frase excluída com sucesso.");
  }

  function handleEditSelect(quote: Quote) {
    setEditingQuote(quote);
    setFeedback("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleReloadFromApi() {
    try {
      setSyncing(true);
      setError("");
      setFeedback("");

      const apiQuotes = await fetchQuotesFromApi(20);
      const mergedAuthors = mergeAuthors(
        authors,
        apiQuotes.map((item) => item.author),
      );

      saveStoredQuotes(apiQuotes);
      saveStoredAuthors(mergedAuthors);

      setQuotes(apiQuotes);
      setAuthors(mergedAuthors);
      setEditingQuote(null);
      setFeedback("Frases recarregadas da API DummyJSON.");
    } catch {
      setError("Não foi possível recarregar as frases da API.");
    } finally {
      setSyncing(false);
    }
  }

  function handleLogout() {
    clearStoredUser();
    router.replace("/auth");
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        Verificando autenticação...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-4xl space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-blue-400">Painel principal</p>
            <h1 className="text-3xl font-bold">Olá, {user.firstName}!</h1>
            <p className="mt-1 text-sm text-zinc-400">
              Usuário: {user.username}
            </p>
          </div>

          <Button variant="outline" onClick={handleLogout}>
            <LogOut />
            Sair
          </Button>
        </header>

        <section aria-label="Formulário de frases">
          <QuoteForm
            key={editingQuote?.id ?? "new"}
            editingQuote={editingQuote}
            authors={authors}
            onCreate={handleCreateQuote}
            onUpdate={handleUpdateQuote}
            onDelete={handleDeleteQuote}
            onCancelEdit={() => setEditingQuote(null)}
          />
        </section>

        {feedback && (
          <output className="block rounded-lg border border-emerald-900/60 bg-emerald-950/40 px-4 py-2.5 text-sm text-emerald-300">
            {feedback}
          </output>
        )}

        {error && (
          <p
            className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-2.5 text-sm text-red-300"
            role="alert"
          >
            {error}
          </p>
        )}

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold">Frases</h2>
                {!loading && <Badge variant="outline">{quotes.length}</Badge>}
              </div>
              <p className="text-sm text-zinc-400">
                Dados iniciais da API DummyJSON. Como{" "}
                <code className="font-mono text-zinc-300">/quotes</code> é
                somente leitura, criações, edições e exclusões são salvas
                localmente no navegador.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={syncing || loading}
              onClick={handleReloadFromApi}
            >
              <RefreshCw className={syncing ? "animate-spin" : undefined} />
              {syncing ? "Recarregando..." : "Recarregar da API"}
            </Button>
          </div>

          {loading && <p className="text-zinc-400">Carregando frases...</p>}

          {!loading && quotes.length === 0 && (
            <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/50 p-8 text-center text-sm text-zinc-400">
              Nenhuma frase cadastrada. Adicione uma nova frase acima ou
              recarregue os dados da API.
            </div>
          )}

          {!loading && quotes.length > 0 && (
            <div className="grid gap-4">
              {quotes.map((quote) => (
                <QuoteCard
                  key={quote.id}
                  quote={quote}
                  isEditing={editingQuote?.id === quote.id}
                  onEdit={handleEditSelect}
                  onDelete={handleDeleteQuote}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
