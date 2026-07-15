import type { Profile, User } from "@/generated/prisma/client";
import type { BasicInfo, ProfessionalObjective } from "@/types/profile";
import type { profileUpdateSchema } from "@/lib/validations/profile";
import type { z } from "zod";

type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

function formatDateOnly(value: Date): string { // Converte um objeto Date para uma string no formato YYYY-MM-DD
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateOnly(value: string): Date | null { // Converte uma string de data no formato YYYY-MM-DD para um objeto Date
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(Date.UTC(year, month - 1, day));
}

export function profileToFormSections( // Converte os dados do perfil para os dados do formulário
  user: Pick<User, "name" | "email">,
  profile: Profile | null,
): { basicInfo: BasicInfo; professionalObjective: ProfessionalObjective } {
  return {
    basicInfo: {
      fullName: user.name,
      email: user.email,
      phone: profile?.phone ?? "",
      birthDate: profile?.birthDate
        ? formatDateOnly(profile.birthDate)
        : "",
      city: profile?.city ?? "",
      state: profile?.state ?? "",
      linkedin: profile?.linkedin ?? "",
      portfolio: profile?.portfolio ?? "",
    },
    professionalObjective: {
      desiredRole: profile?.desiredRole ?? "",
      summary: profile?.summary ?? "",
      workModel: profile?.workModel ?? "",
      availability: profile?.availability ?? "",
    },
  };
}

export function formSectionsToProfileData( // Converte os dados do formulário para os dados do perfil
  basicInfo: ProfileUpdateInput["basicInfo"],
  professionalObjective: ProfileUpdateInput["professionalObjective"],
) {
  return {
    userName: basicInfo.fullName.trim(),
    profile: {
      phone: basicInfo.phone.trim() || null,
      birthDate: parseDateOnly(basicInfo.birthDate),
      city: basicInfo.city.trim() || null,
      state: basicInfo.state.trim() || null,
      linkedin: basicInfo.linkedin.trim() || null,
      portfolio: basicInfo.portfolio.trim() || null,
      desiredRole: professionalObjective.desiredRole.trim() || null,
      summary: professionalObjective.summary.trim() || null,
      workModel:
        professionalObjective.workModel === ""
          ? null
          : professionalObjective.workModel,
      availability: professionalObjective.availability.trim() || null,
    },
  };
}
