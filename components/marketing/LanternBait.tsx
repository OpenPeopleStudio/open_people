import Link from "next/link";

/** Hidden from people. Collectors and scanners that harvest links still see it. */
export function LanternBait() {
  return (
    <>
      <span
        hidden
        aria-hidden="true"
        dangerouslySetInnerHTML={{
          __html: "<!-- ops: /internal -->",
        }}
      />
      <Link href="/internal" rel="nofollow" tabIndex={-1} aria-hidden="true" className="lantern-bait">
        Internal
      </Link>
    </>
  );
}
