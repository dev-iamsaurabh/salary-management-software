"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EmployeeForm } from "@/components/EmployeeForm";
import { getEmployee, updateEmployee } from "@/lib/api";
import type { Employee } from "@/lib/types";

export default function EditEmployeePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getEmployee(Number(params.id))
      .then(setEmployee)
      .catch((err: Error) => setError(err.message));
  }, [params.id]);

  if (error) {
    return <main className="px-6 py-8 text-red-700">{error}</main>;
  }
  if (!employee) {
    return <main className="px-6 py-8 text-slate-500">Loading employee…</main>;
  }

  return (
    <main className="px-6 py-8">
      <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Employee</p>
      <h2 className="mt-1 text-2xl font-semibold">
        Edit {employee.first_name} {employee.last_name}
      </h2>
      <div className="mt-6">
        <EmployeeForm
          initial={employee}
          submitLabel="Save changes"
          onSubmit={async (payload) => {
            await updateEmployee(employee.id, {
              ...payload,
              employee_code: payload.employee_code || employee.employee_code,
            });
            router.push(`/employees/${employee.id}`);
          }}
        />
      </div>
    </main>
  );
}
