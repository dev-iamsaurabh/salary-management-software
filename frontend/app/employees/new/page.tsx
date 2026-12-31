"use client";

import { useRouter } from "next/navigation";
import { EmployeeForm } from "@/components/EmployeeForm";
import { createEmployee } from "@/lib/api";

export default function NewEmployeePage() {
  const router = useRouter();

  return (
    <main className="px-6 py-8">
      <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Directory</p>
      <h2 className="mt-1 text-2xl font-semibold">Add employee</h2>
      <p className="mt-2 text-sm text-slate-600">
        Currency follows the employee’s country so local pay stays consistent.
      </p>
      <div className="mt-6">
        <EmployeeForm
          submitLabel="Create employee"
          onSubmit={async (payload) => {
            const created = await createEmployee(payload);
            router.push(`/employees/${created.id}`);
          }}
        />
      </div>
    </main>
  );
}
