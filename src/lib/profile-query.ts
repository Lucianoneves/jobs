import {
  profileToFormSections,
  type ProfileWithRelations,
} from "@/lib/profile-mapper";
import { prisma } from "@/lib/prisma";

export const profileInclude = {
  experiences: { orderBy: { startDate: "desc" as const } },
  educations: { orderBy: { startDate: "desc" as const } },
  skills: { orderBy: { name: "asc" as const } },
  languages: { orderBy: { name: "asc" as const } },
};

export async function getAuthenticatedUserProfile(userId: string) { //
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: {
        include: profileInclude,
      },
    },
  });

  if (!user) {
    return null;
  }

  return {
    user,
    formData: profileToFormSections(
      user,
      user.profile as ProfileWithRelations | null,
    ),
  };
}
