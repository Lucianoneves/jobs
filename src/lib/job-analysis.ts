import type { JobAnalysis } from "@/types/job";

export interface ProfileKeywordSource {
  professionalObjective: { desiredRole: string };
  skills: { name: string }[];
  languages: { name: string }[];
  professionalExperience: { role: string }[];
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function buildProfileKeywords(profile: ProfileKeywordSource): string[] {
  const raw = [
    profile.professionalObjective.desiredRole,
    ...profile.skills.map((item) => item.name),
    ...profile.languages.map((item) => item.name),
    ...profile.professionalExperience.map((item) => item.role),
  ];

  const normalized = raw
    .map(normalizeText)
    .filter((value) => value.length >= 2);

  return Array.from(new Set(normalized));
}

function matchesRequirement(requirement: string, keywords: string[]): boolean {
  const normalizedRequirement = normalizeText(requirement);

  if (!normalizedRequirement) {
    return false;
  }

  return keywords.some(
    (keyword) =>
      normalizedRequirement.includes(keyword) ||
      keyword.includes(normalizedRequirement),
  );
}

export function analyzeJob(
  requirements: string[],
  keywords: string[],
): JobAnalysis {
  const cleaned = requirements
    .map((requirement) => requirement.trim())
    .filter(Boolean);

  const matched: string[] = [];
  const missing: string[] = [];

  for (const requirement of cleaned) {
    if (matchesRequirement(requirement, keywords)) {
      matched.push(requirement);
    } else {
      missing.push(requirement);
    }
  }

  const total = cleaned.length;
  const score = total === 0 ? 0 : Math.round((matched.length / total) * 100);

  return {
    score,
    matchedCount: matched.length,
    total,
    matched,
    missing,
  };
}
