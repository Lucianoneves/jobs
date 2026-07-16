export const RESUME_MAX_SIZE_MB = 5;
export const RESUME_MAX_SIZE_BYTES = RESUME_MAX_SIZE_MB * 1024 * 1024;

export const RESUME_ACCEPTED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export type ResumeMimeType = (typeof RESUME_ACCEPTED_TYPES)[number];

export const RESUME_EXTENSION_BY_MIME: Record<ResumeMimeType, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
};

export function isResumeMimeType(value: string): value is ResumeMimeType {
  return (RESUME_ACCEPTED_TYPES as readonly string[]).includes(value);
}

export function validateResumeFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!isResumeMimeType(file.type)) {
    return "Formato inválido. Envie um arquivo PDF ou Word (.doc, .docx).";
  }

  if (file.size > RESUME_MAX_SIZE_BYTES) {
    return `O arquivo deve ter no máximo ${RESUME_MAX_SIZE_MB}MB.`;
  }

  return null;
}
