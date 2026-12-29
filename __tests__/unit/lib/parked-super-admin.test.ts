import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { describe, expect, it } from "vitest";
import { middleware } from "@/middleware";
import {
  APP_OPENPEOPLE_HOST,
  isParkedSuperAdminUiPath,
  parkedSuperAdminNotFoundResponse,
  shouldHideParkedSuperAdminUi,
} from "@/lib/parked-super-admin";

const ROOT = process.cwd();

const PUBLIC_HOSTS = [
  "www.openpeople.ai",
  "openpeople.ai",
  "localhost",
  "localhost:3000",
  "127.0.0.1",
  "127.0.0.1:3000",
  "open-people-git-main-openpeoplestudio.vercel.app",
  "open-people-abc123-openpeoplestudio.vercel.app",
  "something.vercel.app",
] as const;

const UI_PATHS = [
  "/super-admin",
  "/super-admin/",
  "/super-admin/users",
  "/super-admin/users/",
  "/super-admin/tenants/security",
  "/super-admin/settings",
  "/super-admin/ai",
  "/super-admin/health",
  "/super-admin/storage",
] as const;

const PASSTHROUGH_PATHS = [
  "/",
  "/brief",
  "/about",
  "/api/super-admin",
  "/api/super-admin/",
  "/api/super-admin/tenants",
  "/api/super-admin/users",
  "/super-administration",
  "/not-super-admin",
] as const;

describe("parked super-admin host and path logic", () => {
  it("treats /super-admin and nested UI paths as parked UI", () => {
    for (const path of UI_PATHS) {
      expect(isParkedSuperAdminUiPath(path), path).toBe(true);
    }
  });

  it("does not treat APIs or other routes as parked UI", () => {
    for (const path of PASSTHROUGH_PATHS) {
      expect(isParkedSuperAdminUiPath(path), path).toBe(false);
    }
  });

  it("404s the UI on www, apex, Vercel previews, and localhost", () => {
    for (const host of PUBLIC_HOSTS) {
      for (const path of UI_PATHS) {
        expect(shouldHideParkedSuperAdminUi(host, path), `${host} ${path}`).toBe(
          true
        );
      }
    }
  });

  it("lets app.openpeople.ai through, with or without a port", () => {
    for (const host of [APP_OPENPEOPLE_HOST, "APP.openpeople.ai", "app.openpeople.ai:443"]) {
      for (const path of UI_PATHS) {
        expect(shouldHideParkedSuperAdminUi(host, path), `${host} ${path}`).toBe(
          false
        );
      }
    }
  });

  it("does not 404 non-UI routes on public hosts", () => {
    for (const host of PUBLIC_HOSTS) {
      for (const path of PASSTHROUGH_PATHS) {
        expect(shouldHideParkedSuperAdminUi(host, path), `${host} ${path}`).toBe(
          false
        );
      }
    }
  });

  it("fails closed when host is missing", () => {
    expect(shouldHideParkedSuperAdminUi(null, "/super-admin")).toBe(true);
    expect(shouldHideParkedSuperAdminUi("", "/super-admin/users")).toBe(true);
    expect(shouldHideParkedSuperAdminUi(undefined, "/brief")).toBe(false);
  });

  it("returns a real 404 with noindex and no-store", () => {
    const response = parkedSuperAdminNotFoundResponse();
    expect(response.status).toBe(404);
    expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("Location")).toBeNull();
  });

  it("is wired from middleware.ts", () => {
    const source = readFileSync(resolve(ROOT, "middleware.ts"), "utf8");
    expect(source).toMatch(/shouldHideParkedSuperAdminUi/);
    expect(source).toMatch(/parkedSuperAdminNotFoundResponse/);
  });

  it("middleware returns 404 for the UI on public and preview hosts", async () => {
    const cases = [
      { host: "www.openpeople.ai", path: "/super-admin" },
      { host: "openpeople.ai", path: "/super-admin/" },
      { host: "localhost:3000", path: "/super-admin/users" },
      {
        host: "open-people-git-hide-super-admin-openpeoplestudio.vercel.app",
        path: "/super-admin/users",
      },
    ] as const;

    for (const { host, path } of cases) {
      const request = new NextRequest(`https://${host}${path}`, {
        headers: { host },
      });
      const response = await middleware(request);
      expect(response).toBeInstanceOf(NextResponse);
      if (!(response instanceof NextResponse)) return;
      expect(response.status, `${host} ${path}`).toBe(404);
      expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
      expect(response.headers.get("Cache-Control")).toBe("no-store");
      expect(response.headers.get("Location")).toBeNull();
    }
  });
});
