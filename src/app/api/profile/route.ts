import { jsonNoStore } from "@/lib/api-response";
import { withAuth } from "@/lib/api-handler";
import { unauthorizedResponse } from "@/lib/auth-request";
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

export const GET = withAuth("[GET /api/profile]", async ({ authUser }) => {
  const result = await getAuthenticatedUserProfile(authUser.userId);

  if (!result) {
    return unauthorizedResponse();
  }

  if (result.user.email.toLowerCase() !== authUser.email.toLowerCase()) {
    return unauthorizedResponse();
  }

  return jsonNoStore(result.formData);
});

export const PUT = withAuth("[PUT /api/profile]", async ({ authUser, request }) => {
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
});
