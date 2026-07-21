import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { TEST_USER } from "../../helpers/fixtures";

describe("registerSchema", () => {
  const valid = {
    name: TEST_USER.name,
    email: TEST_USER.email,
    password: "senha123",
    confirmPassword: "senha123",
  };

  it("aceita cadastro válido", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("rejeita nome curto", () => {
    expect(registerSchema.safeParse({ ...valid, name: "A" }).success).toBe(
      false,
    );
  });

  it("rejeita e-mail inválido", () => {
    expect(
      registerSchema.safeParse({ ...valid, email: "nao-e-email" }).success,
    ).toBe(false);
  });

  it("rejeita senha curta", () => {
    expect(
      registerSchema.safeParse({
        ...valid,
        password: "123",
        confirmPassword: "123",
      }).success,
    ).toBe(false);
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
        email: TEST_USER.email,
        password: "senha123",
      }).success,
    ).toBe(true);
  });

  it("rejeita senha vazia", () => {
    expect(
      loginSchema.safeParse({ email: TEST_USER.email, password: "" }).success,
    ).toBe(false);
  });

  it("rejeita e-mail inválido", () => {
    expect(
      loginSchema.safeParse({ email: "invalido", password: "senha123" })
        .success,
    ).toBe(false);
  });
});
