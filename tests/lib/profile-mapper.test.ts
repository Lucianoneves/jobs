import { describe, expect, it } from "vitest";
import {
  filterFilledProfileLists,
  formSectionsToProfileData,
  isEmptyEducation,
  isEmptyExperience,
  isEmptyLanguage,
  isEmptySkill,
  profileToFormSections,
  resumeToForm,
  type ProfileWithRelations,
} from "@/lib/profile-mapper";

describe("isEmpty*", () => {
  it("detecta experiência vazia", () => {
    expect(isEmptyExperience({ company: "", role: "" })).toBe(true);
    expect(isEmptyExperience({ company: "Acme", role: "" })).toBe(false);
  });

  it("detecta formação vazia", () => {
    expect(isEmptyEducation({ institution: "  ", course: "" })).toBe(true);
    expect(isEmptyEducation({ institution: "USP", course: "CC" })).toBe(false);
  });

  it("detecta skill e idioma vazios", () => {
    expect(isEmptySkill({ name: "" })).toBe(true);
    expect(isEmptyLanguage({ name: "Inglês" })).toBe(false);
  });
});

describe("filterFilledProfileLists", () => {
  it("remove linhas vazias das listas", () => {
    const result = filterFilledProfileLists({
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
        {
          id: "2",
          company: "Acme",
          role: "Dev",
          startDate: "2020-01",
          endDate: "",
          current: true,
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
      skills: [
        { id: "1", name: "", level: "" },
        { id: "2", name: "React", level: "avancado" },
      ],
      languages: [{ id: "1", name: "", level: "" }],
    });

    expect(result.professionalExperience).toHaveLength(1);
    expect(result.professionalExperience[0]?.company).toBe("Acme");
    expect(result.academicEducation).toHaveLength(0);
    expect(result.skills).toHaveLength(1);
    expect(result.languages).toHaveLength(0);
  });
});

describe("formSectionsToProfileData", () => {
  it("mapeia formulário para dados de persistência", () => {
    const mapped = formSectionsToProfileData({
      basicInfo: {
        fullName: "  Maria Silva  ",
        phone: "11999999999",
        birthDate: "1990-05-20",
        city: "São Paulo",
        state: "SP",
        linkedin: "https://linkedin.com/in/maria",
        portfolio: "",
      },
      professionalObjective: {
        desiredRole: "Dev",
        summary: "Resumo",
        workModel: "remoto",
        availability: "Imediata",
      },
      professionalExperience: [
        {
          company: "Acme",
          role: "Dev",
          startDate: "2020-01",
          endDate: "2022-06",
          current: true,
          description: "  APIs  ",
        },
      ],
      academicEducation: [
        {
          institution: "USP",
          course: "CC",
          level: "graduacao",
          startDate: "2016-02",
          endDate: "2020-12",
          inProgress: false,
        },
      ],
      skills: [{ name: "TS", level: "avancado" }],
      languages: [{ name: "Inglês", level: "" }],
    });

    expect(mapped.userName).toBe("Maria Silva");
    expect(mapped.profile.birthDate).toEqual(
      new Date(Date.UTC(1990, 4, 20)),
    );
    expect(mapped.profile.workModel).toBe("remoto");
    expect(mapped.profile.portfolio).toBeNull();
    expect(mapped.experiences[0]).toMatchObject({
      company: "Acme",
      endDate: null,
      current: true,
      description: "APIs",
    });
    expect(mapped.educations[0]?.level).toBe("graduacao");
    expect(mapped.languages[0]?.level).toBeNull();
  });

  it("converte workModel vazio em null", () => {
    const mapped = formSectionsToProfileData({
      basicInfo: {
        fullName: "Ana",
        phone: "11",
        birthDate: "",
        city: "Rio",
        state: "RJ",
        linkedin: "",
        portfolio: "",
      },
      professionalObjective: {
        desiredRole: "Dev",
        summary: "Resumo",
        workModel: "",
        availability: "",
      },
      professionalExperience: [],
      academicEducation: [],
      skills: [],
      languages: [],
    });

    expect(mapped.profile.workModel).toBeNull();
    expect(mapped.profile.birthDate).toBeNull();
  });
});

describe("profileToFormSections", () => {
  it("preenche seções a partir do usuário sem perfil", () => {
    const form = profileToFormSections(
      { name: "Maria", email: "maria@email.com" },
      null,
    );

    expect(form.basicInfo.fullName).toBe("Maria");
    expect(form.basicInfo.email).toBe("maria@email.com");
    expect(form.professionalExperience).toHaveLength(1);
    expect(form.professionalExperience[0]?.company).toBe("");
    expect(form.resume).toBeNull();
  });

  it("mapeia perfil com relações", () => {
    const profile = {
      id: "p1",
      userId: "u1",
      phone: "11999999999",
      birthDate: new Date(Date.UTC(1990, 0, 15)),
      city: "São Paulo",
      state: "SP",
      linkedin: null,
      portfolio: null,
      desiredRole: "Dev",
      summary: "Resumo",
      workModel: "remoto",
      availability: null,
      resumeFileName: null,
      resumeMimeType: null,
      resumeSize: null,
      resumePath: null,
      resumeUploadedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      experiences: [
        {
          id: "e1",
          profileId: "p1",
          company: "Acme",
          role: "Dev",
          startDate: "2020-01",
          endDate: null,
          current: true,
          description: "APIs",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      educations: [],
      skills: [
        {
          id: "s1",
          profileId: "p1",
          name: "TypeScript",
          level: "avancado",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      languages: [],
    } as unknown as ProfileWithRelations;

    const form = profileToFormSections(
      { name: "Maria", email: "maria@email.com" },
      profile,
    );

    expect(form.basicInfo.birthDate).toBe("1990-01-15");
    expect(form.basicInfo.phone).toBe("11999999999");
    expect(form.professionalObjective.desiredRole).toBe("Dev");
    expect(form.professionalExperience[0]).toMatchObject({
      company: "Acme",
      current: true,
    });
    expect(form.skills[0]?.name).toBe("TypeScript");
    expect(form.academicEducation).toHaveLength(1);
    expect(form.academicEducation[0]?.institution).toBe("");
  });
});

describe("resumeToForm", () => {
  it("retorna null quando metadados estão incompletos", () => {
    expect(
      resumeToForm({
        resumeFileName: "cv.pdf",
        resumeMimeType: null,
        resumeSize: 10,
        resumeUploadedAt: new Date(),
      } as never),
    ).toBeNull();
  });

  it("mapeia metadados completos do currículo", () => {
    const uploadedAt = new Date("2024-06-01T12:00:00.000Z");
    const result = resumeToForm({
      resumeFileName: "cv.pdf",
      resumeMimeType: "application/pdf",
      resumeSize: 2048,
      resumeUploadedAt: uploadedAt,
    } as never);

    expect(result).toEqual({
      fileName: "cv.pdf",
      mimeType: "application/pdf",
      size: 2048,
      uploadedAt: uploadedAt.toISOString(),
    });
  });
});
