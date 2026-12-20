"use client";

import { Plus, Save, Trash2, X } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import type { Quote } from "@/lib/quotes";

type QuoteFormProps = {
  editingQuote: Quote | null;
  authors: string[];
  onCreate: (quote: string, author: string) => void;
  onUpdate: (id: number, quote: string, author: string) => void;
  onDelete: (id: number) => void;
  onCancelEdit: () => void;
};

type FieldErrors = {
  quote?: string;
  author?: string;
};

function validateQuoteFields(quote: string, author: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedQuote = quote.trim();
  const trimmedAuthor = author.trim();

  if (!trimmedQuote) {
    errors.quote = "Informe o texto da frase.";
  } else if (trimmedQuote.length < 5) {
    errors.quote = "A frase deve ter pelo menos 5 caracteres.";
  } else if (trimmedQuote.length > 500) {
    errors.quote = "A frase deve ter no máximo 500 caracteres.";
  }

  if (!trimmedAuthor) {
    errors.author = "Informe o nome do autor.";
  } else if (trimmedAuthor.length < 2) {
    errors.author = "O autor deve ter pelo menos 2 caracteres.";
  } else if (trimmedAuthor.length > 100) {
    errors.author = "O autor deve ter no máximo 100 caracteres.";
  }

  return errors;
}

export function QuoteForm({
  editingQuote,
  authors,
  onCreate,
  onUpdate,
  onDelete,
  onCancelEdit,
}: QuoteFormProps) {
  const isEditing = editingQuote !== null;

  const [quoteText, setQuoteText] = useState(editingQuote?.quote ?? "");
  const [author, setAuthor] = useState(editingQuote?.author ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const authorSuggestions = useMemo(() => {
    const query = author.trim().toLowerCase();
    const matches = query
      ? authors.filter(
          (item) =>
            item.toLowerCase().includes(query) && item.toLowerCase() !== query,
        )
      : authors;

    return matches.slice(0, 8);
  }, [author, authors]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateQuoteFields(quoteText, author);
    setErrors(nextErrors);

    if (nextErrors.quote || nextErrors.author) {
      return;
    }

    const trimmedQuote = quoteText.trim();
    const trimmedAuthor = author.trim();

    if (editingQuote) {
      onUpdate(editingQuote.id, trimmedQuote, trimmedAuthor);
    } else {
      onCreate(trimmedQuote, trimmedAuthor);
      setQuoteText("");
      setAuthor("");
    }

    setErrors({});
    setConfirmingDelete(false);
  }

  function handleConfirmDelete() {
    if (!editingQuote) {
      return;
    }

    onDelete(editingQuote.id);
    setConfirmingDelete(false);
  }

  return (
    <Card className="border-zinc-800 bg-zinc-900 text-white">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg">
              {isEditing ? "Editar frase" : "Nova frase"}
            </CardTitle>
            <CardDescription className="text-zinc-400">
              {isEditing
                ? "Atualize os dados ou exclua a frase selecionada."
                : "Adicione uma nova citação à sua lista."}
            </CardDescription>
          </div>
          {isEditing && (
            <Badge variant="secondary">Editando #{editingQuote.id}</Badge>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="quote-text">Frase</Label>
            <Textarea
              id="quote-text"
              name="quote"
              value={quoteText}
              onChange={(event) => {
                setQuoteText(event.target.value);
                if (errors.quote) {
                  setErrors((prev) => ({ ...prev, quote: undefined }));
                }
              }}
              placeholder="Digite uma frase célebre, citação ou ditado..."
              aria-invalid={Boolean(errors.quote)}
              aria-describedby={errors.quote ? "quote-text-error" : undefined}
            />
            {errors.quote && (
              <p
                id="quote-text-error"
                className="text-xs text-red-400"
                role="alert"
              >
                {errors.quote}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="quote-author">Autor</Label>
              <span className="text-xs text-zinc-400">
                {authors.length}{" "}
                {authors.length === 1 ? "autor salvo" : "autores salvos"}
              </span>
            </div>
            <Input
              id="quote-author"
              name="author"
              list="saved-authors"
              autoComplete="off"
              value={author}
              onChange={(event) => {
                setAuthor(event.target.value);
                if (errors.author) {
                  setErrors((prev) => ({ ...prev, author: undefined }));
                }
              }}
              placeholder="Digite ou selecione um autor"
              aria-invalid={Boolean(errors.author)}
              aria-describedby={
                errors.author ? "quote-author-error" : undefined
              }
            />
            <datalist id="saved-authors">
              {authors.map((savedAuthor) => (
                <option key={savedAuthor} value={savedAuthor} />
              ))}
            </datalist>
            {errors.author && (
              <p
                id="quote-author-error"
                className="text-xs text-red-400"
                role="alert"
              >
                {errors.author}
              </p>
            )}

            {authorSuggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-xs text-zinc-500">Sugestões:</span>
                {authorSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => {
                      setAuthor(suggestion);
                      if (errors.author) {
                        setErrors((prev) => ({ ...prev, author: undefined }));
                      }
                    }}
                    className="rounded-full border border-zinc-700 bg-zinc-800/80 px-2.5 py-0.5 text-xs text-zinc-200 transition-colors hover:border-blue-400/60 hover:text-white"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button type="submit">
              {isEditing ? <Save /> : <Plus />}
              {isEditing ? "Salvar alterações" : "Adicionar frase"}
            </Button>

            {isEditing && (
              <>
                <Button type="button" variant="outline" onClick={onCancelEdit}>
                  <X />
                  Cancelar
                </Button>

                {confirmingDelete ? (
                  <div className="ml-auto flex flex-wrap items-center gap-2">
                    <span className="text-xs text-zinc-300">
                      Confirmar exclusão?
                    </span>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={handleConfirmDelete}
                    >
                      Confirmar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmingDelete(false)}
                    >
                      Não
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="destructive"
                    className="ml-auto"
                    onClick={() => setConfirmingDelete(true)}
                  >
                    <Trash2 />
                    Excluir frase
                  </Button>
                )}
              </>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
