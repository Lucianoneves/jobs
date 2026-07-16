import { getAuthUser, unauthorizedResponse } from "@/lib/auth-request";
import {
  buildCurriculumHtml,
  curriculumFileName,
} from "@/lib/curriculum";
import { getAuthenticatedUserProfile } from "@/lib/profile-query";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export async function GET() {
  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return unauthorizedResponse();
    }

    const result = await getAuthenticatedUserProfile(authUser.userId);

    if (!result) {
      return unauthorizedResponse();
    }

    if (result.user.email.toLowerCase() !== authUser.email.toLowerCase()) {
      return unauthorizedResponse();
    }

    const html = buildCurriculumHtml(result.formData);
    const fileName = curriculumFileName(result.formData.basicInfo.fullName);

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `inline; filename="${fileName}"`,
        "Cache-Control": "private, no-store, max-age=0",
        Pragma: "no-cache",
      },
    });
  } catch (error) {
    console.error("[GET /api/profile/curriculum]", error);
    return Response.json(
      {
        error: "Erro interno do servidor",
        ...(process.env.NODE_ENV === "development" && {
          detail: error instanceof Error ? error.message : String(error),
        }),
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      },
    );
  }
}
