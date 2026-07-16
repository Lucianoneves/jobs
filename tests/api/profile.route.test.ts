import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth-request", () => ({
  getAuthUser: vi.fn(),
  unauthorizedResponse: () =>
    new Response(JSON.stringify({ error: "Não autorizado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    }),
}));

vi.mock("@/lib/profile-query", () => ({
  getAuthenticatedUserProfile: vi.fn(),
  profileInclude: {},
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      update: vi.fn(),
    },
  },
}));

import { getAuthUser } from "@/lib/auth-request";
import { getAuthenticatedUserProfile } from "@/lib/profile-query";
import { prisma } from "@/lib/prisma";
import { GET, PUT } from "@/app/api/profile/route";

const mockedGetAuthUser = vi.mocked(getAuthUser);
const mockedGetProfile = vi.mocked(getAuthenticatedUserProfile);
const mockedUserUpdate = vi.mocked(prisma.user.update);

function validPutBody() {
  return {
    basicInfo: {
      fullName: "Maria Silva",
      phone: "11999999999",
      birthDate: "1990-01-15",
      city: "São Paulo",
      state: "SP",
      linkedin: "",
      portfolio: "",
    },
    professionalObjective: {
      desiredRole: "Desenvolvedora",
      summary: "Resumo profissional",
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
        description: "APIs",
      },
      {
        id: "2",
        company: "",
        role: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
      },
    ],
    academicEducation: [],
    skills: [{ id: "1", name: "TypeScript", level: "avancado" }],
    languages: [],
  };
}

describe("GET /api/profile", () => { //TODO: Adicionar o teste de perfil autenticado
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 401 sem autenticação", async () => {  // se der erro retorna 401
    mockedGetAuthUser.mockResolvedValue(null);
    const response = await GET();
    expect(response.status).toBe(401);
  });

  it("retorna o formulário do perfil autenticado", async () => { // retirna smente perfil autenticado
    mockedGetAuthUser.mockResolvedValue({
      userId: "user-1",
      email: "maria@email.com",
    });
    mockedGetProfile.mockResolvedValue({  // retorna o perfil autenticado com os dados do perfil profile
      user: { id: "user-1", name: "Maria", email: "maria@email.com" },
      formData: {
        basicInfo: {
          fullName: "Maria",
          email: "maria@email.com",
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
        professionalExperience: [],
        academicEducation: [],
        skills: [],
        languages: [],
        resume: null,
      },
    } as never);

    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("no-store");

    const body = await response.json();
    expect(body.basicInfo.email).toBe("maria@email.com");
  });
});

describe("PUT /api/profile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 401 sem autenticação", async () => {
    mockedGetAuthUser.mockResolvedValue(null);
    const response = await PUT(
      new Request("http://localhost/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validPutBody()),
      }),
    );
    expect(response.status).toBe(401);
  });

  it("retorna 400 com dados inválidos", async () => {
    mockedGetAuthUser.mockResolvedValue({
      userId: "user-1",
      email: "maria@email.com",
    });

    const body = validPutBody();
    body.basicInfo.state = "São Paulo";

    const response = await PUT(
      new Request("http://localhost/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    );

    expect(response.status).toBe(400);
  });

  it("salva perfil filtrando linhas vazias", async () => {
    mockedGetAuthUser.mockResolvedValue({
      userId: "user-1",
      email: "maria@email.com",
    });
    mockedUserUpdate.mockResolvedValue({
      id: "user-1",
      name: "Maria Silva",
      email: "maria@email.com",
      password: "hash",
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        id: "p1",
        userId: "user-1",
        phone: "11999999999",
        birthDate: new Date(Date.UTC(1990, 0, 15)),
        city: "São Paulo",
        state: "SP",
        linkedin: null,
        portfolio: null,
        desiredRole: "Desenvolvedora",
        summary: "Resumo profissional",
        workModel: "remoto",
        availability: "Imediata",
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
      },
    } as never);

    const response = await PUT(
      new Request("http://localhost/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validPutBody()),
      }),
    );

    expect(response.status).toBe(200);
    expect(mockedUserUpdate).toHaveBeenCalled();

    const updateArg = mockedUserUpdate.mock.calls[0]?.[0] as {
      data: {
        profile: {
          upsert: {
            create: { experiences: { create: unknown[] } };
          };
        };
      };
    };
    expect(
      updateArg.data.profile.upsert.create.experiences.create,
    ).toHaveLength(1);

    const json = await response.json();
    expect(json.message).toBe("Perfil salvo com sucesso");
    expect(json.professionalExperience[0]?.company).toBe("Acme");
  });
});
