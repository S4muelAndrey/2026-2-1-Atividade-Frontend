"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Quote } from "@/lib/quotes";

type QuoteCardProps = {
  quote: Quote;
  isEditing: boolean;
  onEdit: (quote: Quote) => void;
  onDelete: (id: number) => void;
};

export function QuoteCard({
  quote,
  isEditing,
  onEdit,
  onDelete,
}: QuoteCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <Card
      className={
        isEditing
          ? "border-blue-500/70 bg-zinc-900 text-white ring-blue-500/40"
          : "border-zinc-800 bg-zinc-900 text-white"
      }
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base font-medium leading-relaxed">
            “{quote.quote}”
          </CardTitle>
          {isEditing && <Badge variant="secondary">Em edição</Badge>}
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-sm text-blue-400">{quote.author}</p>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-end gap-2 border-zinc-800 bg-zinc-950/40">
        {confirmingDelete ? (
          <>
            <span className="mr-auto text-xs text-zinc-300">
              Excluir esta frase?
            </span>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                setConfirmingDelete(false);
                onDelete(quote.id);
              }}
            >
              Confirmar
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setConfirmingDelete(false)}
            >
              Cancelar
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEdit(quote)}
            >
              <Pencil />
              Editar
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setConfirmingDelete(true)}
            >
              <Trash2 />
              Excluir
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
