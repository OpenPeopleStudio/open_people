"use client";

import { useEffect } from "react";

export function LanternBeacon({ path }: { path: string }) {
  useEffect(() => {
    void fetch("/api/lantern", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "js", path }),
    }).catch(() => undefined);
  }, [path]);

  return null;
}
