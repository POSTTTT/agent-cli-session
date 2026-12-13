"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertIcon, ArrowLeftIcon } from "@/components/Icons";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto mt-8 max-w-lg rounded-lg border border-danger-line bg-surface p-6 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-danger-soft text-danger">
          <AlertIcon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold text-ink">
            Could not load session data
          </h1>
          <p className="mt-1 text-sm text-muted">
            {error.message ||
              "An unexpected error occurred while reading local session files."}
          </p>
          <p className="mt-2 text-xs text-dim">
            Check that the local log folder exists and is readable, then try again.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex min-h-[44px] items-center rounded-sm bg-accent-solid px-4 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover md:min-h-[36px]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-line-strong bg-canvas px-4 text-xs font-medium text-ink transition-colors hover:bg-subtle md:min-h-[36px]"
        >
          <ArrowLeftIcon size={14} />
          <span>Back to projects</span>
        </Link>
      </div>
    </div>
  );
}
