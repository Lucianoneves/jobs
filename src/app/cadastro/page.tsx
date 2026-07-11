import type { Metadata } from "next";
import { AuthPageLayout } from "@/components/auth/AuthPageLayout";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Jobs — Criar Conta",
  description: "Crie sua conta para acessar a plataforma.",
};

export default function CadastroPage() {
  return (
    <AuthPageLayout
      title="Criar Conta"
      description="Preencha os dados abaixo para se cadastrar."
    >
      <RegisterForm />
    </AuthPageLayout>
  );
}
