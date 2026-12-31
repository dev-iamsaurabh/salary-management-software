import { buildEmployeeQuery } from "./query";
import type {
  DashboardResponse,
  Employee,
  EmployeeListResponse,
  EmployeePayload,
  EmployeeQuery,
  FilterOptions,
  JobTitleInsight,
} from "./types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body.detail === "string") {
        detail = body.detail;
      } else if (Array.isArray(body.detail)) {
        detail = body.detail
          .map((item: { msg?: string }) => item.msg)
          .filter(Boolean)
          .join(", ");
      }
    } catch {
      // Keep the status text when the body is not JSON.
    }
    throw new Error(detail);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export function listEmployees(query: EmployeeQuery): Promise<EmployeeListResponse> {
  return request(`/api/employees${buildEmployeeQuery(query)}`);
}

export function getEmployee(id: number): Promise<Employee> {
  return request(`/api/employees/${id}`);
}

export function createEmployee(payload: EmployeePayload): Promise<Employee> {
  return request("/api/employees", { method: "POST", body: JSON.stringify(payload) });
}

export function updateEmployee(id: number, payload: EmployeePayload): Promise<Employee> {
  return request(`/api/employees/${id}`, { method: "PUT", body: JSON.stringify(payload) });
}

export function deleteEmployee(id: number): Promise<void> {
  return request(`/api/employees/${id}`, { method: "DELETE" });
}

export function getFilterOptions(): Promise<FilterOptions> {
  return request("/api/meta/filters");
}

export function getDashboard(): Promise<DashboardResponse> {
  return request("/api/insights/dashboard");
}

export function getJobTitleInsights(country?: string): Promise<JobTitleInsight[]> {
  const suffix = country ? `?country=${encodeURIComponent(country)}` : "";
  return request(`/api/insights/by-job-title${suffix}`);
}
