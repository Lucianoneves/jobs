import { NextResponse } from "next/server";
import type { z } from "zod";

export function parseBody<T extends z.ZodType>(schema: T, body: unknown) {
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Dados inválidos";

    return {
      error: NextResponse.json({ error: firstError }, { status: 400 }),
    };
  }

  return { data: parsed.data };
}
