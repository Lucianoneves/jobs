import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  isResumeMimeType,
  RESUME_EXTENSION_BY_MIME,
  type ResumeMimeType,
} from "@/lib/resume-constants";

const UPLOADS_ROOT = path.join(process.cwd(), "uploads", "resumes");

export function getResumeAbsolutePath(relativePath: string) {
  const absolutePath = path.resolve(process.cwd(), relativePath);

  if (!absolutePath.startsWith(UPLOADS_ROOT + path.sep)) {
    throw new Error("Caminho de currículo inválido");
  }

  return absolutePath;
}

export async function saveResumeFile(userId: string, file: File) {
  if (!isResumeMimeType(file.type)) {
    throw new Error("Tipo de arquivo inválido");
  }

  const mimeType = file.type as ResumeMimeType;
  const extension = RESUME_EXTENSION_BY_MIME[mimeType];
  const userDir = path.join(UPLOADS_ROOT, userId);
  const fileName = `curriculo.${extension}`;
  const absolutePath = path.join(userDir, fileName);
  const relativePath = path
    .join("uploads", "resumes", userId, fileName)
    .replaceAll("\\", "/");

  await mkdir(userDir, { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(absolutePath, bytes);

  return {
    relativePath,
    mimeType,
    size: file.size,
    originalName: file.name,
  };
}

export async function deleteResumeFile(relativePath: string | null | undefined) {
  if (!relativePath) {
    return;
  }

  try {
    await unlink(getResumeAbsolutePath(relativePath));
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return;
    }

    throw error;
  }
}
