import { NextResponse } from "next/server";
import { getAuthUser, unauthorizedResponse } from "@/lib/auth-request";
import {
  filterFilledProfileLists,
  formSectionsToProfileData,
  profileToFormSections,
  type ProfileWithRelations,
} from "@/lib/profile-mapper";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUserProfile, profileInclude } from "@/lib/profile-query";
import { profileUpdateSchema } from "@/lib/validations/profile";
import { parseBody } from "@/lib/validations/parse";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

function jsonNoStore(data: unknown, init?: ResponseInit) {
  const response = NextResponse.json(data, init);
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Pragma", "no-cache");
  return response;
}

export async function GET() {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedResponse();
    }

    const result = await getAuthenticatedUserProfile(authUser.userId);

    if (!result) {
      return unauthorizedResponse();
    }

    if (result.user.email.toLowerCase() !== authUser.email.toLowerCase()) {
      return unauthorizedResponse();
    }

    return jsonNoStore(result.formData);
  } catch (error) {
    console.error("[GET /api/profile]", error);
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
}

export async function PUT(request: Request) {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const filledLists = filterFilledProfileLists(body);

    const parsed = parseBody(profileUpdateSchema, {
      ...body,
      ...filledLists,
    });

    if (parsed.error) {
      return parsed.error;
    }

    const mapped = formSectionsToProfileData(parsed.data);
    const nestedLists = {
      experiences: { create: mapped.experiences },
      educations: { create: mapped.educations },
      skills: { create: mapped.skills },
      languages: { create: mapped.languages },
    };

    const user = await prisma.user.update({
      where: { id: authUser.userId },
      data: {
        name: mapped.userName,
        profile: {
          upsert: {
            create: {
              ...mapped.profile,
              ...nestedLists,
            },
            update: {
              ...mapped.profile,
              experiences: {
                deleteMany: {},
                create: mapped.experiences,
              },
              educations: {
                deleteMany: {},
                create: mapped.educations,
              },
              skills: {
                deleteMany: {},
                create: mapped.skills,
              },
              languages: {
                deleteMany: {},
                create: mapped.languages,
              },
            },
          },
        },
      },
      include: {
        profile: {
          include: profileInclude,
        },
      },
    });

    if (user.email.toLowerCase() !== authUser.email.toLowerCase()) {
      return unauthorizedResponse();
    }

    return jsonNoStore({
      message: "Perfil salvo com sucesso",
      ...profileToFormSections(user, user.profile as ProfileWithRelations | null),
    });
  } catch (error) {
    console.error("[PUT /api/profile]", error);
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
}
