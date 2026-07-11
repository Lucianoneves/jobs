import type { Metadata } from "next";
import { AuthPageLayout } from "@/components/auth/AuthPageLayout";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Jobs — Entrar",
  description: "Acesse sua conta na plataforma.",
};

export default function EntrarPage() {
  return (
    <AuthPageLayout
      title="Entrar"
      description="Acesse sua conta com e-mail e senha."
    >
      <LoginForm />
    </AuthPageLayout>
  );
}
