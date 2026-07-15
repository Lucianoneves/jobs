"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createEmptyProfile, type ProfileFormData } from "@/types/profile";
import { AcademicEducationSection } from "./sections/AcademicEducationSection";
import { BasicInfoSection } from "./sections/BasicInfoSection";
import { LanguagesSection } from "./sections/LanguagesSection";
import { ProfessionalExperienceSection } from "./sections/ProfessionalExperienceSection";
import { ProfessionalObjectiveSection } from "./sections/ProfessionalObjectiveSection";
import { ResumeUploadSection } from "./sections/ResumeUploadSection";
import { SkillsSection } from "./sections/SkillsSection";
import { Button } from "@/components/ui/Button";

const sections = [
  { id: "basic", label: "Informações Básicas" },
  { id: "objective", label: "Objetivo" },
  { id: "education", label: "Formação" },
  { id: "experience", label: "Experiência" },
  { id: "skills", label: "Habilidades" },
  { id: "languages", label: "Idiomas" },
  { id: "resume", label: "Currículo" },
] as const;

export function ProfileForm() {
  const router = useRouter();
  const [formData, setFormData] = useState<ProfileFormData>(createEmptyProfile);
  const [activeSection, setActiveSection] = useState<string>("basic");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() { // Carrega o perfil do usuário
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await fetch("/api/profile"); // Faz uma requisição para a API para carregar o perfil do usuário
        const data = await response.json(); // Converte a resposta da API para um objeto JSON

        if (!response.ok) {
          setLoadError(data.error ?? "Não foi possível carregar o perfil");
          return;
        }

        setFormData((current) => ({ // Atualiza o estado com os dados do perfil
          ...current,
          basicInfo: data.basicInfo,
          professionalObjective: data.professionalObjective,
        }));
      } catch {
        setLoadError("Erro de conexão ao carregar o perfil");
      } finally {
        setIsLoading(false);
      }
    }

    void loadProfile();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const response = await fetch("/api/profile", { // Faz uma requisição para a API para salvar o perfil do usuário
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          basicInfo: {
            fullName: formData.basicInfo.fullName,
            phone: formData.basicInfo.phone,
            birthDate: formData.basicInfo.birthDate,
            city: formData.basicInfo.city,
            state: formData.basicInfo.state,
            linkedin: formData.basicInfo.linkedin,
            portfolio: formData.basicInfo.portfolio,
          },
          professionalObjective: formData.professionalObjective,
        }),
      });

      const data = await response.json();

      if (!response.ok) { // Se a resposta da API não for ok, exibe uma mensagem de erro
        setSubmitMessage(data.error ?? "Não foi possível salvar o perfil");
        return;
      }

      setFormData((current) => ({
        ...current,
        basicInfo: data.basicInfo,
        professionalObjective: data.professionalObjective,
      }));
      setSubmitMessage("Perfil salvo com sucesso!");
    } catch {
      setSubmitMessage("Erro de conexão. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToSection = (id: string) => { // Scroll para a seção ativa
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/entrar");
    }
  };

  return ( // Retorna o componente ProfileForm
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
            Cadastro de Perfil
          </h1>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">
            Preencha suas informações para criar seu perfil profissional completo.
          </p>
        </div>

        <Button
          type="button"
          variant="secondary"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="shrink-0"
        >
          {isLoggingOut ? "Saindo..." : "Sair"}
        </Button>
      </header>

      {isLoading && (
        <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
          Carregando perfil...
        </p>
      )}

      {loadError && (
        <p className="mb-6 text-sm font-medium text-red-600 dark:text-red-400">
          {loadError}
        </p>
      )}

      <nav
        aria-label="Seções do formulário"
        className="sticky top-0 z-10 -mx-4 mb-6 overflow-x-auto border-b border-zinc-200 bg-zinc-50/95 px-4 py-3 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95"
      >
        <ul className="flex min-w-max gap-1">
          {sections.map((section) => (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => scrollToSection(section.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeSection === section.id
                    ? "bg-blue-600 text-white dark:bg-blue-500"
                    : "text-zinc-600 hover:bg-zinc-200 dark:text-zinc-400 dark:hover:bg-zinc-800"
                }`}
              >
                {section.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div id="basic">
          <BasicInfoSection
            data={formData.basicInfo}
            onChange={(basicInfo) => setFormData({ ...formData, basicInfo })}
          />
        </div>

        <div id="objective">
          <ProfessionalObjectiveSection
            data={formData.professionalObjective}
            onChange={(professionalObjective) =>
              setFormData({ ...formData, professionalObjective })
            }
          />
        </div>

        <div id="education">
          <AcademicEducationSection
            items={formData.academicEducation}
            onChange={(academicEducation) =>
              setFormData({ ...formData, academicEducation })
            }
          />
        </div>

        <div id="experience">
          <ProfessionalExperienceSection
            items={formData.professionalExperience}
            onChange={(professionalExperience) =>
              setFormData({ ...formData, professionalExperience })
            }
          />
        </div>

        <div id="skills">
          <SkillsSection
            items={formData.skills}
            onChange={(skills) => setFormData({ ...formData, skills })}
          />
        </div>

        <div id="languages">
          <LanguagesSection
            items={formData.languages}
            onChange={(languages) => setFormData({ ...formData, languages })}
          />
        </div>

        <div id="resume">
          <ResumeUploadSection
            file={formData.resume}
            onChange={(resume) => setFormData({ ...formData, resume })}
          />
        </div>

        <footer className="flex flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:justify-between">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Revise suas informações antes de salvar.
          </p>
          <div className="flex items-center gap-3">
            {submitMessage && (
              <span
                className={`text-sm font-medium ${
                  submitMessage === "Perfil salvo com sucesso!"
                    ? "text-green-600 dark:text-green-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {submitMessage}
              </span>
            )}
            <Button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="min-w-32"
            >
              {isSubmitting ? "Salvando..." : "Salvar perfil"}
            </Button>
          </div>
        </footer>
      </form>
    </div>
  );
}
