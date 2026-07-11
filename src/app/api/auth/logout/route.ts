import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/auth-cookies";

export async function POST() {
  const response = NextResponse.json({ message: "Logout realizado com sucesso" });

  clearAuthCookie(response);

  return response;
}
