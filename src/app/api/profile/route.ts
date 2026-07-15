import { NextResponse } from "next/server";
import { getAuthUser, unauthorizedResponse } from "@/lib/auth-request";
import {
  formSectionsToProfileData,
  profileToFormSections,
} from "@/lib/profile-mapper";
import { prisma } from "@/lib/prisma";
import { profileUpdateSchema } from "@/lib/validations/profile";
import { parseBody } from "@/lib/validations/parse";

export async function GET() {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedResponse();
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.userId },
      include: { profile: true },
    });

    if (!user) {
      return unauthorizedResponse();
    }

    const { basicInfo, professionalObjective } = profileToFormSections(
      user,
      user.profile,
    );

    return NextResponse.json({ basicInfo, professionalObjective });
  } catch (error) {
    console.error("[GET /api/profile]", error);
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

export async function PUT(request: Request) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const parsed = parseBody(profileUpdateSchema, body);

    if (parsed.error) {
      return parsed.error;
    }

    const { basicInfo, professionalObjective } = parsed.data;
    const { userName, profile } = formSectionsToProfileData(
      basicInfo,
      professionalObjective,
    );

    const user = await prisma.user.update({
      where: { id: authUser.userId },
      data: {
        name: userName,
        profile: {
          upsert: {
            create: {
              ...profile,
            },
            update: profile,
          },
        },
      },
      include: { profile: true },
    });

    const sections = profileToFormSections(user, user.profile);

    return NextResponse.json({
      message: "Perfil salvo com sucesso",
      ...sections,
    });
  } catch (error) {
    console.error("[PUT /api/profile]", error);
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
