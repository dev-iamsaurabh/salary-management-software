import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EmployeeForm } from "./EmployeeForm";

describe("EmployeeForm", () => {
  it("updates currency when the country changes", async () => {
    const user = userEvent.setup();
    render(<EmployeeForm submitLabel="Create employee" onSubmit={vi.fn()} />);

    await user.selectOptions(screen.getByLabelText("Country"), "India");
    expect(screen.getByLabelText("Currency")).toHaveValue("INR");
  });

  it("submits the entered salary", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EmployeeForm submitLabel="Create employee" onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("First name"), "Ada");
    await user.type(screen.getByLabelText("Last name"), "Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@acme.example");
    await user.type(screen.getByLabelText("Salary"), "145000");
    await user.click(screen.getByRole("button", { name: "Create employee" }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      first_name: "Ada",
      last_name: "Lovelace",
      email: "ada@acme.example",
      salary_amount: "145000",
      currency: "USD",
    });
  });
});
