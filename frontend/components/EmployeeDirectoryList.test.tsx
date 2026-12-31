import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EmployeeDirectoryList } from "./EmployeeDirectoryList";
import type { Employee } from "@/lib/types";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

const employee: Employee = {
  id: 7,
  employee_code: "ACME-00007",
  first_name: "Ada",
  last_name: "Lovelace",
  email: "ada.lovelace@acme.example",
  country: "United Kingdom",
  department: "Engineering",
  job_title: "Staff Engineer",
  hire_date: "2019-04-01",
  salary_amount: "120000.00",
  currency: "GBP",
  created_at: "2026-01-01T00:00:00",
  updated_at: "2026-01-01T00:00:00",
};

describe("EmployeeDirectoryList", () => {
  beforeEach(() => {
    push.mockClear();
  });

  it("shows edit and delete actions for each employee", () => {
    render(
      <EmployeeDirectoryList
        items={[employee]}
        loading={false}
        sortBy="last_name"
        sortDir="asc"
        onSort={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("link", { name: "Edit" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("button", { name: "Delete" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: "Edit" })[0]).toHaveAttribute(
      "href",
      "/employees/7/edit",
    );
  });

  it("opens details when the employee name is used", async () => {
    const user = userEvent.setup();
    render(
      <EmployeeDirectoryList
        items={[employee]}
        loading={false}
        sortBy="last_name"
        sortDir="asc"
        onSort={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByRole("link", { name: "Ada Lovelace" })).toHaveAttribute(
      "href",
      "/employees/7",
    );
    await user.click(screen.getByRole("button", { name: /Ada Lovelace/ }));
    expect(push).toHaveBeenCalledWith("/employees/7");
  });

  it("asks the parent to delete without opening details", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(
      <EmployeeDirectoryList
        items={[employee]}
        loading={false}
        sortBy="last_name"
        sortDir="asc"
        onSort={vi.fn()}
        onDelete={onDelete}
      />,
    );

    await user.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    expect(onDelete).toHaveBeenCalledWith(employee);
    expect(push).not.toHaveBeenCalled();
  });
});
