export type EducationLevel =
  | "fundamental"
  | "medio"
  | "tecnico"
  | "graduacao"
  | "pos_graduacao"
  | "mestrado"
  | "doutorado";

export type SkillLevel = "basico" | "intermediario" | "avancado";

export type LanguageLevel =
  | "basico"
  | "intermediario"
  | "avancado"
  | "fluente"
  | "nativo";

export interface BasicInfo {
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  city: string;
  state: string;
  linkedin: string;
  portfolio: string;
}

export interface ProfessionalObjective {
  desiredRole: string;
  summary: string;
  workModel: "presencial" | "remoto" | "hibrido" | "";
  availability: string;
}

export interface AcademicEducation {
  id: string;
  institution: string;
  course: string;
  level: EducationLevel | "";
  startDate: string;
  endDate: string;
  inProgress: boolean;
}

export interface ProfessionalExperience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Skill {
  id: string;
  name: string;
  level: SkillLevel | "";
}

export interface Language {
  id: string;
  name: string;
  level: LanguageLevel | "";
}

export interface ResumeInfo {
  fileName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface ProfileFormData {
  basicInfo: BasicInfo;
  professionalObjective: ProfessionalObjective;
  academicEducation: AcademicEducation[];
  professionalExperience: ProfessionalExperience[];
  skills: Skill[];
  languages: Language[];
  resume: ResumeInfo | null;
}

export const createEmptyProfile = (): ProfileFormData => ({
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
  academicEducation: [
    {
      id: crypto.randomUUID(),
      institution: "",
      course: "",
      level: "",
      startDate: "",
      endDate: "",
      inProgress: false,
    },
  ],
  professionalExperience: [
    {
      id: crypto.randomUUID(),
      company: "",
      role: "",
      startDate: "",
      endDate: "",
      current: false,
      description: "",
    },
  ],
  skills: [{ id: crypto.randomUUID(), name: "", level: "" }],
  languages: [{ id: crypto.randomUUID(), name: "", level: "" }],
  resume: null,
});
