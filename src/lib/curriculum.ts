import type {
  AcademicEducation,
  EducationLevel,
  LanguageLevel,
  ProfessionalExperience,
  ProfileFormData,
  SkillLevel,
} from "@/types/profile";
import {
  isEmptyEducation,
  isEmptyExperience,
  isEmptyLanguage,
  isEmptySkill,
} from "@/lib/profile-mapper";

type CurriculumData = Omit<ProfileFormData, "resume">;

const EDUCATION_LEVEL_LABEL: Record<EducationLevel, string> = {
  fundamental: "Ensino Fundamental",
  medio: "Ensino Médio",
  tecnico: "Técnico",
  graduacao: "Graduação",
  pos_graduacao: "Pós-graduação",
  mestrado: "Mestrado",
  doutorado: "Doutorado",
};

const SKILL_LEVEL_LABEL: Record<SkillLevel, string> = {
  basico: "Básico",
  intermediario: "Intermediário",
  avancado: "Avançado",
};

const LANGUAGE_LEVEL_LABEL: Record<LanguageLevel, string> = {
  basico: "Básico",
  intermediario: "Intermediário",
  avancado: "Avançado",
  fluente: "Fluente",
  nativo: "Nativo",
};

const WORK_MODEL_LABEL = {
  presencial: "Presencial",
  remoto: "Remoto",
  hibrido: "Híbrido",
} as const;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatMonth(value: string) {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) {
    return value;
  }

  const [year, month] = value.split("-");
  return `${month}/${year}`;
}

function formatPeriod(
  startDate: string,
  endDate: string,
  ongoingLabel: string,
  ongoing: boolean,
) {
  const start = startDate ? formatMonth(startDate) : "";
  const end = ongoing ? ongoingLabel : endDate ? formatMonth(endDate) : "";

  if (start && end) return `${start} — ${end}`;
  if (start) return start;
  if (end) return end;
  return "";
}

function section(title: string, body: string) {
  if (!body.trim()) {
    return "";
  }

  return `
    <section>
      <h2>${escapeHtml(title)}</h2>
      ${body}
    </section>
  `;
}

function renderExperiences(items: ProfessionalExperience[]) {
  const filled = items.filter((item) => !isEmptyExperience(item));

  if (filled.length === 0) {
    return "";
  }

  return filled
    .map((item) => {
      const period = formatPeriod(
        item.startDate,
        item.endDate,
        "Atual",
        item.current,
      );

      return `
        <article class="item">
          <h3>${escapeHtml(item.role)} — ${escapeHtml(item.company)}</h3>
          ${period ? `<p class="meta">${escapeHtml(period)}</p>` : ""}
          ${
            item.description.trim()
              ? `<p>${escapeHtml(item.description).replaceAll("\n", "<br />")}</p>`
              : ""
          }
        </article>
      `;
    })
    .join("");
}

function renderEducations(items: AcademicEducation[]) {
  const filled = items.filter((item) => !isEmptyEducation(item));

  if (filled.length === 0) {
    return "";
  }

  return filled
    .map((item) => {
      const period = formatPeriod(
        item.startDate,
        item.endDate,
        "Em andamento",
        item.inProgress,
      );
      const level =
        item.level && item.level in EDUCATION_LEVEL_LABEL
          ? EDUCATION_LEVEL_LABEL[item.level]
          : "";

      return `
        <article class="item">
          <h3>${escapeHtml(item.course)} — ${escapeHtml(item.institution)}</h3>
          <p class="meta">
            ${[level, period].filter(Boolean).map(escapeHtml).join(" · ")}
          </p>
        </article>
      `;
    })
    .join("");
}

function renderNamedLevels(
  items: { name: string; level: string }[],
  labels: Record<string, string>,
  isEmpty: (item: { name: string }) => boolean,
) {
  const filled = items.filter((item) => !isEmpty(item));

  if (filled.length === 0) {
    return "";
  }

  return `<ul class="chips">${filled
    .map((item) => {
      const levelLabel =
        item.level && item.level in labels ? labels[item.level] : "";
      const text = levelLabel
        ? `${item.name} (${levelLabel})`
        : item.name;
      return `<li>${escapeHtml(text)}</li>`;
    })
    .join("")}</ul>`;
}

export function buildCurriculumHtml(data: CurriculumData) {
  const { basicInfo, professionalObjective } = data;
  const location = [basicInfo.city, basicInfo.state]
    .filter(Boolean)
    .join(" / ");

  const contactParts = [
    basicInfo.email,
    basicInfo.phone,
    location,
    basicInfo.linkedin,
    basicInfo.portfolio,
  ].filter(Boolean);

  const workModel =
    professionalObjective.workModel &&
    professionalObjective.workModel in WORK_MODEL_LABEL
      ? WORK_MODEL_LABEL[professionalObjective.workModel]
      : "";

  const objectiveMeta = [
    professionalObjective.desiredRole,
    workModel,
    professionalObjective.availability
      ? `Disponibilidade: ${professionalObjective.availability}`
      : "",
  ]
    .filter(Boolean)
    .map(escapeHtml)
    .join(" · ");

  const hasContent =
    Boolean(basicInfo.fullName.trim()) ||
    Boolean(professionalObjective.summary.trim()) ||
    data.professionalExperience.some((item) => !isEmptyExperience(item)) ||
    data.academicEducation.some((item) => !isEmptyEducation(item)) ||
    data.skills.some((item) => !isEmptySkill(item)) ||
    data.languages.some((item) => !isEmptyLanguage(item));

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Currículo — ${escapeHtml(basicInfo.fullName || "Perfil")}</title>
  <style>
    :root {
      color-scheme: light;
      --ink: #18181b;
      --muted: #52525b;
      --line: #e4e4e7;
      --bg: #ffffff;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      color: var(--ink);
      background: #f4f4f5;
      line-height: 1.5;
    }
    .page {
      max-width: 800px;
      margin: 24px auto;
      padding: 40px 48px;
      background: var(--bg);
      border: 1px solid var(--line);
    }
    h1 {
      margin: 0 0 8px;
      font-size: 2rem;
      letter-spacing: -0.02em;
    }
    h2 {
      margin: 28px 0 12px;
      font-size: 1rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      border-bottom: 1px solid var(--line);
      padding-bottom: 6px;
    }
    h3 {
      margin: 0 0 4px;
      font-size: 1.05rem;
    }
    p { margin: 0 0 8px; }
    .contact, .meta { color: var(--muted); font-size: 0.95rem; }
    .item { margin-bottom: 16px; }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      list-style: none;
      padding: 0;
      margin: 0;
    }
    .chips li {
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 4px 12px;
      font-size: 0.92rem;
    }
    .toolbar {
      max-width: 800px;
      margin: 16px auto 0;
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      padding: 0 8px;
    }
    .toolbar button {
      font: inherit;
      border: 1px solid var(--line);
      background: white;
      padding: 8px 14px;
      border-radius: 8px;
      cursor: pointer;
    }
    .empty {
      color: var(--muted);
      font-style: italic;
    }
    @media print {
      body { background: white; }
      .toolbar { display: none; }
      .page { margin: 0; border: none; max-width: none; padding: 0; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button type="button" onclick="window.print()">Imprimir / Salvar PDF</button>
  </div>
  <main class="page">
    <header>
      <h1>${escapeHtml(basicInfo.fullName || "Currículo")}</h1>
      ${
        contactParts.length
          ? `<p class="contact">${contactParts.map(escapeHtml).join(" · ")}</p>`
          : ""
      }
    </header>
    ${
      !hasContent
        ? `<p class="empty">Nenhuma informação de perfil salva ainda. Preencha e salve o perfil para gerar o currículo.</p>`
        : ""
    }
    ${section(
      "Objetivo profissional",
      [
        objectiveMeta ? `<p class="meta">${objectiveMeta}</p>` : "",
        professionalObjective.summary.trim()
          ? `<p>${escapeHtml(professionalObjective.summary).replaceAll("\n", "<br />")}</p>`
          : "",
      ].join(""),
    )}
    ${section("Experiência profissional", renderExperiences(data.professionalExperience))}
    ${section("Formação acadêmica", renderEducations(data.academicEducation))}
    ${section(
      "Habilidades",
      renderNamedLevels(data.skills, SKILL_LEVEL_LABEL, isEmptySkill),
    )}
    ${section(
      "Idiomas",
      renderNamedLevels(data.languages, LANGUAGE_LEVEL_LABEL, isEmptyLanguage),
    )}
  </main>
</body>
</html>`;
}

export function curriculumFileName(fullName: string) {
  const slug = fullName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `curriculo-${slug || "perfil"}.html`;
}
