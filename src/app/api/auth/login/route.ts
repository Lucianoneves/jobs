import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { setAuthCookie } from "@/lib/auth-cookies";
import { signToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations/auth";
import { parseBody } from "@/lib/validations/parse";

export async function POST(request: Request) { //  metodo para fazer o login e retornar o token
  try {
    const limit = rateLimit(`login:${getClientIp(request)}`);

    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Muitas tentativas. Tente novamente em instantes." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
      );
    }

    const body = await request.json();
    const parsed = parseBody(loginSchema, body);

    if (parsed.error) {
      return parsed.error;
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "E-mail ou senha incorretos" },
        { status: 401 },
      );
    }

    const passwordMatch = await bcrypt.compare(password, user.password); // Compara a senha fornecida com a senha armazenada no banco de dados

    if (!passwordMatch) {
      return NextResponse.json(
        { error: "E-mail ou senha incorretos" },
        { status: 401 },
      );
    }

    const token = signToken({ userId: user.id, email: user.email });

    const response = NextResponse.json({
      message: "Login realizado com sucesso",
    });

    setAuthCookie(response, token);

    return response;
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
}
