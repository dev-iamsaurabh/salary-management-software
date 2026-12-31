"use client";

import { useEffect, useState } from "react";

export function StorageBanner() {
  const [storage, setStorage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((response) => response.json())
      .then((body: { storage?: string }) => setStorage(body.storage ?? null))
      .catch(() => setStorage(null));
  }, []);

  if (storage !== "sqlite-ephemeral") {
    return null;
  }

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-sm text-amber-950">
      Demo storage is a pre-seeded SQLite snapshot. Creates, edits, and deletes
      last only for this serverless instance. Set DATABASE_URL to Postgres for
      durable writes.
    </div>
  );
}
