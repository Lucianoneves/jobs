import { describe, expect, it } from "vitest";
import { profileUpdateSchema } from "@/lib/validations/profile";
import { validProfilePayload } from "../../helpers/fixtures";

describe("profileUpdateSchema", () => {
  it("aceita perfil completo válido", () => {
    expect(profileUpdateSchema.safeParse(validProfilePayload()).success).toBe(
      true,
    );
  });

  it("rejeita estado com mais de 2 caracteres", () => {
    expect(
      profileUpdateSchema.safeParse(
        validProfilePayload({ basicInfo: { state: "São Paulo" } }),
      ).success,
    ).toBe(false);
  });

  it("rejeita URL inválida no LinkedIn", () => {
    expect(
      profileUpdateSchema.safeParse(
        validProfilePayload({ basicInfo: { linkedin: "nao-e-url" } }),
      ).success,
    ).toBe(false);
  });

  it("aceita LinkedIn e portfólio vazios", () => {
    expect(
      profileUpdateSchema.safeParse(
        validProfilePayload({
          basicInfo: { linkedin: "", portfolio: "" },
        }),
      ).success,
    ).toBe(true);
  });

  it("rejeita data de experiência fora de AAAA-MM", () => {
    const data = validProfilePayload();
    data.professionalExperience[0]!.startDate = "01/2020";
    expect(profileUpdateSchema.safeParse(data).success).toBe(false);
  });

  it("rejeita cargo desejado vazio", () => {
    expect(
      profileUpdateSchema.safeParse(
        validProfilePayload({
          professionalObjective: { desiredRole: "" },
        }),
      ).success,
    ).toBe(false);
  });

  it("aceita listas vazias", () => {
    expect(
      profileUpdateSchema.safeParse(
        validProfilePayload({
          professionalExperience: [],
          academicEducation: [],
          skills: [],
          languages: [],
        }),
      ).success,
    ).toBe(true);
  });
});
