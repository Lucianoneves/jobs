import { serverError } from "@/lib/api-response";
import { getAuthUser, unauthorizedResponse } from "@/lib/auth-request";
import type { JwtPayload } from "@/lib/jwt";

interface AuthContext<P> {
  authUser: JwtPayload;
  request: Request;
  params: P;
}

type RouteContext<P> = { params: Promise<P> };

export function withAuth<P = unknown>(
  tag: string,
  handler: (ctx: AuthContext<P>) => Promise<Response> | Response,
) {
  return async (
    request: Request,
    routeContext?: RouteContext<P>,
  ): Promise<Response> => {
    try {
      const authUser = await getAuthUser();

      if (!authUser) {
        return unauthorizedResponse();
      }

      const params = routeContext ? await routeContext.params : ({} as P);

      return await handler({ authUser, request, params });
    } catch (error) {
      return serverError(tag, error);
    }
  };
}
