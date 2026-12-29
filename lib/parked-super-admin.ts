import { NextResponse } from "next/server";

/** The only host that may serve the parked /super-admin UI. */
export const APP_OPENPEOPLE_HOST = "app.openpeople.ai";

export const PARKED_SUPER_ADMIN_NOT_FOUND_HEADERS = {
  "X-Robots-Tag": "noindex",
  "Cache-Control": "no-store",
} as const;

/**
 * Strip a trailing port and lowercase. IPv6 literals keep their brackets.
 */
export function normalizeRequestHost(host: string | null | undefined): string {
  if (!host) return "";
  const trimmed = host.trim().toLowerCase();
  const ipv6 = trimmed.match(/^(\[[^\]]+\])(?::\d+)?$/);
  if (ipv6?.[1]) return ipv6[1];
  return trimmed.replace(/:\d+$/, "");
}

/**
 * Parked UI paths only — never /api/super-admin/*.
 * Matches /super-admin and /super-admin/* at any depth, with or without a
 * trailing slash.
 */
export function isParkedSuperAdminUiPath(pathname: string): boolean {
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return path === "/super-admin" || path.startsWith("/super-admin/");
}

export function isAppOpenPeopleHost(host: string | null | undefined): boolean {
  return normalizeRequestHost(host) === APP_OPENPEOPLE_HOST;
}

/**
 * True when middleware should 404 the parked admin UI for this request.
 * Fail closed: missing host is not app.openpeople.ai.
 */
export function shouldHideParkedSuperAdminUi(
  host: string | null | undefined,
  pathname: string
): boolean {
  return isParkedSuperAdminUiPath(pathname) && !isAppOpenPeopleHost(host);
}

export function parkedSuperAdminNotFoundResponse(): NextResponse {
  return new NextResponse("Not Found", {
    status: 404,
    headers: PARKED_SUPER_ADMIN_NOT_FOUND_HEADERS,
  });
}
