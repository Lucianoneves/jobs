import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/auth-cookies";

export async function POST() { // metodo para fazer o logout e limpar o cookie
  const response = NextResponse.json({ message: "Logout realizado com sucesso" });

  clearAuthCookie(response);

  return response;
}
