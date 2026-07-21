import { analyzeJob, buildProfileKeywords } from "@/lib/job-analysis";
import { jobToResponse } from "@/lib/job-mapper";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUserProfile } from "@/lib/profile-query";
import type { JobItem } from "@/types/job";

export async function getProfileContext(userId: string) {
  const result = await getAuthenticatedUserProfile(userId);

  if (!result) {
    return null;
  }

  return {
    user: result.user,
    keywords: buildProfileKeywords(result.formData),
  };
}

export async function getUserJobs(
  userId: string,
  keywords: string[],
): Promise<JobItem[]> {
  const jobs = await prisma.job.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return jobs.map((job) =>
    jobToResponse(job, analyzeJob(job.requirements, keywords)),
  );
}
