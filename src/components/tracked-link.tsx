"use client";

import type { ReactNode } from "react";
import { track, type AnalyticsEvent } from "@/lib/analytics";

export function TrackedLink({
  href,
  event,
  children,
  className,
  newTab = false,
  params = {}
}: {
  href: string;
  event: AnalyticsEvent;
  children: ReactNode;
  className?: string;
  newTab?: boolean;
  params?: Record<string, unknown>;
}) {
  return (
    <a
      href={href}
      className={className}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noreferrer" : undefined}
      onClick={() => track(event, { ...params, source: window.location.pathname })}
    >
      {children}
    </a>
  );
}
