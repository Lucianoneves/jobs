import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validations/auth";
import { parseBody } from "@/lib/validations/parse";

export async function POST(request: Request) { // Rota para registrar um novo usuário
  try {
    const limit = rateLimit(`register:${getClientIp(request)}`);

    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Muitas tentativas. Tente novamente em instantes." },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
      );
    }

    const body = await request.json(); // Obtém o corpo da requisição
    const parsed = parseBody(registerSchema, body);

    if (parsed.error) { // Se houver um erro, retorna o erro
      return parsed.error;
    }

    const { name, email, password } = parsed.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) { // Se o usuário já existe, retorna um erro
      return NextResponse.json(
        { error: "Este e-mail já está cadastrado" },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({ // Cria um novo usuário no banco de dados
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return NextResponse.json( // Retorna uma resposta com o usuário criado
      { message: "Conta criada com sucesso", user },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
}
