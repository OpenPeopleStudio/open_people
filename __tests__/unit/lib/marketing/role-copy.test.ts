import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

const PUBLIC_ROLE_FILES = [
  "app/(marketing)/brief/page.tsx",
  "app/(marketing)/coalition/page.tsx",
  "app/(marketing)/compute/page.tsx",
  "app/(marketing)/about/page.tsx",
  "app/(marketing)/page.tsx",
  "app/(marketing)/engage/page.tsx",
  "app/(marketing)/build/page.tsx",
  "app/(marketing)/capital/page.tsx",
  "app/(marketing)/consent/page.tsx",
  "app/(marketing)/power/page.tsx",
  "components/marketing/SiteFooter.tsx",
  "lib/og/copy.ts",
  "lib/desk/compute.ts",
  "lib/marketing/vision.ts",
  "lib/marketing/approach.ts",
  "lib/marketing/home.ts",
  "lib/board/entries.ts",
];

describe("Open People public role copy", () => {
  it("does not call Open People a catalyst or deny a deal seat", () => {
    for (const rel of PUBLIC_ROLE_FILES) {
      const blob = readFileSync(resolve(ROOT, rel), "utf8");
      expect(blob, rel).not.toMatch(/catalyst/i);
      expect(blob, rel).not.toMatch(/not a deal seat/i);
      expect(blob, rel).not.toMatch(/bankable offtake/i);
      expect(blob, rel).not.toMatch(/stays catalyst/i);
      expect(blob, rel).not.toMatch(/own any steel/i);
    }
  });

  it("does not leave a stale Innu no-meeting line on public pages", () => {
    for (const rel of PUBLIC_ROLE_FILES) {
      const blob = readFileSync(resolve(ROOT, rel), "utf8");
      expect(blob, rel).not.toMatch(/No meeting is scheduled/i);
      expect(blob, rel).not.toMatch(/nothing is scheduled/i);
      expect(blob, rel).not.toMatch(/no meeting with the Premier is scheduled/i);
    }
  });

  it("keeps /brief as proponent of the proposed campus", () => {
    const brief = readFileSync(resolve(ROOT, "app/(marketing)/brief/page.tsx"), "utf8");
    expect(brief).toMatch(/Open People leads/i);
    expect(brief).toMatch(/proponent/i);
    expect(brief).toMatch(/Partnership, if any, will be on terms each nation sets/);
    expect(brief).toMatch(/No nation has been asked about this project/);
  });

  it("does not name Perimeter Institute or Banff Centre on public pages", () => {
    const extra = ["content/ask/proposal-knowledge.md"];
    for (const rel of [...PUBLIC_ROLE_FILES, ...extra]) {
      const blob = readFileSync(resolve(ROOT, rel), "utf8");
      expect(blob, rel).not.toMatch(/Perimeter/i);
      expect(blob, rel).not.toMatch(/Banff/i);
    }
  });
});
