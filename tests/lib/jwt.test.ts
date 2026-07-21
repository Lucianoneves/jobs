import { describe, expect, it } from "vitest";
import { signToken, verifyToken } from "@/lib/jwt";
import { TEST_USER } from "../helpers/fixtures";

describe("jwt", () => {
  const payload = { userId: TEST_USER.id, email: TEST_USER.email };

  it("assina e verifica um token válido", () => {
    expect(verifyToken(signToken(payload))).toMatchObject(payload);
  });

  it("retorna null para token inválido", () => {
    expect(verifyToken("token-invalido")).toBeNull();
  });

  it("retorna null para token vazio", () => {
    expect(verifyToken("")).toBeNull();
  });
});
