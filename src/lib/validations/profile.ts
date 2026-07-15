import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine((value) => value === "" || z.url().safeParse(value).success, {
    message: "URL inválida",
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
});
