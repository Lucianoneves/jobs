import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  authUser,
  dbUser,
  jsonRequest,
  savedProfileAfterPut,
  sampleFormData,
  TEST_USER,
  validProfilePayload,
} from "../helpers/fixtures";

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

function putRequest(body: unknown) {
  return jsonRequest("http://localhost/api/profile", body, "PUT");
}

describe("GET /api/profile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 401 sem autenticação", async () => {
    mockedGetAuthUser.mockResolvedValue(null);
    expect((await GET()).status).toBe(401);
  });

  it("retorna o formulário do perfil autenticado", async () => {
    mockedGetAuthUser.mockResolvedValue(authUser());
    mockedGetProfile.mockResolvedValue({
      user: dbUser({ name: "Maria" }),
      formData: {
        ...sampleFormData({
          basicInfo: {
            fullName: "Maria",
            email: TEST_USER.email,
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
        }),
        resume: null,
      },
    } as never);

    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("no-store");

    const body = await response.json();
    expect(body.basicInfo.email).toBe(TEST_USER.email);
  });
});

describe("PUT /api/profile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 401 sem autenticação", async () => {
    mockedGetAuthUser.mockResolvedValue(null);
    const response = await PUT(putRequest(validProfilePayload()));
    expect(response.status).toBe(401);
  });

  it("retorna 400 com dados inválidos", async () => {
    mockedGetAuthUser.mockResolvedValue(authUser());
    const response = await PUT(
      putRequest(validProfilePayload({ basicInfo: { state: "São Paulo" } })),
    );
    expect(response.status).toBe(400);
  });

  it("salva perfil filtrando linhas vazias", async () => {
    mockedGetAuthUser.mockResolvedValue(authUser());
    mockedUserUpdate.mockResolvedValue(savedProfileAfterPut() as never);

    const payload = validProfilePayload({
      professionalExperience: [
        {
          company: "Acme",
          role: "Dev",
          startDate: "2020-01",
          endDate: "",
          current: true,
          description: "Desenvolvimento de APIs",
        },
        {
          company: "",
          role: "",
          startDate: "",
          endDate: "",
          current: false,
          description: "",
        },
      ],
      academicEducation: [],
      languages: [],
    });

    const response = await PUT(putRequest(payload));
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
