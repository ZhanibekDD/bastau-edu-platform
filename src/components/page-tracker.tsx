"use client";

import { useEffect } from "react";
import { track, type AnalyticsEvent } from "@/lib/analytics";

export function PageTracker({ event, params }: { event: AnalyticsEvent; params?: Record<string, unknown> }) {
  useEffect(() => {
    track(event, params);
  }, [event, params]);

  return null;
}
