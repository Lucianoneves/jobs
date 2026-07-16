import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validations/auth";

describe("registerSchema", () => {
  const valid = {
    name: "Maria Silva",
    email: "maria@email.com",
    password: "senha123",
    confirmPassword: "senha123",
  };

  it("aceita cadastro válido", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("rejeita nome curto", () => {
    const result = registerSchema.safeParse({ ...valid, name: "A" });
    expect(result.success).toBe(false);
  });

  it("rejeita e-mail inválido", () => {
    const result = registerSchema.safeParse({
      ...valid,
      email: "nao-e-email",
    });
    expect(result.success).toBe(false);
  });

  it("rejeita senha curta", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "123",
      confirmPassword: "123",
    });
    expect(result.success).toBe(false);
  });

  it("rejeita senhas diferentes", () => {
    const result = registerSchema.safeParse({
      ...valid,
      confirmPassword: "outra-senha",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("As senhas não coincidem");
    }
  });
});

describe("loginSchema", () => {
  it("aceita login válido", () => {
    expect(
      loginSchema.safeParse({
        email: "maria@email.com",
        password: "senha123",
      }).success,
    ).toBe(true);
  });

  it("rejeita senha vazia", () => {
    const result = loginSchema.safeParse({
      email: "maria@email.com",
      password: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejeita e-mail inválido", () => {
    const result = loginSchema.safeParse({
      email: "invalido",
      password: "senha123",
    });
    expect(result.success).toBe(false);
  });
});
