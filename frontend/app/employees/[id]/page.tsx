"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { deleteEmployee, getEmployee } from "@/lib/api";
import { formatMoney, fullName } from "@/lib/format";
import type { Employee } from "@/lib/types";

export default function EmployeeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getEmployee(Number(params.id))
      .then(setEmployee)
      .catch((err: Error) => setError(err.message));
  }, [params.id]);

  async function confirmDelete() {
    if (!employee) return;
    setDeleting(true);
    try {
      await deleteEmployee(employee.id);
      router.push(`/employees?deleted=${encodeURIComponent(fullName(employee))}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete employee");
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (error) {
    return <main className="px-4 py-6 text-red-700 sm:px-6 sm:py-8">{error}</main>;
  }
  if (!employee) {
    return <main className="px-4 py-6 text-slate-500 sm:px-6 sm:py-8">Loading employee…</main>;
  }

  const rows = [
    ["Employee code", employee.employee_code],
    ["Email", employee.email],
    ["Country", employee.country],
    ["Department", employee.department],
    ["Job title", employee.job_title],
    ["Hire date", employee.hire_date],
    ["Salary", formatMoney(employee.salary_amount, employee.currency)],
    ["Currency", employee.currency],
  ];

  return (
    <main className="px-4 py-6 sm:px-6 sm:py-8">
      <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Employee</p>
      <h2 className="mt-1 text-2xl font-semibold">{fullName(employee)}</h2>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <Link
          href={`/employees/${employee.id}/edit`}
          className="rounded-lg bg-[#1c2b3a] px-4 py-3 text-center text-sm font-medium text-white"
        >
          Edit employee
        </Link>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="rounded-lg border border-red-300 bg-white px-4 py-3 text-sm font-medium text-red-700"
        >
          Delete employee
        </button>
        <Link
          href="/employees"
          className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-center text-sm"
        >
          Back to directory
        </Link>
      </div>

      <dl className="mt-6 max-w-xl divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-1 gap-1 px-4 py-3 text-sm sm:grid-cols-2 sm:gap-0">
            <dt className="text-slate-500">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <ConfirmDialog
        open={confirmOpen}
        title={`Delete ${fullName(employee)}?`}
        message="This removes the employee and their current salary. This cannot be undone."
        busy={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void confirmDelete()}
      />
    </main>
  );
}
