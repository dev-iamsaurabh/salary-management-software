import type { EmployeeQuery } from "./types";

export function buildEmployeeQuery(query: EmployeeQuery): string {
  const params = new URLSearchParams();
  const entries: [string, string | number | undefined][] = [
    ["page", query.page],
    ["page_size", query.page_size],
    ["search", query.search?.trim() || undefined],
    ["country", query.country || undefined],
    ["department", query.department || undefined],
    ["job_title", query.job_title || undefined],
    ["sort_by", query.sort_by],
    ["sort_dir", query.sort_dir],
  ];
  for (const [key, value] of entries) {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  }
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}

export function nextSort(
  currentBy: string,
  currentDir: "asc" | "desc",
  column: string,
): { sort_by: string; sort_dir: "asc" | "desc" } {
  if (currentBy === column) {
    return { sort_by: column, sort_dir: currentDir === "asc" ? "desc" : "asc" };
  }
  return { sort_by: column, sort_dir: "asc" };
}
