"use client";

import { useRef, useState } from "react";
import type { ResumeInfo } from "@/types/profile";
import {
  RESUME_MAX_SIZE_MB,
  validateResumeFile,
} from "@/lib/resume-constants";
import { Button } from "@/components/ui/Button";
import { FormSection } from "@/components/ui/FormSection";

interface ResumeUploadSectionProps {
  resume: ResumeInfo | null;
  onChange: (resume: ResumeInfo | null) => void;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ResumeUploadSection({
  resume,
  onChange,
}: ResumeUploadSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const uploadFile = async (selected: File) => {
    const validationError = validateResumeFile(selected);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsUploading(true);

    try {
      const body = new FormData();
      body.append("file", selected);

      const response = await fetch("/api/profile/resume", {
        method: "POST",
        body,
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Não foi possível enviar o currículo");
        return;
      }

      onChange(data.resume);
    } catch {
      setError("Erro de conexão ao enviar o currículo");
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleFile = (selected: File | null) => {
    if (!selected || isUploading || isRemoving) return;
    void uploadFile(selected);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  };

  const handleRemove = async () => {
    setError(null);
    setIsRemoving(true);

    try {
      const response = await fetch("/api/profile/resume", {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Não foi possível remover o currículo");
        return;
      }

      onChange(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch {
      setError("Erro de conexão ao remover o currículo");
    } finally {
      setIsRemoving(false);
    }
  };

  const busy = isUploading || isRemoving;

  return (
    <FormSection
      title="Upload do Currículo"
      description={`Envie seu currículo em PDF ou Word. Tamanho máximo: ${RESUME_MAX_SIZE_MB}MB.`}
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!busy) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20"
            : "border-zinc-300 dark:border-zinc-700"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          className="hidden"
          disabled={busy}
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
        />

        {resume ? (
          <div className="space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/40">
              <svg
                className="h-6 w-6 text-green-600 dark:text-green-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                {resume.fileName}
              </p>
              <p className="text-sm text-zinc-500">
                {formatFileSize(resume.size)}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="secondary"
                onClick={() => window.open("/api/profile/resume", "_blank")}
                disabled={busy}
              >
                Baixar
              </Button>
              <Button
                variant="secondary"
                onClick={() => inputRef.current?.click()}
                disabled={busy}
              >
                {isUploading ? "Enviando..." : "Trocar arquivo"}
              </Button>
              <Button variant="danger" onClick={handleRemove} disabled={busy}>
                {isRemoving ? "Removendo..." : "Remover"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
              <svg
                className="h-6 w-6 text-zinc-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">
                {isUploading
                  ? "Enviando currículo..."
                  : "Arraste seu currículo aqui"}
              </p>
              {!isUploading && (
                <p className="text-sm text-zinc-500">ou clique para selecionar</p>
              )}
            </div>
            <Button
              variant="secondary"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              {isUploading ? "Enviando..." : "Selecionar arquivo"}
            </Button>
            <p className="text-xs text-zinc-400">
              PDF, DOC ou DOCX — máx. {RESUME_MAX_SIZE_MB}MB
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </FormSection>
  );
}
