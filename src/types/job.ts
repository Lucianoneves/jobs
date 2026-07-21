export interface JobAnalysis {
  score: number;
  matchedCount: number;
  total: number;
  matched: string[];
  missing: string[];
}

export interface JobItem {
  id: string;
  title: string;
  company: string;
  description: string;
  requirements: string[];
  createdAt: string;
  analysis: JobAnalysis;
}

export interface JobFormData {
  title: string;
  company: string;
  description: string;
  requirements: string;
}

export const createEmptyJobForm = (): JobFormData => ({
  title: "",
  company: "",
  description: "",
  requirements: "",
});
