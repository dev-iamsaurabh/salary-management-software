import Link from "next/link";

export default function Home() {
  return (
    <main className="px-6 py-8">
      <p className="text-sm uppercase tracking-[0.18em] text-slate-500">ACME HR</p>
      <h2 className="mt-1 text-2xl font-semibold">Salary management</h2>
      <p className="mt-2 max-w-2xl text-slate-600">
        Start with the employee directory. Pay insights for country, department,
        and role land on this page next.
      </p>
      <Link
        href="/employees"
        className="mt-6 inline-block rounded-lg bg-[#1c2b3a] px-4 py-2 text-sm font-medium text-white"
      >
        Open directory
      </Link>
    </main>
  );
}
