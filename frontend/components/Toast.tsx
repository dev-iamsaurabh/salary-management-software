"use client";

import { useEffect } from "react";

type Props = {
  message: string | null;
  onDismiss: () => void;
};

export function Toast({ message, onDismiss }: Props) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, 3500);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-4 right-4 top-4 z-50 mx-auto max-w-md rounded-lg bg-[#1c2b3a] px-4 py-3 text-sm text-white shadow-lg sm:left-auto sm:top-auto sm:bottom-4"
    >
      <div className="flex items-start justify-between gap-3">
        <p>{message}</p>
        <button type="button" onClick={onDismiss} className="text-white/80 hover:text-white">
          Dismiss
        </button>
      </div>
    </div>
  );
}
