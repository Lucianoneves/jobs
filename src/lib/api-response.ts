import { NextResponse } from "next/server";

export function jsonNoStore(data: unknown, init?: ResponseInit) {
  const response = NextResponse.json(data, init);
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Pragma", "no-cache");
  return response;
}

export function serverError(tag: string, error: unknown) {
  console.error(tag, error);
  return jsonNoStore(
    {
      error: "Erro interno do servidor",
      ...(process.env.NODE_ENV === "development" && {
        detail: error instanceof Error ? error.message : String(error),
      }),
    },
    { status: 500 },
  );
}
