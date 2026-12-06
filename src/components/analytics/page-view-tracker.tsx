"use client";

import { usePathname } from "next/navigation";
import { startTransition, useEffect, useRef } from "react";
import { recordPageView } from "@/app/actions/analytics";

export function PageViewTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;

    startTransition(async () => {
      try {
        await recordPageView(pathname);
      } catch {
        console.error("[analytics] Page view request failed");
      }
    });
  }, [pathname]);

  return null;
}
