"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function useAuthSubmit(redirectTo: string) {
  const router = useRouter();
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
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? fallbackError);
        return;
      }

      router.push(redirectTo);
    } catch {
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return { error, isSubmitting, submit };
}
