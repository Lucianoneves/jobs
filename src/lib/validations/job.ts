import { z } from "zod";

export const jobCreateSchema = z.object({
  title: z.string().trim().min(1, "Título da vaga é obrigatório"),
  company: z.string().trim(),
  description: z.string().trim(),
  requirements: z
    .array(z.string().trim().min(1))
    .min(1, "Informe ao menos um requisito"),
});
