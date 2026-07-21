import type { Job } from "@/generated/prisma/client";
import type { JobAnalysis, JobItem } from "@/types/job";

export function jobToResponse(job: Job, analysis: JobAnalysis): JobItem {
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    description: job.description,
    requirements: job.requirements,
    createdAt: job.createdAt.toISOString(),
    analysis,
  };
}
