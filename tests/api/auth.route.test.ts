import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ //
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
import { POST as register } from "@/app/api/auth/register/route";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";

const mockedFindUnique = vi.mocked(prisma.user.findUnique);
const mockedCreate = vi.mocked(prisma.user.create);
const mockedHash = vi.mocked(bcrypt.hash);
const mockedCompare = vi.mocked(bcrypt.compare);

function jsonRequest(body: unknown) { //TODO: Adicionar o retorno da requisição JSON
  return new Request("http://localhost/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/auth/register", () => { //TODO: Adicionar o teste de criação de usuário
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 400 quando os dados são inválidos", async () => {  
    const response = await register(
      jsonRequest({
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
    mockedFindUnique.mockResolvedValue({
      id: "1",
      name: "Existente",
      email: "maria@email.com",
      password: "hash",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const response = await register(
      jsonRequest({
        name: "Maria Silva",
        email: "maria@email.com",
        password: "senha123",
        confirmPassword: "senha123",
      }),
    );

    expect(response.status).toBe(409);
    const body = await response.json();
    expect(body.error).toBe("Este e-mail já está cadastrado");
  });

  it("cria usuário e retorna 201", async () => {
    mockedFindUnique.mockResolvedValue(null);
    mockedHash.mockResolvedValue("hashed-password");
    mockedCreate.mockResolvedValue({
      id: "user-1",
      name: "Maria Silva",
      email: "maria@email.com",
      createdAt: new Date("2024-01-01"),
    } as never);

    const response = await register(
      jsonRequest({
        name: "Maria Silva",
        email: "maria@email.com",
        password: "senha123",
        confirmPassword: "senha123",
      }),
    );

    expect(response.status).toBe(201);
    expect(mockedHash).toHaveBeenCalledWith("senha123", 10);
    expect(mockedCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          name: "Maria Silva",
          email: "maria@email.com",
          password: "hashed-password",
        },
      }),
    );

    const body = await response.json();
    expect(body.message).toBe("Conta criada com sucesso");
    expect(body.user.email).toBe("maria@email.com");
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna 401 quando o usuário não existe", async () => {
    mockedFindUnique.mockResolvedValue(null);

    const response = await login(
      jsonRequest({
        email: "maria@email.com",
        password: "senha123",
      }),
    );

    expect(response.status).toBe(401);
  });

  it("retorna 401 quando a senha está incorreta", async () => {
    mockedFindUnique.mockResolvedValue({
      id: "user-1",
      name: "Maria",
      email: "maria@email.com",
      password: "hash",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    mockedCompare.mockResolvedValue(false);

    const response = await login(
      jsonRequest({
        email: "maria@email.com",
        password: "errada",
      }),
    );

    expect(response.status).toBe(401);
  });

  it("autentica e define cookie httpOnly", async () => {
    mockedFindUnique.mockResolvedValue({
      id: "user-1",
      name: "Maria",
      email: "maria@email.com",
      password: "hash",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    mockedCompare.mockResolvedValue(true);

    const response = await login(
      jsonRequest({
        email: "maria@email.com",
        password: "senha123",
      }),
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.message).toBe("Login realizado com sucesso");

    const setCookie = response.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("token=");
    expect(setCookie.toLowerCase()).toContain("httponly");
  });
});

describe("POST /api/auth/logout", () => { //TODO: Adicionar o teste de logout
  it("limpa o cookie de sessão", async () => {
    const response = await logout();
    expect(response.status).toBe(200); // retorno do logout

    const body = await response.json();
    expect(body.message).toBe("Logout realizado com sucesso"); // expectativa do logout

    const setCookie = response.headers.get("set-cookie") ?? ""; // expectativa do cookie
    expect(setCookie).toContain("token=");
    expect(setCookie).toMatch(/Max-Age=0/i);
  });
});
