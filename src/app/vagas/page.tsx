import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { JobsManager } from "@/components/jobs/JobsManager";
import { getProfileContext, getUserJobs } from "@/lib/job-query";
import { verifyToken } from "@/lib/jwt";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function VagasPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const auth = token ? verifyToken(token) : null;

  if (!auth) {
    redirect("/entrar");
  }

  const context = await getProfileContext(auth.userId);

  if (
    !context ||
    context.user.email.toLowerCase() !== auth.email.toLowerCase()
  ) {
    redirect("/entrar");
  }

  const jobs = await getUserJobs(auth.userId, context.keywords);
  const hasProfileKeywords = context.keywords.length > 0;

  return (
    <main className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <JobsManager
        key={auth.userId}
        email={auth.email}
        initialJobs={jobs}
        hasProfileKeywords={hasProfileKeywords}
      />
    </main>
  );
}
