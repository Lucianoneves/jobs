"use client";

import { useState } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { AuthError } from "@/components/auth/AuthError";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { useAuthSubmit } from "@/hooks/useAuthSubmit";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { error, isSubmitting, submit } = useAuthSubmit("/entrar");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submit(
      "/api/auth/register",
      { name, email, password, confirmPassword },
      "Não foi possível criar a conta",
    );
  };

  return (
    <AuthCard>
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField label="Nome" htmlFor="name" required>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome completo"
          />
        </FormField>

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
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
          />
        </FormField>

        <FormField label="Confirmar senha" htmlFor="confirmPassword" required>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repita a senha"
          />
        </FormField>

        {error && <AuthError message={error} />}

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Criando conta..." : "Criar Conta"}
        </Button>
      </form>

      <AuthFooter
        text="Já possui conta?"
        linkText="Entrar"
        href="/entrar"
      />
    </AuthCard>
  );
}
