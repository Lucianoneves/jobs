import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine((value) => value === "" || z.url().safeParse(value).success, {
    message: "URL inválida",
  });

const monthOptional = z
  .string()
  .trim()
  .refine((value) => value === "" || /^\d{4}-\d{2}$/.test(value), {
    message: "Use o formato AAAA-MM",
  });

const educationLevelSchema = z.enum([
  "fundamental",
  "medio",
  "tecnico",
  "graduacao",
  "pos_graduacao",
  "mestrado",
  "doutorado",
  "",
]);

const skillLevelSchema = z.enum(["basico", "intermediario", "avancado", ""]);

const languageLevelSchema = z.enum([
  "basico",
  "intermediario",
  "avancado",
  "fluente",
  "nativo",
  "",
]);

export const experienceItemSchema = z.object({
  company: z.string().trim().min(1, "Empresa é obrigatória"),
  role: z.string().trim().min(1, "Cargo é obrigatório"),
  startDate: monthOptional,
  endDate: monthOptional,
  current: z.boolean(),
  description: z.string().trim(),
});

export const educationItemSchema = z.object({
  institution: z.string().trim().min(1, "Instituição é obrigatória"),
  course: z.string().trim().min(1, "Curso é obrigatório"),
  level: educationLevelSchema,
  startDate: monthOptional,
  endDate: monthOptional,
  inProgress: z.boolean(),
});

export const skillItemSchema = z.object({
  name: z.string().trim().min(1, "Habilidade é obrigatória"),
  level: skillLevelSchema,
});

export const languageItemSchema = z.object({
  name: z.string().trim().min(1, "Idioma é obrigatório"),
  level: languageLevelSchema,
});

export const profileUpdateSchema = z.object({
  basicInfo: z.object({
    fullName: z
      .string()
      .trim()
      .min(2, "Nome deve ter pelo menos 2 caracteres"),
    phone: z.string().trim().min(1, "Telefone é obrigatório"),
    birthDate: z.string().trim(),
    city: z.string().trim().min(1, "Cidade é obrigatória"),
    state: z
      .string()
      .trim()
      .min(2, "Estado é obrigatório")
      .max(2, "Use a sigla do estado"),
    linkedin: optionalUrl,
    portfolio: optionalUrl,
  }),
  professionalObjective: z.object({
    desiredRole: z.string().trim().min(1, "Cargo desejado é obrigatório"),
    summary: z.string().trim().min(1, "Resumo profissional é obrigatório"),
    workModel: z.enum(["presencial", "remoto", "hibrido", ""]),
    availability: z.string().trim(),
  }),
  professionalExperience: z.array(experienceItemSchema),
  academicEducation: z.array(educationItemSchema),
  skills: z.array(skillItemSchema),
  languages: z.array(languageItemSchema),
});
