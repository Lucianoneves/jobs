import { beforeEach, describe, expect, it, vi } from "vitest";
import { authUser, dbUser, jsonRequest, TEST_USER } from "../helpers/fixtures";

vi.mock("@/lib/auth-request", () => ({
  getAuthUser: vi.fn(),
  unauthorizedResponse: () =>
    new Response(JSON.stringify({ error: "Não autorizado" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    }),
}));

vi.mock("@/lib/job-query", () => ({
  getProfileContext: vi.fn(),
  getUserJobs: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    job: {
      create: vi.fn(),
    },
  },
}));

import { getAuthUser } from "@/lib/auth-request";
import { getProfileContext, getUserJobs } from "@/lib/job-query";
import { prisma } from "@/lib/prisma";
import { GET, POST } from "@/app/api/jobs/route";

const mockedGetAuthUser = vi.mocked(getAuthUser);
const mockedGetProfileContext = vi.mocked(getProfileContext);
const mockedGetUserJobs = vi.mocked(getUserJobs);
const mockedJobCreate = vi.mocked(prisma.job.create);

function postRequest(body: unknown) {
  return jsonRequest("http://localhost/api/jobs", body, "POST");
}

function profileContext(keywords: string[]) {
  return { user: dbUser(), keywords } as never;
}

describe("GET /api/jobs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 401 sem autenticação", async () => {
    mockedGetAuthUser.mockResolvedValue(null);
    expect((await GET()).status).toBe(401);
  });

  it("retorna as vagas do usuário autenticado", async () => {
    mockedGetAuthUser.mockResolvedValue(authUser());
    mockedGetProfileContext.mockResolvedValue(profileContext(["react"]));
    mockedGetUserJobs.mockResolvedValue([
      {
        id: "j1",
        title: "Front-end",
        company: "Acme",
        description: "",
        requirements: ["React"],
        createdAt: new Date().toISOString(),
        analysis: {
          score: 100,
          matchedCount: 1,
          total: 1,
          matched: ["React"],
          missing: [],
        },
      },
    ]);

    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("no-store");

    const body = await response.json();
    expect(body.jobs).toHaveLength(1);
    expect(body.jobs[0].title).toBe("Front-end");
  });
});

describe("POST /api/jobs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 401 sem autenticação", async () => {
    mockedGetAuthUser.mockResolvedValue(null);
    const response = await POST(postRequest({ title: "X", requirements: ["React"] }));
    expect(response.status).toBe(401);
  });

  it("retorna 400 sem requisitos", async () => {
    mockedGetAuthUser.mockResolvedValue(authUser());
    const response = await POST(postRequest({ title: "Front-end", requirements: [] }));
    expect(response.status).toBe(400);
  });

  it("cria a vaga e calcula a aderência", async () => {
    mockedGetAuthUser.mockResolvedValue(authUser());
    mockedGetProfileContext.mockResolvedValue(
      profileContext(["react", "typescript"]),
    );
    mockedJobCreate.mockResolvedValue({
      id: "j1",
      userId: TEST_USER.id,
      title: "Front-end",
      company: "Acme",
      description: "",
      requirements: ["React", "Go"],
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-01"),
    } as never);

    const response = await POST(
      postRequest({
        title: "Front-end",
        company: "Acme",
        description: "",
        requirements: ["React", "Go"],
      }),
    );

    expect(response.status).toBe(201);
    expect(mockedJobCreate).toHaveBeenCalled();

    const body = await response.json();
    expect(body.message).toBe("Vaga salva com sucesso");
    expect(body.job.analysis.score).toBe(50);
    expect(body.job.analysis.matched).toEqual(["React"]);
    expect(body.job.analysis.missing).toEqual(["Go"]);
  });
});
