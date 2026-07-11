"use client";

import { useState } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthError } from "@/components/auth/AuthError";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { useAuthSubmit } from "@/hooks/useAuthSubmit";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { error, isSubmitting, submit } = useAuthSubmit("/");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submit("/api/auth/login", { email, password }, "Não foi possível entrar");
  };

  return (
    <AuthCard>
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField label="Email" htmlFor="email" required>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
          />
        </FormField>

        <FormField label="Senha" htmlFor="password" required>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Sua senha"
          />
        </FormField>

        {error && <AuthError message={error} />}

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Entrando..." : "Entrar"}
        </Button>
      </form>

      <AuthFooter
        text="Não possui conta?"
        linkText="Criar conta"
        href="/cadastro"
      />
    </AuthCard>
  );
}
