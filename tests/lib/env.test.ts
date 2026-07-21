import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { env } from "@/lib/env";

const ORIGINAL = { ...process.env };

describe("env", () => {
  beforeEach(() => {
    process.env = { ...ORIGINAL };
  });

  afterEach(() => {
    process.env = { ...ORIGINAL };
  });

  it("usa o JWT_SECRET definido no ambiente", () => {
    process.env.NODE_ENV = "production";
    process.env.JWT_SECRET = "segredo-real";
    expect(env.JWT_SECRET).toBe("segredo-real");
  });

  it("usa fallback de desenvolvimento quando JWT_SECRET não está definido", () => {
    process.env.NODE_ENV = "development";
    delete process.env.JWT_SECRET;
    expect(env.JWT_SECRET).toBe("dev-secret-change-in-production");
  });

  it("lança erro em produção quando JWT_SECRET não está definido", () => {
    process.env.NODE_ENV = "production";
    delete process.env.JWT_SECRET;
    expect(() => env.JWT_SECRET).toThrow(/JWT_SECRET/);
  });

  it("lança erro quando DATABASE_URL não está definido", () => {
    delete process.env.DATABASE_URL;
    expect(() => env.DATABASE_URL).toThrow(/DATABASE_URL/);
  });
});
