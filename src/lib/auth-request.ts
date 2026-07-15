import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyToken, type JwtPayload } from "@/lib/jwt";

export async function getAuthUser(): Promise<JwtPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    return null;
  }

  return verifyToken(token);
}

export function unauthorizedResponse() { // Retorna uma resposta de erro 401 (Não autorizado)
  return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
}
