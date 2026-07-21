import { jsonNoStore } from "@/lib/api-response";
import { withAuth } from "@/lib/api-handler";
import { unauthorizedResponse } from "@/lib/auth-request";
import { analyzeJob } from "@/lib/job-analysis";
import { jobToResponse } from "@/lib/job-mapper";
import { getProfileContext } from "@/lib/job-query";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

type JobParams = { id: string };

export const GET = withAuth<JobParams>(
  "[GET /api/jobs/[id]]",
  async ({ authUser, params }) => {
    const context = await getProfileContext(authUser.userId);

    if (
      !context ||
      context.user.email.toLowerCase() !== authUser.email.toLowerCase()
    ) {
      return unauthorizedResponse();
    }

    const job = await prisma.job.findFirst({
      where: { id: params.id, userId: authUser.userId },
    });

    if (!job) {
      return jsonNoStore({ error: "Vaga não encontrada" }, { status: 404 });
    }

    const analysis = analyzeJob(job.requirements, context.keywords);

    return jsonNoStore({ job: jobToResponse(job, analysis) });
  },
);

export const DELETE = withAuth<JobParams>(
  "[DELETE /api/jobs/[id]]",
  async ({ authUser, params }) => {
    const result = await prisma.job.deleteMany({
      where: { id: params.id, userId: authUser.userId },
    });

    if (result.count === 0) {
      return jsonNoStore({ error: "Vaga não encontrada" }, { status: 404 });
    }

    return jsonNoStore({ message: "Vaga removida com sucesso" });
  },
);
