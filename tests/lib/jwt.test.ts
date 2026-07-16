import { describe, expect, it } from "vitest";
import { signToken, verifyToken } from "@/lib/jwt";

describe("jwt", () => {
  it("assina e verifica um token válido", () => {
    const payload = { userId: "user-1", email: "maria@email.com" };
    const token = signToken(payload);
    const verified = verifyToken(token);

    expect(verified).toMatchObject(payload);
  });

  it("retorna null para token inválido", () => {
    expect(verifyToken("token-invalido")).toBeNull();
  });

  it("retorna null para token vazio", () => {
    expect(verifyToken("")).toBeNull();
  });
});
