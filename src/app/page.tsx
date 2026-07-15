import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { verifyToken } from "@/lib/jwt";

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token || !verifyToken(token)) {
    redirect("/entrar");
  }

  return (
    <main className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <ProfileForm />
    </main>
  );
}
