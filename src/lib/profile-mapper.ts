import type { // Importa os tipos do Prisma
  Education,
  Experience,
  Language,
  Profile,
  Skill,
  User,
} from "@/generated/prisma/client";
import type {
  AcademicEducation, // Importa os tipos do formulário
  BasicInfo,
  Language as FormLanguage,
  ProfessionalExperience, // Importa os tipos do formulário
  ProfessionalObjective,
  ResumeInfo, // Importa os tipos do formulário
  Skill as FormSkill,
} from "@/types/profile";
import type { profileUpdateSchema } from "@/lib/validations/profile";
import type { z } from "zod";

type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>; // Tipo para o input de atualização do perfil

export type ProfileWithRelations = Profile & { // Tipo para o perfil com as relações
  experiences: Experience[];
  educations: Education[];
  skills: Skill[];
  languages: Language[];
};

function formatDateOnly(value: Date): string { // Formata a data apenas com o ano, mês e dia
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateOnly(value: string): Date | null {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(Date.UTC(year, month - 1, day));
}

function emptyEducation(): AcademicEducation { // Função para criar uma formação vazia
  return {
    id: crypto.randomUUID(),
    institution: "",
    course: "",
    level: "",
    startDate: "",
    endDate: "",
    inProgress: false,
  };
}

function emptyExperience(): ProfessionalExperience {
  return {
    id: crypto.randomUUID(),
    company: "",
    role: "",
    startDate: "",
    endDate: "",
    current: false,
    description: "",
  };
}

function emptySkill(): FormSkill { // Função para criar uma habilidade vazia
  return { id: crypto.randomUUID(), name: "", level: "" };
}

function emptyLanguage(): FormLanguage {
  return { id: crypto.randomUUID(), name: "", level: "" };
}

export function isEmptyExperience(
  item: Pick<ProfessionalExperience, "company" | "role">,
) {
  return !item.company.trim() && !item.role.trim();
}

export function isEmptyEducation(
  item: Pick<AcademicEducation, "institution" | "course">,
) {
  return !item.institution.trim() && !item.course.trim();
}

export function isEmptySkill(item: Pick<FormSkill, "name">) {
  return !item.name.trim();
}

export function isEmptyLanguage(item: Pick<FormLanguage, "name">) {
  return !item.name.trim();
}

function resumeToForm(profile: Profile | null): ResumeInfo | null {
  if (
    !profile?.resumeFileName ||
    !profile.resumeMimeType ||
    profile.resumeSize == null ||
    !profile.resumeUploadedAt
  ) {
    return null;
  }

  return {
    fileName: profile.resumeFileName,
    mimeType: profile.resumeMimeType,
    size: profile.resumeSize,
    uploadedAt: profile.resumeUploadedAt.toISOString(),
  };
}

export { resumeToForm };

export function profileToFormSections(
  user: Pick<User, "name" | "email">,
  profile: ProfileWithRelations | null,
) {
  const experiences = profile?.experiences ?? [];
  const educations = profile?.educations ?? [];
  const skills = profile?.skills ?? [];
  const languages = profile?.languages ?? [];

  return {
    basicInfo: {
      fullName: user.name,
      email: user.email,
      phone: profile?.phone ?? "",
      birthDate: profile?.birthDate ? formatDateOnly(profile.birthDate) : "",
      city: profile?.city ?? "",
      state: profile?.state ?? "",
      linkedin: profile?.linkedin ?? "",
      portfolio: profile?.portfolio ?? "",
    } satisfies BasicInfo,
    professionalObjective: {
      desiredRole: profile?.desiredRole ?? "",
      summary: profile?.summary ?? "",
      workModel: profile?.workModel ?? "",
      availability: profile?.availability ?? "",
    } satisfies ProfessionalObjective,
    professionalExperience:
      experiences.length > 0
        ? experiences.map(
            (item): ProfessionalExperience => ({
              id: item.id,
              company: item.company,
              role: item.role,
              startDate: item.startDate ?? "",
              endDate: item.endDate ?? "",
              current: item.current,
              description: item.description ?? "",
            }),
          )
        : [emptyExperience()],
    academicEducation:
      educations.length > 0
        ? educations.map(
            (item): AcademicEducation => ({
              id: item.id,
              institution: item.institution,
              course: item.course,
              level: item.level ?? "",
              startDate: item.startDate ?? "",
              endDate: item.endDate ?? "",
              inProgress: item.inProgress,
            }),
          )
        : [emptyEducation()],
    skills:
      skills.length > 0
        ? skills.map(
            (item): FormSkill => ({
              id: item.id,
              name: item.name,
              level: item.level ?? "",
            }),
          )
        : [emptySkill()],
    languages:
      languages.length > 0
        ? languages.map(
            (item): FormLanguage => ({
              id: item.id,
              name: item.name,
              level: item.level ?? "",
            }),
          )
        : [emptyLanguage()],
    resume: resumeToForm(profile),
  };
}

export function formSectionsToProfileData(input: ProfileUpdateInput) {
  const { basicInfo, professionalObjective } = input;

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
    experiences: input.professionalExperience.map((item) => ({
      company: item.company.trim(),
      role: item.role.trim(),
      startDate: item.startDate || null,
      endDate: item.current ? null : item.endDate || null,
      current: item.current,
      description: item.description.trim() || null,
    })),
    educations: input.academicEducation.map((item) => ({
      institution: item.institution.trim(),
      course: item.course.trim(),
      level: item.level === "" ? null : item.level,
      startDate: item.startDate || null,
      endDate: item.inProgress ? null : item.endDate || null,
      inProgress: item.inProgress,
    })),
    skills: input.skills.map((item) => ({
      name: item.name.trim(),
      level: item.level === "" ? null : item.level,
    })),
    languages: input.languages.map((item) => ({
      name: item.name.trim(),
      level: item.level === "" ? null : item.level,
    })),
  };
}

export function filterFilledProfileLists(body: {
  professionalExperience?: ProfessionalExperience[];
  academicEducation?: AcademicEducation[];
  skills?: FormSkill[];
  languages?: FormLanguage[];
}) {
  return {
    professionalExperience: (body.professionalExperience ?? []).filter(
      (item) => !isEmptyExperience(item),
    ),
    academicEducation: (body.academicEducation ?? []).filter(
      (item) => !isEmptyEducation(item),
    ),
    skills: (body.skills ?? []).filter((item) => !isEmptySkill(item)),
    languages: (body.languages ?? []).filter((item) => !isEmptyLanguage(item)),
  };
}
