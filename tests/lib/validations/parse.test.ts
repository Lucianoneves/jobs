import { describe, expect, it } from "vitest";
import { z } from "zod";
import { parseBody } from "@/lib/validations/parse";

const schema = z.object({
  name: z.string().min(2, "Nome muito curto"),
});

describe("parseBody", () => {
  it("retorna data quando o body é válido", () => {
    const result = parseBody(schema, { name: "Ana" });
    expect(result).toEqual({ data: { name: "Ana" } });
  });

  it("retorna resposta 400 com a primeira mensagem de erro", async () => {
    const result = parseBody(schema, { name: "A" });
    expect(result.error).toBeDefined();

    const response = result.error!;
    expect(response.status).toBe(400);

    const json = await response.json();
    expect(json).toEqual({ error: "Nome muito curto" });
  });
});
