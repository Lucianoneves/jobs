import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { verifyToken } from "@/lib/jwt";
import { getAuthenticatedUserProfile } from "@/lib/profile-query";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  const auth = token ? verifyToken(token) : null;

  if (!auth) {
    redirect("/entrar");
  }

  const result = await getAuthenticatedUserProfile(auth.userId);

  if (!result || result.user.email.toLowerCase() !== auth.email.toLowerCase()) {
    redirect("/entrar");
  }

  return (
    <main className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <ProfileForm
        key={auth.userId}
        userId={auth.userId}
        email={auth.email}
        initialData={result.formData}
      />
    </main>
  );
}
