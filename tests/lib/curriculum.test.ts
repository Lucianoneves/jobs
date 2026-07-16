import { describe, expect, it } from "vitest";
import {
  buildCurriculumHtml,
  curriculumFileName,
} from "@/lib/curriculum";
import type { ProfileFormData } from "@/types/profile";

function sampleData(
  overrides: Partial<Omit<ProfileFormData, "resume">> = {},
): Omit<ProfileFormData, "resume"> {
  return {
    basicInfo: {
      fullName: "Maria Silva",
      email: "maria@email.com",
      phone: "11999999999",
      birthDate: "1990-01-15",
      city: "São Paulo",
      state: "SP",
      linkedin: "https://linkedin.com/in/maria",
      portfolio: "",
    },
    professionalObjective: {
      desiredRole: "Desenvolvedora",
      summary: "Experiência em web & APIs",
      workModel: "remoto",
      availability: "Imediata",
    },
    professionalExperience: [
      {
        id: "1",
        company: "Acme",
        role: "Dev",
        startDate: "2020-01",
        endDate: "",
        current: true,
        description: "Linha 1\nLinha 2",
      },
    ],
    academicEducation: [
      {
        id: "1",
        institution: "USP",
        course: "CC",
        level: "graduacao",
        startDate: "2016-02",
        endDate: "2020-12",
        inProgress: false,
      },
    ],
    skills: [{ id: "1", name: "TypeScript", level: "avancado" }],
    languages: [{ id: "1", name: "Inglês", level: "fluente" }],
    ...overrides,
  };
}

describe("curriculumFileName", () => {
  it("gera slug a partir do nome", () => {
    expect(curriculumFileName("Maria Silva")).toBe("curriculo-maria-silva.html");
  });

  it("remove acentos e caracteres especiais", () => {
    expect(curriculumFileName("José Ângelo")).toBe("curriculo-jose-angelo.html");
  });

  it("usa fallback quando o nome é vazio", () => {
    expect(curriculumFileName("")).toBe("curriculo-perfil.html");
  });
});

describe("buildCurriculumHtml", () => {
  it("inclui dados principais do perfil", () => {
    const html = buildCurriculumHtml(sampleData());

    expect(html).toContain("Maria Silva");
    expect(html).toContain("maria@email.com");
    expect(html).toContain("Desenvolvedora");
    expect(html).toContain("Remoto");
    expect(html).toContain("Dev — Acme");
    expect(html).toContain("01/2020 — Atual");
    expect(html).toContain("Graduação");
    expect(html).toContain("TypeScript (Avançado)");
    expect(html).toContain("Inglês (Fluente)");
  });

  it("escapa HTML perigoso", () => {
    const html = buildCurriculumHtml(
      sampleData({
        basicInfo: {
          fullName: '<script>alert("x")</script>',
          email: "a@b.com",
          phone: "",
          birthDate: "",
          city: "",
          state: "",
          linkedin: "",
          portfolio: "",
        },
      }),
    );

    expect(html).not.toContain("<script>alert");
    expect(html).toContain("&lt;script&gt;");
  });

  it("mostra mensagem quando não há conteúdo", () => {
    const html = buildCurriculumHtml(
      sampleData({
        basicInfo: {
          fullName: "",
          email: "",
          phone: "",
          birthDate: "",
          city: "",
          state: "",
          linkedin: "",
          portfolio: "",
        },
        professionalObjective: {
          desiredRole: "",
          summary: "",
          workModel: "",
          availability: "",
        },
        professionalExperience: [
          {
            id: "1",
            company: "",
            role: "",
            startDate: "",
            endDate: "",
            current: false,
            description: "",
          },
        ],
        academicEducation: [
          {
            id: "1",
            institution: "",
            course: "",
            level: "",
            startDate: "",
            endDate: "",
            inProgress: false,
          },
        ],
        skills: [{ id: "1", name: "", level: "" }],
        languages: [{ id: "1", name: "", level: "" }],
      }),
    );

    expect(html).toContain("Nenhuma informação de perfil salva ainda");
  });

  it("converte quebras de linha em br", () => {
    const html = buildCurriculumHtml(sampleData());
    expect(html).toContain("Linha 1<br />Linha 2");
  });
});
