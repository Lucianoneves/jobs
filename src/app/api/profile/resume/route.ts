import { createReadStream } from "node:fs";
import { access } from "node:fs/promises";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { getAuthUser, unauthorizedResponse } from "@/lib/auth-request";
import { resumeToForm } from "@/lib/profile-mapper";
import { prisma } from "@/lib/prisma";
import { validateResumeFile } from "@/lib/resume-constants";
import {
  deleteResumeFile,
  getResumeAbsolutePath,
  saveResumeFile,
} from "@/lib/resume-storage";

async function ensureProfile(userId: string) { //
  return prisma.profile.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
}

export async function GET() {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedResponse();
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: authUser.userId },
    });

    if (!profile?.resumePath || !profile.resumeFileName || !profile.resumeMimeType) {
      return NextResponse.json(
        { error: "Nenhum currículo enviado" },
        { status: 404 },
      );
    }

    const absolutePath = getResumeAbsolutePath(profile.resumePath);

    try {
      await access(absolutePath);
    } catch {
      return NextResponse.json(
        { error: "Arquivo de currículo não encontrado" },
        { status: 404 },
      );
    }

    const stream = createReadStream(absolutePath);
    const webStream = Readable.toWeb(stream) as ReadableStream;

    return new NextResponse(webStream, {
      headers: {
        "Content-Type": profile.resumeMimeType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(profile.resumeFileName)}"`,
        "Content-Length": String(profile.resumeSize ?? 0),
      },
    });
  } catch (error) {
    console.error("[GET /api/profile/resume]", error);
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        ...(process.env.NODE_ENV === "development" && {
          detail: error instanceof Error ? error.message : String(error),
        }),
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedResponse();
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Arquivo é obrigatório" },
        { status: 400 },
      );
    }

    const validationError = validateResumeFile(file);

    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const profile = await ensureProfile(authUser.userId);
    await deleteResumeFile(profile.resumePath);

    const saved = await saveResumeFile(authUser.userId, file);
    const uploadedAt = new Date();

    const updated = await prisma.profile.update({
      where: { userId: authUser.userId },
      data: {
        resumeFileName: saved.originalName,
        resumeMimeType: saved.mimeType,
        resumeSize: saved.size,
        resumePath: saved.relativePath,
        resumeUploadedAt: uploadedAt,
      },
    });

    return NextResponse.json({
      message: "Currículo enviado com sucesso",
      resume: resumeToForm(updated),
    });
  } catch (error) {
    console.error("[POST /api/profile/resume]", error);
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        ...(process.env.NODE_ENV === "development" && {
          detail: error instanceof Error ? error.message : String(error),
        }),
      },
      { status: 500 },
    );
  }
}

export async function DELETE() {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedResponse();
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: authUser.userId },
    });

    if (!profile?.resumePath) {
      return NextResponse.json({
        message: "Nenhum currículo para remover",
        resume: null,
      });
    }

    await deleteResumeFile(profile.resumePath);

    await prisma.profile.update({
      where: { userId: authUser.userId },
      data: {
        resumeFileName: null,
        resumeMimeType: null,
        resumeSize: null,
        resumePath: null,
        resumeUploadedAt: null,
      },
    });

    return NextResponse.json({
      message: "Currículo removido com sucesso",
      resume: null,
    });
  } catch (error) {
    console.error("[DELETE /api/profile/resume]", error);
    return NextResponse.json(
      {
        error: "Erro interno do servidor",
        ...(process.env.NODE_ENV === "development" && {
          detail: error instanceof Error ? error.message : String(error),
        }),
      },
      { status: 500 },
    );
  }
}
