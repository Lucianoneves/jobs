import { describe, expect, it } from "vitest";
import {
  buildCurriculumHtml,
  curriculumFileName,
} from "@/lib/curriculum";
import {
  emptyFormData,
  sampleFormData,
  TEST_USER,
} from "../helpers/fixtures";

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
    const html = buildCurriculumHtml(sampleFormData());

    expect(html).toContain(TEST_USER.name);
    expect(html).toContain(TEST_USER.email);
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
      sampleFormData({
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
    const html = buildCurriculumHtml(emptyFormData());
    expect(html).toContain("Nenhuma informação de perfil salva ainda");
  });

  it("converte quebras de linha em br", () => {
    const html = buildCurriculumHtml(sampleFormData());
    expect(html).toContain("Linha 1<br />Linha 2");
  });
});
