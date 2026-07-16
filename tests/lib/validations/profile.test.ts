import { describe, expect, it } from "vitest";
import { profileUpdateSchema } from "@/lib/validations/profile";

function validProfile() {
  return {
    basicInfo: {
      fullName: "Maria Silva",
      phone: "11999999999",
      birthDate: "1990-01-15",
      city: "São Paulo",
      state: "SP",
      linkedin: "https://linkedin.com/in/maria",
      portfolio: "",
    },
    professionalObjective: {
      desiredRole: "Desenvolvedora",
      summary: "Profissional com experiência em web.",
      workModel: "remoto" as const,
      availability: "Imediata",
    },
    professionalExperience: [
      {
        company: "Empresa X",
        role: "Dev",
        startDate: "2020-01",
        endDate: "",
        current: true,
        description: "Desenvolvimento de APIs",
      },
    ],
    academicEducation: [
      {
        institution: "USP",
        course: "Ciência da Computação",
        level: "graduacao" as const,
        startDate: "2016-02",
        endDate: "2020-12",
        inProgress: false,
      },
    ],
    skills: [{ name: "TypeScript", level: "avancado" as const }],
    languages: [{ name: "Inglês", level: "fluente" as const }],
  };
}

describe("profileUpdateSchema", () => {
  it("aceita perfil completo válido", () => {
    expect(profileUpdateSchema.safeParse(validProfile()).success).toBe(true);
  });

  it("rejeita estado com mais de 2 caracteres", () => {
    const data = validProfile();
    data.basicInfo.state = "São Paulo";
    expect(profileUpdateSchema.safeParse(data).success).toBe(false);
  });

  it("rejeita URL inválida no LinkedIn", () => {
    const data = validProfile();
    data.basicInfo.linkedin = "nao-e-url";
    expect(profileUpdateSchema.safeParse(data).success).toBe(false);
  });

  it("aceita LinkedIn e portfólio vazios", () => {
    const data = validProfile();
    data.basicInfo.linkedin = "";
    data.basicInfo.portfolio = "";
    expect(profileUpdateSchema.safeParse(data).success).toBe(true);
  });

  it("rejeita data de experiência fora de AAAA-MM", () => {
    const data = validProfile();
    data.professionalExperience[0]!.startDate = "01/2020";
    expect(profileUpdateSchema.safeParse(data).success).toBe(false);
  });

  it("rejeita cargo desejado vazio", () => {
    const data = validProfile();
    data.professionalObjective.desiredRole = "";
    expect(profileUpdateSchema.safeParse(data).success).toBe(false);
  });

  it("aceita listas vazias", () => {
    const data = validProfile();
    data.professionalExperience = [];
    data.academicEducation = [];
    data.skills = [];
    data.languages = [];
    expect(profileUpdateSchema.safeParse(data).success).toBe(true);
  });
});
