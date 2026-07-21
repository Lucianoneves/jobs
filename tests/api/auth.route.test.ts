import { beforeEach, describe, expect, it, vi } from "vitest";
import { dbUser, jsonRequest, TEST_USER } from "../helpers/fixtures";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

vi.mock("bcryptjs", () => ({
  default: {
    hash: vi.fn(),
    compare: vi.fn(),
  },
}));

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { resetRateLimit } from "@/lib/rate-limit";
import { POST as register } from "@/app/api/auth/register/route";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";

const mockedFindUnique = vi.mocked(prisma.user.findUnique);
const mockedCreate = vi.mocked(prisma.user.create);
const mockedHash = vi.mocked(bcrypt.hash);
const mockedCompare = vi.mocked(bcrypt.compare);

const registerBody = {
  name: TEST_USER.name,
  email: TEST_USER.email,
  password: "senha123",
  confirmPassword: "senha123",
};

function authRequest(body: unknown) {
  return jsonRequest("http://localhost/api/auth", body);
}

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimit();
  });

  it("retorna 400 quando os dados são inválidos", async () => {
    const response = await register(
      authRequest({
        name: "A",
        email: "invalido",
        password: "123",
        confirmPassword: "456",
      }),
    );

    expect(response.status).toBe(400);
    expect(mockedFindUnique).not.toHaveBeenCalled();
  });

  it("retorna 409 quando o e-mail já existe", async () => {
    mockedFindUnique.mockResolvedValue(dbUser({ name: "Existente" }) as never);

    const response = await register(authRequest(registerBody));
    expect(response.status).toBe(409);

    const body = await response.json();
    expect(body.error).toBe("Este e-mail já está cadastrado");
  });

  it("cria usuário e retorna 201", async () => {
    mockedFindUnique.mockResolvedValue(null);
    mockedHash.mockResolvedValue("hashed-password");
    mockedCreate.mockResolvedValue({
      id: TEST_USER.id,
      name: TEST_USER.name,
      email: TEST_USER.email,
      createdAt: new Date("2024-01-01"),
    } as never);

    const response = await register(authRequest(registerBody));
    expect(response.status).toBe(201);
    expect(mockedHash).toHaveBeenCalledWith("senha123", 10);
    expect(mockedCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          name: TEST_USER.name,
          email: TEST_USER.email,
          password: "hashed-password",
        },
      }),
    );

    const body = await response.json();
    expect(body.message).toBe("Conta criada com sucesso");
    expect(body.user.email).toBe(TEST_USER.email);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimit();
  });

  it("retorna 401 quando o usuário não existe", async () => {
    mockedFindUnique.mockResolvedValue(null);

    const response = await login(
      authRequest({ email: TEST_USER.email, password: "senha123" }),
    );
    expect(response.status).toBe(401);
  });

  it("retorna 401 quando a senha está incorreta", async () => {
    mockedFindUnique.mockResolvedValue(dbUser({ name: "Maria" }) as never);
    mockedCompare.mockResolvedValue(false);

    const response = await login(
      authRequest({ email: TEST_USER.email, password: "errada" }),
    );
    expect(response.status).toBe(401);
  });

  it("autentica e define cookie httpOnly", async () => {
    mockedFindUnique.mockResolvedValue(dbUser({ name: "Maria" }) as never);
    mockedCompare.mockResolvedValue(true);

    const response = await login(
      authRequest({ email: TEST_USER.email, password: "senha123" }),
    );
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body.message).toBe("Login realizado com sucesso");

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("token=");
    expect(setCookie.toLowerCase()).toContain("httponly");
  });
});

describe("POST /api/auth/logout", () => {
  it("limpa o cookie de sessão", async () => {
    const response = await logout();
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body.message).toBe("Logout realizado com sucesso");

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("token=");
    expect(setCookie).toMatch(/Max-Age=0/i);
  });
});
