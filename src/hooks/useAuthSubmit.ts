"use client";

import { useState } from "react";

export function useAuthSubmit(redirectTo: string) {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (
    url: string,
    body: Record<string, unknown>,
    fallbackError: string,
  ) => {
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        credentials: "same-origin",
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? fallbackError);
        setIsSubmitting(false);
        return;
      }

      // Reload completo: limpa cache do App Router entre sessões
      window.location.assign(redirectTo);
    } catch {
      setError("Erro de conexão. Tente novamente.");
      setIsSubmitting(false);
    }
  };

  return { error, isSubmitting, submit };
}
