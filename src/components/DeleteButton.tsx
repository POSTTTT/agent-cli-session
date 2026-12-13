"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteTarget } from "@/app/actions";
import { AlertIcon, CloseIcon, TrashIcon } from "./Icons";

export function DeleteButton({
  target,
  label,
  confirm,
}: {
  target: string;
  label: string;
  confirm: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    cancelRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, pending]);

  const onConfirm = () => {
    setError(null);
    start(async () => {
      try {
        await deleteTarget(target);
        setOpen(false);
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Delete failed. Check local file permissions and retry.",
        );
      }
    });
  };

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setError(null);
          setOpen(true);
        }}
        aria-label={label}
        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-sm border border-danger-line bg-danger-soft px-2.5 text-xs font-medium text-danger transition-colors hover:border-danger hover:bg-danger-solid hover:text-white disabled:opacity-50 md:min-h-[32px]"
      >
        <TrashIcon size={13} />
        <span>{pending ? "Deleting..." : label}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <button
            type="button"
            aria-label="Close confirmation dialog"
            disabled={pending}
            onClick={() => setOpen(false)}
            className="fixed inset-0"
            style={{ background: "var(--backdrop)" }}
          />
          <div className="relative z-10 w-full max-w-md rounded-lg border border-line-strong bg-surface p-5 text-left shadow-elev">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-danger-soft text-danger">
                  <AlertIcon size={17} />
                </span>
                <h2 id={titleId} className="text-base font-semibold text-ink">
                  Confirm permanent deletion
                </h2>
              </div>
              <button
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                aria-label="Close dialog"
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-sm text-muted hover:bg-subtle hover:text-ink"
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <p id={descId} className="mt-3 text-sm leading-relaxed text-muted">
              {confirm}
            </p>

            {error && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-sm border border-danger-line bg-danger-soft px-3 py-2 text-xs text-danger"
              >
                <AlertIcon size={14} className="mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                ref={cancelRef}
                type="button"
                disabled={pending}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-[44px] items-center rounded-sm border border-line-strong bg-canvas px-4 text-xs font-medium text-ink transition-colors hover:bg-subtle disabled:opacity-50 md:min-h-[36px]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={onConfirm}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm bg-danger-solid px-4 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50 md:min-h-[36px]"
              >
                <TrashIcon size={13} />
                <span>{pending ? "Deleting..." : "Delete permanently"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
