const DEV_JWT_SECRET = "dev-secret-change-in-production";

function isProduction() {
  return process.env.NODE_ENV === "production";
}

function readRequired(name: string, fallback?: string): string {
  const value = process.env[name]?.trim();

  if (value) {
    return value;
  }

  if (fallback !== undefined && !isProduction()) {
    return fallback;
  }

  throw new Error(
    `Variável de ambiente ${name} é obrigatória. Defina-a no arquivo .env.`,
  );
}

export const env = {
  get JWT_SECRET(): string {
    return readRequired("JWT_SECRET", DEV_JWT_SECRET);
  },
  get DATABASE_URL(): string {
    return readRequired("DATABASE_URL");
  },
};
