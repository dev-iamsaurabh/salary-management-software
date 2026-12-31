"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmployeeDirectoryList } from "@/components/EmployeeDirectoryList";
import { Toast } from "@/components/Toast";
import { deleteEmployee, getFilterOptions, listEmployees } from "@/lib/api";
import { formatNumber, fullName } from "@/lib/format";
import { nextSort } from "@/lib/query";
import type { Employee, FilterOptions } from "@/lib/types";

const PAGE_SIZE = 25;

export default function EmployeesPage() {
  const [items, setItems] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [country, setCountry] = useState("");
  const [department, setDepartment] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [sortBy, setSortBy] = useState("last_name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [filters, setFilters] = useState<FilterOptions>({
    countries: [],
    departments: [],
    job_titles: [],
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const dismissToast = useCallback(() => setToast(null), []);

  const loadEmployees = useCallback(() => {
    setLoading(true);
    return listEmployees({
      page,
      page_size: PAGE_SIZE,
      search,
      country,
      department,
      job_title: jobTitle,
      sort_by: sortBy,
      sort_dir: sortDir,
    })
      .then((result) => {
        setItems(result.items);
        setTotal(result.total);
        setPages(result.pages);
        setError(null);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page, search, country, department, jobTitle, sortBy, sortDir]);

  useEffect(() => {
    getFilterOptions()
      .then(setFilters)
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    const deleted = new URLSearchParams(window.location.search).get("deleted");
    if (!deleted) return;
    setToast(`${deleted} was deleted.`);
    window.history.replaceState({}, "", "/employees");
  }, []);

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  const rangeLabel = useMemo(() => {
    if (total === 0) return "No employees";
    const start = (page - 1) * PAGE_SIZE + 1;
    const end = Math.min(page * PAGE_SIZE, total);
    return `${formatNumber(start)}–${formatNumber(end)} of ${formatNumber(total)}`;
  }, [page, total]);

  function applySearch(event: React.FormEvent) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput);
  }

  function onSort(column: string) {
    const next = nextSort(sortBy, sortDir, column);
    setSortBy(next.sort_by);
    setSortDir(next.sort_dir);
    setPage(1);
  }

  function resetFilters() {
    setSearch("");
    setSearchInput("");
    setCountry("");
    setDepartment("");
    setJobTitle("");
    setPage(1);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteEmployee(pendingDelete.id);
      const deletedName = fullName(pendingDelete);
      setPendingDelete(null);
      setToast(`${deletedName} was deleted.`);
      if (items.length === 1 && page > 1) {
        setPage((value) => value - 1);
      } else {
        await loadEmployees();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete employee");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="px-4 py-4 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Directory</p>
          <h2 className="mt-1 text-2xl font-semibold">Employees</h2>
          <p className="mt-1 text-sm text-slate-600">
            Tap a person to open their record. Edit or delete from the list.
          </p>
        </div>
        <Link
          href="/employees/new"
          className="rounded-lg bg-[#1c2b3a] px-4 py-2 text-sm font-medium text-white"
        >
          Add employee
        </Link>
      </div>

      <form onSubmit={applySearch} className="mt-4 grid gap-2 md:mt-6 md:grid-cols-5 md:gap-3">
        <input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search name, email, or code"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm md:col-span-2"
        />
        <select
          value={country}
          onChange={(event) => {
            setCountry(event.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All countries</option>
          {filters.countries.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <select
          value={department}
          onChange={(event) => {
            setDepartment(event.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All departments</option>
          {filters.departments.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <select
          value={jobTitle}
          onChange={(event) => {
            setJobTitle(event.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All job titles</option>
          {filters.job_titles.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <div className="flex gap-2 md:col-span-5">
          <button type="submit" className="rounded-lg bg-[#1c2b3a] px-4 py-2 text-sm text-white">
            Search
          </button>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm"
          >
            Clear
          </button>
        </div>
      </form>

      {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}

      <div className="mt-4 md:mt-6">
        <EmployeeDirectoryList
          items={items}
          loading={loading}
          sortBy={sortBy}
          sortDir={sortDir}
          onSort={onSort}
          onDelete={setPendingDelete}
        />
      </div>

      <div className="mt-4 flex flex-col gap-3 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <span>{rangeLabel}</span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((value) => value - 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="self-center">
            Page {page} of {Math.max(pages, 1)}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((value) => value + 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={pendingDelete ? `Delete ${fullName(pendingDelete)}?` : "Delete employee?"}
        message="This removes the employee and their current salary. This cannot be undone."
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
      <Toast message={toast} onDismiss={dismissToast} />
    </main>
  );
}
