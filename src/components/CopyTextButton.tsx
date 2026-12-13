"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

export function CopyTextButton({
  text,
  label = "Copy",
}: {
  text: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in non-secure contexts.
    }
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={copied ? "Copied" : label}
      title={copied ? "Copied" : label}
      className="inline-flex min-h-[32px] items-center gap-1 rounded-sm border border-line-strong bg-surface px-2 font-sans text-xs font-medium text-muted transition-colors hover:border-accent hover:text-ink"
    >
      {copied ? <CheckIcon size={12} className="text-agent" /> : <CopyIcon size={12} />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
