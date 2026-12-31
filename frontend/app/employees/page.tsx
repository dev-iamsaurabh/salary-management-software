"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getFilterOptions, listEmployees } from "@/lib/api";
import { formatMoney, formatNumber, fullName } from "@/lib/format";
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

  useEffect(() => {
    getFilterOptions()
      .then(setFilters)
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    setLoading(true);
    listEmployees({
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

  return (
    <main className="px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Directory</p>
          <h2 className="mt-1 text-2xl font-semibold">Employees</h2>
          <p className="mt-1 text-sm text-slate-600">
            Server-side paging keeps the 10,000-row directory responsive.
          </p>
        </div>
        <Link
          href="/employees/new"
          className="rounded-lg bg-[#1c2b3a] px-4 py-2 text-sm font-medium text-white"
        >
          Add employee
        </Link>
      </div>

      <form onSubmit={applySearch} className="mt-6 grid gap-3 md:grid-cols-5">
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

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {[
                ["employee_code", "Code"],
                ["last_name", "Name"],
                ["country", "Country"],
                ["department", "Department"],
                ["job_title", "Job title"],
                ["salary_amount", "Salary"],
              ].map(([column, label]) => (
                <th key={column} className="px-4 py-3 font-medium">
                  <button type="button" onClick={() => onSort(column)} className="hover:underline">
                    {label}
                    {sortBy === column ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Loading employees…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No employees match these filters.
                </td>
              </tr>
            ) : (
              items.map((employee) => (
                <tr key={employee.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs">{employee.employee_code}</td>
                  <td className="px-4 py-3">
                    <Link href={`/employees/${employee.id}`} className="font-medium hover:underline">
                      {fullName(employee)}
                    </Link>
                    <div className="text-xs text-slate-500">{employee.email}</div>
                  </td>
                  <td className="px-4 py-3">{employee.country}</td>
                  <td className="px-4 py-3">{employee.department}</td>
                  <td className="px-4 py-3">{employee.job_title}</td>
                  <td className="px-4 py-3">
                    {formatMoney(employee.salary_amount, employee.currency)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
        <span>{rangeLabel}</span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((value) => value - 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1 disabled:opacity-40"
          >
            Previous
          </button>
          <span>
            Page {page} of {Math.max(pages, 1)}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setPage((value) => value + 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </main>
  );
}
