import { describe, expect, it } from "vitest";
import { formatMoney, formatNumber, fullName } from "./format";

describe("format helpers", () => {
  it("formats USD salaries without cents", () => {
    expect(formatMoney(125000, "USD")).toBe("$125,000");
  });

  it("formats string amounts from the API", () => {
    expect(formatMoney("98000.50", "EUR")).toContain("98,001");
  });

  it("returns an em dash for invalid amounts", () => {
    expect(formatMoney("not-a-number", "USD")).toBe("—");
  });

  it("formats headcount with grouping", () => {
    expect(formatNumber(10000)).toBe("10,000");
  });

  it("joins employee names", () => {
    expect(fullName({ first_name: "Ada", last_name: "Lovelace" })).toBe("Ada Lovelace");
  });
});
