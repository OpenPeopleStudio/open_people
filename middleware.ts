import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { withRequestContext, logRequest } from "@/lib/observability/edge-logger";
import { withCorrelationId } from "@/lib/observability/edge-correlation";
import {
  parkedSuperAdminNotFoundResponse,
  shouldHideParkedSuperAdminUi,
} from "@/lib/parked-super-admin";
import { checkRateLimit, getRateLimitHeaders } from "@/lib/security/rate-limit";
import { LANTERN_COOKIE } from "@/lib/lantern/types";
import { probeKind } from "@/lib/lantern/probe";

const PUBLIC_API_PATHS: RegExp[] = [
  /^\/api\/health$/,
  /^\/api\/og$/,
  /^\/api\/auth\/login$/,
  /^\/api\/signup$/,
  /^\/api\/email\/inbound\/webhook$/,
  /^\/api\/email\/inbound\/debug$/,
  /^\/api\/email\/webhooks$/,
  /^\/api\/notifications\/webhooks$/,
  /^\/api\/vault\/webhook\/email$/,
  /^\/api\/vault\/quick-upload$/,
  /^\/api\/v1\/chat\/completions$/,
  /^\/api\/v1\/notes$/,
  /^\/api\/events\/dispatch$/,
  /^\/api\/bots\/escalate$/,
  /^\/api\/ask$/,
  /^\/api\/ask\/follow-up$/,
  /^\/api\/lantern$/,
  /^\/api\/lantern\/export$/,
  /^\/api\/lantern\/probe$/,
  /^\/api\/lantern\/channel$/,
];

function isPublicApiPath(pathname: string) {
  return PUBLIC_API_PATHS.some((pattern) => pattern.test(pathname));
}

function isMutatingMethod(method: string) {
  return !["GET", "HEAD", "OPTIONS"].includes(method);
}

function isTrustedOrigin(originHost: string, requestHost: string) {
  if (originHost === requestHost) {
    return true;
  }

  const isOpenPeople = (host: string) =>
    host === "openpeople.ai" || host.endsWith(".openpeople.ai");
  const isLocalhost = (host: string) =>
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.startsWith("localhost:") ||
    host.startsWith("127.0.0.1");

  return (
    (isOpenPeople(originHost) && isOpenPeople(requestHost)) ||
    (isLocalhost(originHost) && isLocalhost(requestHost))
  );
}

function passesCsrfCheck(request: NextRequest) {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) {
    return true;
  }

  const requestHost = request.headers.get("host");
  if (!requestHost) {
    return false;
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      return isTrustedOrigin(originHost, requestHost);
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const refererHost = new URL(referer).host;
      return isTrustedOrigin(refererHost, requestHost);
    } catch {
      return false;
    }
  }

  return false;
}

function lanternPath(pathname: string, search: string): boolean {
  return (
    pathname.startsWith("/lantern") ||
    pathname.startsWith("/internal") ||
    pathname.startsWith("/api/lantern") ||
    Boolean(probeKind(pathname, search))
  );
}

function ensureLanternVisit(request: NextRequest): string | null {
  const url = new URL(request.url);
  if (!lanternPath(url.pathname, url.search)) return null;
  const existing = request.cookies.get(LANTERN_COOKIE)?.value?.trim();
  if (existing) return existing;
  const visitId = crypto.randomUUID();
  request.cookies.set(LANTERN_COOKIE, visitId);
  return visitId;
}

function logAndReturn(
  request: NextRequest,
  startTime: number,
  finalResponse: NextResponse,
  extra?: Record<string, unknown>
) {
  const duration = Date.now() - startTime;
  const statusCode = finalResponse.status;
  const ipHeader = request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip");
  const userAgentHeader = request.headers.get("user-agent");
  const logContext: { ip?: string; userAgent?: string } = {};
  if (ipHeader) {
    logContext.ip = ipHeader;
  }
  if (userAgentHeader) {
    logContext.userAgent = userAgentHeader;
  }
  logRequest(request.method, request.url, statusCode, duration, {
    ...logContext,
    ...extra,
  });
  return finalResponse;
}

async function loggingMiddleware(request: NextRequest) {
  const startTime = Date.now();
  const lanternVisit = ensureLanternVisit(request);

  try {
    const { pathname, search } = new URL(request.url);
    if (shouldHideParkedSuperAdminUi(request.headers.get("host"), pathname)) {
      return logAndReturn(request, startTime, parkedSuperAdminNotFoundResponse());
    }

    // Process the request
    const { response, user } = await updateSession(request);
    const hasAuthorizationHeader = Boolean(request.headers.get("authorization"));

    let finalResponse = response;

    if (pathname.startsWith("/api")) {
      const rateLimitResult = checkRateLimit(request, pathname);
      const rateLimitHeaders = getRateLimitHeaders(rateLimitResult);

      if (!rateLimitResult.allowed) {
        finalResponse = NextResponse.json(
          { error: "Rate limit exceeded" },
          {
            status: 429,
            headers: {
              ...rateLimitHeaders,
              "Retry-After": String(
                Math.max(1, Math.ceil((rateLimitResult.reset - Date.now()) / 1000))
              ),
            },
          }
        );
      } else {
        Object.entries(rateLimitHeaders).forEach(([key, value]) => {
          response.headers.set(key, value);
        });

        if (!isPublicApiPath(pathname) && !user && !hasAuthorizationHeader) {
          finalResponse = NextResponse.json(
            { error: "Authentication required" },
            { status: 401 }
          );
        } else if (isMutatingMethod(request.method) && !hasAuthorizationHeader && !passesCsrfCheck(request)) {
          finalResponse = NextResponse.json(
            { error: "CSRF validation failed" },
            { status: 403 }
          );
        }
      }

      Object.entries(rateLimitHeaders).forEach(([key, value]) => {
        finalResponse.headers.set(key, value);
      });
    }

    const extra: Record<string, unknown> = {};
    const auth = request.headers.get("authorization") ?? "";
    if (auth.includes("opk_canary_")) {
      extra.lantern = "canary-reuse";
    }
    const probe = probeKind(pathname, search);
    if (probe) {
      extra.lantern = probe;
    }

    if (lanternVisit && !finalResponse.cookies.get(LANTERN_COOKIE)) {
      finalResponse.cookies.set(LANTERN_COOKIE, lanternVisit, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return logAndReturn(request, startTime, finalResponse, extra);
  } catch (error) {
    // Log errors
    const duration = Date.now() - startTime;
    const ipHeader = request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip');
    const userAgentHeader = request.headers.get('user-agent');
    const errorContext: { error: Error; ip?: string; userAgent?: string } = {
      error: error as Error,
    };
    if (ipHeader) {
      errorContext.ip = ipHeader;
    }
    if (userAgentHeader) {
      errorContext.userAgent = userAgentHeader;
    }
    logRequest(request.method, request.url, 500, duration, errorContext);

    throw error;
  }
}

export async function middleware(request: NextRequest) {
  return await withRequestContext(
    withCorrelationId(loggingMiddleware)
  )(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files (*.svg, *.png, etc.)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|html)$).*)",
  ],
};
