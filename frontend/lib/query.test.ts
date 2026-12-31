import { describe, expect, it } from "vitest";
import { buildEmployeeQuery, nextSort } from "./query";

describe("employee query helpers", () => {
  it("omits empty filters and encodes search", () => {
    expect(
      buildEmployeeQuery({
        page: 2,
        page_size: 25,
        search: "  ada  ",
        country: "",
        sort_by: "salary_amount",
        sort_dir: "desc",
      }),
    ).toBe("?page=2&page_size=25&search=ada&sort_by=salary_amount&sort_dir=desc");
  });

  it("toggles sort direction on the same column", () => {
    expect(nextSort("last_name", "asc", "last_name")).toEqual({
      sort_by: "last_name",
      sort_dir: "desc",
    });
  });

  it("starts a new column in ascending order", () => {
    expect(nextSort("last_name", "desc", "country")).toEqual({
      sort_by: "country",
      sort_dir: "asc",
    });
  });
});
