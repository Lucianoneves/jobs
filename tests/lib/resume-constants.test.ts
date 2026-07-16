import { describe, expect, it } from "vitest";
import {
  RESUME_MAX_SIZE_BYTES,
  isResumeMimeType,
  validateResumeFile,
} from "@/lib/resume-constants";

describe("isResumeMimeType", () => {
  it("aceita PDF e Word", () => {
    expect(isResumeMimeType("application/pdf")).toBe(true);
    expect(isResumeMimeType("application/msword")).toBe(true);
    expect(
      isResumeMimeType(
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ),
    ).toBe(true);
  });

  it("rejeita outros tipos", () => {
    expect(isResumeMimeType("image/png")).toBe(false);
    expect(isResumeMimeType("text/plain")).toBe(false);
  });
});

describe("validateResumeFile", () => {
  it("aceita PDF dentro do limite", () => {
    expect(
      validateResumeFile({ type: "application/pdf", size: 1024 }),
    ).toBeNull();
  });

  it("rejeita formato inválido", () => {
    expect(
      validateResumeFile({ type: "image/jpeg", size: 100 }),
    ).toMatch(/Formato inválido/);
  });

  it("rejeita arquivo acima do tamanho máximo", () => {
    expect(
      validateResumeFile({
        type: "application/pdf",
        size: RESUME_MAX_SIZE_BYTES + 1,
      }),
    ).toMatch(/no máximo 5MB/);
  });
});
