export type Employee = {
  id: number;
  employee_code: string;
  first_name: string;
  last_name: string;
  email: string;
  country: string;
  department: string;
  job_title: string;
  hire_date: string;
  salary_amount: string;
  currency: string;
  created_at: string;
  updated_at: string;
};

export type EmployeeListResponse = {
  items: Employee[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
};

export type FilterOptions = {
  countries: string[];
  departments: string[];
  job_titles: string[];
};

export type EmployeePayload = {
  employee_code?: string;
  first_name: string;
  last_name: string;
  email: string;
  country: string;
  department: string;
  job_title: string;
  hire_date: string;
  salary_amount: string;
  currency: string;
};

export type PayStats = {
  headcount: number;
  min_salary: number;
  max_salary: number;
  avg_salary: number;
  median_salary: number;
  currency: string;
};

export type CountryInsight = PayStats & { country: string };
export type DepartmentInsight = PayStats & { department: string };
export type JobTitleInsight = PayStats & { job_title: string; country: string | null };

export type DistributionBucket = {
  label: string;
  min_usd: number;
  max_usd: number | null;
  headcount: number;
};

export type RolePay = {
  job_title: string;
  headcount: number;
  avg_salary_usd: number;
  median_salary_usd: number;
};

export type OverviewInsight = {
  headcount: number;
  country_count: number;
  department_count: number;
  median_salary_usd: number;
  avg_salary_usd: number;
};

export type DashboardResponse = {
  overview: OverviewInsight;
  by_country: CountryInsight[];
  by_department: DepartmentInsight[];
  distribution: DistributionBucket[];
  highest_paid_roles: RolePay[];
  lowest_paid_roles: RolePay[];
};

export type EmployeeQuery = {
  page?: number;
  page_size?: number;
  search?: string;
  country?: string;
  department?: string;
  job_title?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};
