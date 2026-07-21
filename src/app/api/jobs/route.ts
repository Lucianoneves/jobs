import { jsonNoStore } from "@/lib/api-response";
import { withAuth } from "@/lib/api-handler";
import { unauthorizedResponse } from "@/lib/auth-request";
import { analyzeJob } from "@/lib/job-analysis";
import { jobToResponse } from "@/lib/job-mapper";
import { getProfileContext, getUserJobs } from "@/lib/job-query";
import { prisma } from "@/lib/prisma";
import { jobCreateSchema } from "@/lib/validations/job";
import { parseBody } from "@/lib/validations/parse";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export const GET = withAuth("[GET /api/jobs]", async ({ authUser }) => {
  const context = await getProfileContext(authUser.userId);

  if (!context) {
    return unauthorizedResponse();
  }

  if (context.user.email.toLowerCase() !== authUser.email.toLowerCase()) {
    return unauthorizedResponse();
  }

  const jobs = await getUserJobs(authUser.userId, context.keywords);

  return jsonNoStore({ jobs });
});

export const POST = withAuth("[POST /api/jobs]", async ({ authUser, request }) => {
  const body = await request.json();
  const requirements = Array.isArray(body?.requirements)
    ? body.requirements
        .map((item: unknown) => (typeof item === "string" ? item.trim() : ""))
        .filter(Boolean)
    : [];

  const parsed = parseBody(jobCreateSchema, { ...body, requirements });

  if (parsed.error) {
    return parsed.error;
  }

  const context = await getProfileContext(authUser.userId);

  if (!context) {
    return unauthorizedResponse();
  }

  if (context.user.email.toLowerCase() !== authUser.email.toLowerCase()) {
    return unauthorizedResponse();
  }

  const job = await prisma.job.create({
    data: {
      userId: authUser.userId,
      title: parsed.data.title,
      company: parsed.data.company,
      description: parsed.data.description,
      requirements: parsed.data.requirements,
    },
  });

  const analysis = analyzeJob(job.requirements, context.keywords);

  return jsonNoStore(
    {
      message: "Vaga salva com sucesso",
      job: jobToResponse(job, analysis),
    },
    { status: 201 },
  );
});
