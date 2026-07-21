"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { FormSection } from "@/components/ui/FormSection";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import {
  createEmptyJobForm,
  type JobFormData,
  type JobItem,
} from "@/types/job";

interface JobsManagerProps {
  email: string;
  initialJobs: JobItem[];
  hasProfileKeywords: boolean;
}

function scoreColor(score: number): string {
  if (score >= 70) {
    return "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400";
  }
  if (score >= 40) {
    return "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400";
  }
  return "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400";
}

function requirementsToLines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function JobsManager({
  email,
  initialJobs,
  hasProfileKeywords,
}: JobsManagerProps) {
  const [jobs, setJobs] = useState<JobItem[]>(initialJobs);
  const [form, setForm] = useState<JobFormData>(createEmptyJobForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const updateField = (field: keyof JobFormData, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        credentials: "same-origin",
        body: JSON.stringify({
          title: form.title,
          company: form.company,
          description: form.description,
          requirements: requirementsToLines(form.requirements),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessageType("error");
        setMessage(data.error ?? "Não foi possível salvar a vaga");
        return;
      }

      setJobs((current) => [data.job as JobItem, ...current]);
      setForm(createEmptyJobForm());
      setMessageType("success");
      setMessage("Vaga analisada e salva com sucesso!");
    } catch {
      setMessageType("error");
      setMessage("Erro de conexão. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);

    try {
      const response = await fetch(`/api/jobs/${id}`, {
        method: "DELETE",
        cache: "no-store",
        credentials: "same-origin",
      });

      if (response.ok) {
        setJobs((current) => current.filter((job) => job.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            Análise de vagas
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Logado como{" "}
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {email}
            </span>
            . A aderência é calculada a partir do perfil salvo.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => window.location.assign("/")}
          >
            Voltar ao perfil
          </Button>
        </div>
      </header>

      {!hasProfileKeywords && (
        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-400">
          Seu perfil ainda não tem habilidades, idiomas ou cargo desejado
          salvos. Preencha e salve o perfil para melhorar a análise das vagas.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mb-8">
        <FormSection
          title="Nova vaga"
          description="Cole os dados da vaga para calcular a aderência ao seu perfil."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Título da vaga" htmlFor="job-title" required>
              <Input
                id="job-title"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Ex: Desenvolvedor(a) Front-end"
              />
            </FormField>

            <FormField label="Empresa" htmlFor="job-company">
              <Input
                id="job-company"
                value={form.company}
                onChange={(e) => updateField("company", e.target.value)}
                placeholder="Ex: Acme"
              />
            </FormField>
          </div>

          <FormField label="Descrição" htmlFor="job-description">
            <Textarea
              id="job-description"
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={3}
              placeholder="Resumo da vaga (opcional)"
            />
          </FormField>

          <FormField
            label="Requisitos"
            htmlFor="job-requirements"
            required
            hint="Um requisito por linha (ex: React, TypeScript, Inglês)."
          >
            <Textarea
              id="job-requirements"
              value={form.requirements}
              onChange={(e) => updateField("requirements", e.target.value)}
              rows={5}
              placeholder={"React\nTypeScript\nInglês avançado"}
            />
          </FormField>

          <div className="flex items-center justify-end gap-3">
            {message && (
              <span
                className={`text-sm font-medium ${
                  messageType === "success"
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {message}
              </span>
            )}
            <Button type="submit" disabled={isSubmitting} className="min-w-32">
              {isSubmitting ? "Analisando..." : "Analisar vaga"}
            </Button>
          </div>
        </FormSection>
      </form>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Vagas analisadas
        </h2>

        {jobs.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-zinc-300 bg-white px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
            Nenhuma vaga analisada ainda. Cadastre uma vaga acima para ver a
            aderência ao seu perfil.
          </p>
        ) : (
          jobs.map((job) => (
            <article
              key={job.id}
              className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                    {job.title}
                    {job.company && (
                      <span className="font-normal text-zinc-500 dark:text-zinc-400">
                        {" "}
                        — {job.company}
                      </span>
                    )}
                  </h3>
                  {job.description && (
                    <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                      {job.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${scoreColor(job.analysis.score)}`}
                  >
                    {job.analysis.score}% de aderência
                  </span>
                  <Button
                    variant="danger"
                    onClick={() => handleDelete(job.id)}
                    disabled={deletingId === job.id}
                  >
                    {deletingId === job.id ? "Removendo..." : "Remover"}
                  </Button>
                </div>
              </div>

              <p className="mt-4 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {job.analysis.matchedCount} de {job.analysis.total} requisitos
                atendidos
              </p>

              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-sm font-medium text-green-700 dark:text-green-400">
                    Requisitos atendidos
                  </p>
                  {job.analysis.matched.length > 0 ? (
                    <ul className="flex flex-wrap gap-2">
                      {job.analysis.matched.map((requirement) => (
                        <li
                          key={requirement}
                          className="rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400"
                        >
                          {requirement}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Nenhum requisito atendido.
                    </p>
                  )}
                </div>

                <div>
                  <p className="mb-2 text-sm font-medium text-red-700 dark:text-red-400">
                    Lacunas
                  </p>
                  {job.analysis.missing.length > 0 ? (
                    <ul className="flex flex-wrap gap-2">
                      {job.analysis.missing.map((requirement) => (
                        <li
                          key={requirement}
                          className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400"
                        >
                          {requirement}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Todos os requisitos foram atendidos.
                    </p>
                  )}
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
