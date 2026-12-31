"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatMoney, fullName } from "@/lib/format";
import type { Employee } from "@/lib/types";

type Props = {
  items: Employee[];
  loading: boolean;
  sortBy: string;
  sortDir: "asc" | "desc";
  onSort: (column: string) => void;
  onDelete: (employee: Employee) => void;
};

const COLUMNS: [string, string][] = [
  ["employee_code", "Code"],
  ["last_name", "Name"],
  ["country", "Country"],
  ["department", "Department"],
  ["job_title", "Job title"],
  ["salary_amount", "Salary"],
];

function ActionButtons({
  employee,
  onDelete,
}: {
  employee: Employee;
  onDelete: (employee: Employee) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={`/employees/${employee.id}/edit`}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-[#1c2b3a]"
        onClick={(event) => event.stopPropagation()}
      >
        Edit
      </Link>
      <button
        type="button"
        className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-700"
        onClick={(event) => {
          event.stopPropagation();
          onDelete(employee);
        }}
      >
        Delete
      </button>
    </div>
  );
}

export function EmployeeDirectoryList({
  items,
  loading,
  sortBy,
  sortDir,
  onSort,
  onDelete,
}: Props) {
  const router = useRouter();

  function openEmployee(id: number) {
    router.push(`/employees/${id}`);
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
        Loading employees…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
        No employees match these filters.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3 md:hidden">
        {items.map((employee) => (
          <article
            key={employee.id}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <button
              type="button"
              onClick={() => openEmployee(employee.id)}
              className="w-full text-left"
            >
              <p className="font-medium text-[#1c2b3a]">{fullName(employee)}</p>
              <p className="text-xs text-slate-500">{employee.email}</p>
              <p className="mt-2 text-sm text-slate-600">
                {employee.job_title} · {employee.department}
              </p>
              <p className="text-sm text-slate-600">
                {employee.country} · {formatMoney(employee.salary_amount, employee.currency)}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-500">{employee.employee_code}</p>
              <p className="mt-2 text-sm font-medium text-[#1c2b3a]">View details</p>
            </button>
            <div className="mt-3">
              <ActionButtons employee={employee} onDelete={onDelete} />
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {COLUMNS.map(([column, label]) => (
                <th key={column} className="px-4 py-3 font-medium">
                  <button type="button" onClick={() => onSort(column)} className="hover:underline">
                    {label}
                    {sortBy === column ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </button>
                </th>
              ))}
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((employee) => (
              <tr
                key={employee.id}
                className="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
                onClick={() => openEmployee(employee.id)}
              >
                <td className="px-4 py-3 font-mono text-xs">{employee.employee_code}</td>
                <td className="px-4 py-3">
                  <Link
                    href={`/employees/${employee.id}`}
                    className="font-medium hover:underline"
                    onClick={(event) => event.stopPropagation()}
                  >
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
                <td className="px-4 py-3">
                  <ActionButtons employee={employee} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
