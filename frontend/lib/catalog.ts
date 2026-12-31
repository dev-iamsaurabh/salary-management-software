export const COUNTRY_CURRENCY: Record<string, string> = {
  "United States": "USD",
  "United Kingdom": "GBP",
  India: "INR",
  Germany: "EUR",
  Canada: "CAD",
  Australia: "AUD",
  Singapore: "SGD",
  Brazil: "BRL",
  Japan: "JPY",
  Netherlands: "EUR",
};

export const COUNTRIES = Object.keys(COUNTRY_CURRENCY);

export const DEPARTMENTS = [
  "Engineering",
  "Product",
  "Design",
  "Sales",
  "Marketing",
  "Finance",
  "Human Resources",
  "Operations",
  "Legal",
  "Customer Success",
];

export const JOB_TITLES_BY_DEPARTMENT: Record<string, string[]> = {
  Engineering: [
    "Software Engineer",
    "Senior Software Engineer",
    "Staff Engineer",
    "Engineering Manager",
    "QA Engineer",
  ],
  Product: ["Product Manager", "Senior Product Manager", "Product Analyst"],
  Design: ["Product Designer", "Senior Product Designer", "UX Researcher"],
  Sales: ["Account Executive", "Sales Manager", "Sales Development Representative"],
  Marketing: ["Marketing Manager", "Content Strategist", "Growth Marketer"],
  Finance: ["Financial Analyst", "Accountant", "Finance Manager"],
  "Human Resources": ["HR Business Partner", "Recruiter", "HR Manager"],
  Operations: ["Operations Analyst", "Operations Manager", "Workplace Coordinator"],
  Legal: ["Counsel", "Paralegal", "Compliance Manager"],
  "Customer Success": [
    "Customer Success Manager",
    "Support Specialist",
    "Support Manager",
  ],
};

export const ALL_JOB_TITLES = Object.values(JOB_TITLES_BY_DEPARTMENT).flat();
