import type { ProfileFormData } from "@/types/profile";

export const TEST_USER = { // Dados de teste para o usuário
  id: "user-1",
  name: "Maria Silva",
  email: "maria@email.com",
  password: "hash",
} as const;

export function authUser( // Função para criar um usuário autenticado
  overrides: Partial<{ userId: string; email: string }> = {},
) {
  return {
    userId: overrides.userId ?? TEST_USER.id,
    email: overrides.email ?? TEST_USER.email,
  };
}

export function jsonRequest( // Função para criar uma requisição JSON
  url: string,
  body: unknown,
  method: string = "POST",
) {
  return new Request(url, { // Cria uma requisição HTTP com o método, headers e body especificados
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function emptyExperience(id = "1") { // Função para criar uma experiência vazia
  return {
    id,
    company: "",
    role: "",
    startDate: "",
    endDate: "",
    current: false,
    description: "",
  };
}

export function emptyEducation(id = "1") { // Função para criar uma formação vazia
  return {
    id,
    institution: "",
    course: "",
    level: "" as const,
    startDate: "",
    endDate: "",
    inProgress: false,
  };
}

type ProfilePayload = { // Tipo para o payload do perfil
  basicInfo: {
    fullName: string;
    phone: string;
    birthDate: string;
    city: string;
    state: string;
    linkedin: string;
    portfolio: string;
  };
  professionalObjective: {
    desiredRole: string;
    summary: string;
    workModel: "presencial" | "remoto" | "hibrido" | "";
    availability: string;
  };
  professionalExperience: Array<{
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    current: boolean;
    description: string;
  }>;
  academicEducation: Array<{
    institution: string;
    course: string;
    level:
      | "fundamental"
      | "medio"
      | "tecnico"
      | "graduacao"
      | "pos_graduacao"
      | "mestrado"
      | "doutorado"
      | "";
    startDate: string;
    endDate: string;
    inProgress: boolean;
  }>;
  skills: Array<{
    name: string;
    level: "basico" | "intermediario" | "avancado" | "";
  }>;
  languages: Array<{
    name: string;
    level:
      | "basico"
      | "intermediario"
      | "avancado"
      | "fluente"
      | "nativo"
      | "";
  }>;
};

/** Payload válido para PUT /api/profile e profileUpdateSchema */
export function validProfilePayload(
  overrides: {
    basicInfo?: Partial<ProfilePayload["basicInfo"]>;
    professionalObjective?: Partial<ProfilePayload["professionalObjective"]>;
    professionalExperience?: ProfilePayload["professionalExperience"];
    academicEducation?: ProfilePayload["academicEducation"];
    skills?: ProfilePayload["skills"];
    languages?: ProfilePayload["languages"];
  } = {},
): ProfilePayload {
  const base: ProfilePayload = {
    basicInfo: {
      fullName: TEST_USER.name,
      phone: "11999999999",
      birthDate: "1990-01-15",
      city: "São Paulo",
      state: "SP",
      linkedin: "https://linkedin.com/in/maria",
      portfolio: "",
    },
    professionalObjective: {
      desiredRole: "Desenvolvedora",
      summary: "Profissional com experiência em web.",
      workModel: "remoto",
      availability: "Imediata",
    },
    professionalExperience: [
      {
        company: "Acme",
        role: "Dev",
        startDate: "2020-01",
        endDate: "",
        current: true,
        description: "Desenvolvimento de APIs",
      },
    ],
    academicEducation: [
      {
        institution: "USP",
        course: "Ciência da Computação",
        level: "graduacao",
        startDate: "2016-02",
        endDate: "2020-12",
        inProgress: false,
      },
    ],
    skills: [{ name: "TypeScript", level: "avancado" }],
    languages: [{ name: "Inglês", level: "fluente" }],
  };

  return {
    basicInfo: { ...base.basicInfo, ...overrides.basicInfo },
    professionalObjective: {
      ...base.professionalObjective,
      ...overrides.professionalObjective,
    },
    professionalExperience:
      overrides.professionalExperience ?? base.professionalExperience,
    academicEducation: overrides.academicEducation ?? base.academicEducation,
    skills: overrides.skills ?? base.skills,
    languages: overrides.languages ?? base.languages,
  };
}

/** Dados de formulário para curriculum / form sections */
export function sampleFormData(
  overrides: Partial<Omit<ProfileFormData, "resume">> = {},
): Omit<ProfileFormData, "resume"> {
  return {
    basicInfo: {
      fullName: TEST_USER.name,
      email: TEST_USER.email,
      phone: "11999999999",
      birthDate: "1990-01-15",
      city: "São Paulo",
      state: "SP",
      linkedin: "https://linkedin.com/in/maria",
      portfolio: "",
    },
    professionalObjective: {
      desiredRole: "Desenvolvedora",
      summary: "Experiência em web & APIs",
      workModel: "remoto",
      availability: "Imediata",
    },
    professionalExperience: [
      {
        id: "1",
        company: "Acme",
        role: "Dev",
        startDate: "2020-01",
        endDate: "",
        current: true,
        description: "Linha 1\nLinha 2",
      },
    ],
    academicEducation: [
      {
        id: "1",
        institution: "USP",
        course: "CC",
        level: "graduacao",
        startDate: "2016-02",
        endDate: "2020-12",
        inProgress: false,
      },
    ],
    skills: [{ id: "1", name: "TypeScript", level: "avancado" }],
    languages: [{ id: "1", name: "Inglês", level: "fluente" }],
    ...overrides,
  };
}

export function emptyFormData(): Omit<ProfileFormData, "resume"> {
  return {
    basicInfo: {
      fullName: "",
      email: "",
      phone: "",
      birthDate: "",
      city: "",
      state: "",
      linkedin: "",
      portfolio: "",
    },
    professionalObjective: {
      desiredRole: "",
      summary: "",
      workModel: "",
      availability: "",
    },
    professionalExperience: [emptyExperience()],
    academicEducation: [emptyEducation()],
    skills: [{ id: "1", name: "", level: "" }],
    languages: [{ id: "1", name: "", level: "" }],
  };
}

export function dbUser(overrides: Record<string, unknown> = {}) {
  return {
    id: TEST_USER.id,
    name: TEST_USER.name,
    email: TEST_USER.email,
    password: TEST_USER.password,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
    ...overrides,
  };
}

export function savedProfileAfterPut() {
  const now = new Date();
  return {
    ...dbUser(),
    profile: {
      id: "p1",
      userId: TEST_USER.id,
      phone: "11999999999",
      birthDate: new Date(Date.UTC(1990, 0, 15)),
      city: "São Paulo",
      state: "SP",
      linkedin: null,
      portfolio: null,
      desiredRole: "Desenvolvedora",
      summary: "Profissional com experiência em web.",
      workModel: "remoto",
      availability: "Imediata",
      resumeFileName: null,
      resumeMimeType: null,
      resumeSize: null,
      resumePath: null,
      resumeUploadedAt: null,
      createdAt: now,
      updatedAt: now,
      experiences: [
        {
          id: "e1",
          profileId: "p1",
          company: "Acme",
          role: "Dev",
          startDate: "2020-01",
          endDate: null,
          current: true,
          description: "Desenvolvimento de APIs",
          createdAt: now,
          updatedAt: now,
        },
      ],
      educations: [],
      skills: [
        {
          id: "s1",
          profileId: "p1",
          name: "TypeScript",
          level: "avancado",
          createdAt: now,
          updatedAt: now,
        },
      ],
      languages: [],
    },
  };
}
