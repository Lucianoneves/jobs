import { withAuth } from "@/lib/api-handler";
import { unauthorizedResponse } from "@/lib/auth-request";
import {
  buildCurriculumHtml,
  curriculumFileName,
} from "@/lib/curriculum";
import { getAuthenticatedUserProfile } from "@/lib/profile-query";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export const GET = withAuth(
  "[GET /api/profile/curriculum]",
  async ({ authUser }) => {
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
  },
);
