import { describe, expect, it } from "vitest";
import {
  analyzeJob,
  buildProfileKeywords,
  type ProfileKeywordSource,
} from "@/lib/job-analysis";

function profileSource(
  overrides: Partial<ProfileKeywordSource> = {},
): ProfileKeywordSource {
  return {
    professionalObjective: { desiredRole: "Desenvolvedora Front-end" },
    skills: [{ name: "React" }, { name: "TypeScript" }],
    languages: [{ name: "Inglês" }],
    professionalExperience: [{ role: "Dev" }],
    ...overrides,
  };
}

describe("buildProfileKeywords", () => {
  it("normaliza, remove acentos e deduplica", () => {
    const keywords = buildProfileKeywords(
      profileSource({
        skills: [{ name: "React" }, { name: "react" }, { name: "TypeScript" }],
        languages: [{ name: "Inglês" }],
      }),
    );

    expect(keywords).toContain("react");
    expect(keywords).toContain("typescript");
    expect(keywords).toContain("ingles");
    expect(keywords.filter((k) => k === "react")).toHaveLength(1);
  });

  it("ignora termos com menos de 2 caracteres", () => {
    const keywords = buildProfileKeywords(
      profileSource({
        professionalObjective: { desiredRole: "" },
        skills: [{ name: "C" }, { name: "Go" }],
        languages: [],
        professionalExperience: [],
      }),
    );

    expect(keywords).not.toContain("c");
    expect(keywords).toContain("go");
  });
});

describe("analyzeJob", () => {
  it("calcula score, atendidos e lacunas ignorando acentos e caixa", () => {
    const keywords = buildProfileKeywords(profileSource());
    const result = analyzeJob(
      ["react", "TYPESCRIPT", "Inglês avançado", "Kubernetes"],
      keywords,
    );

    expect(result.total).toBe(4);
    expect(result.matched).toEqual([
      "react",
      "TYPESCRIPT",
      "Inglês avançado",
    ]);
    expect(result.missing).toEqual(["Kubernetes"]);
    expect(result.matchedCount).toBe(3);
    expect(result.score).toBe(75);
  });

  it("ignora requisitos em branco", () => {
    const result = analyzeJob(["React", "  ", ""], ["react"]);
    expect(result.total).toBe(1);
    expect(result.score).toBe(100);
  });

  it("retorna score 0 sem requisitos", () => {
    const result = analyzeJob([], ["react"]);
    expect(result.score).toBe(0);
    expect(result.total).toBe(0);
  });

  it("retorna score 0 quando o perfil não tem palavras-chave", () => {
    const result = analyzeJob(["React", "TypeScript"], []);
    expect(result.score).toBe(0);
    expect(result.missing).toHaveLength(2);
  });
});
