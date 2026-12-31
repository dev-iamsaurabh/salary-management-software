from __future__ import annotations

from datetime import date

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models import Employee
from tests.conftest import make_employee


def _payload(**overrides) -> dict:
    data = {
        "first_name": "Grace",
        "last_name": "Hopper",
        "email": "grace.hopper@acme.example",
        "country": "United States",
        "department": "Engineering",
        "job_title": "Senior Software Engineer",
        "hire_date": "2018-06-15",
        "salary_amount": "155000.00",
        "currency": "USD",
    }
    data.update(overrides)
    return data


def _seed(db: Session, count: int = 30) -> None:
    countries = ["United States", "India", "Germany"]
    departments = ["Engineering", "Sales", "Finance"]
    titles = {
        "Engineering": "Software Engineer",
        "Sales": "Account Executive",
        "Finance": "Accountant",
    }
    currencies = {"United States": "USD", "India": "INR", "Germany": "EUR"}
    for i in range(1, count + 1):
        country = countries[i % 3]
        department = departments[(i // 3) % 3]
        db.add(
            Employee(
                employee_code=f"ACME-{i:05d}",
                first_name=f"Pat{i:02d}",
                last_name=f"Lee{i:02d}",
                email=f"pat{i:02d}@acme.example",
                country=country,
                department=department,
                job_title=titles[department],
                hire_date=date(2020, 1, 1),
                salary_amount=50_000 + i * 1000,
                currency=currencies[country],
            )
        )
    db.commit()


def test_create_and_get_employee(client: TestClient) -> None:
    created = client.post("/api/employees", json=_payload())
    assert created.status_code == 201
    body = created.json()
    assert body["employee_code"] == "ACME-00001"
    assert body["email"] == "grace.hopper@acme.example"

    fetched = client.get(f"/api/employees/{body['id']}")
    assert fetched.status_code == 200
    assert fetched.json()["last_name"] == "Hopper"


def test_create_rejects_duplicate_email(client: TestClient) -> None:
    assert client.post("/api/employees", json=_payload()).status_code == 201
    duplicate = client.post(
        "/api/employees",
        json=_payload(employee_code="ACME-00099", first_name="Other"),
    )
    assert duplicate.status_code == 409


def test_create_rejects_invalid_salary(client: TestClient) -> None:
    response = client.post("/api/employees", json=_payload(salary_amount="0"))
    assert response.status_code == 422


def test_update_salary(client: TestClient) -> None:
    employee_id = client.post("/api/employees", json=_payload()).json()["id"]
    updated = client.put(
        f"/api/employees/{employee_id}",
        json=_payload(employee_code="ACME-00001", salary_amount="162000.00"),
    )
    assert updated.status_code == 200
    assert updated.json()["salary_amount"] == "162000.00"


def test_delete_employee(client: TestClient) -> None:
    employee_id = client.post("/api/employees", json=_payload()).json()["id"]
    deleted = client.delete(f"/api/employees/{employee_id}")
    assert deleted.status_code == 204
    assert client.get(f"/api/employees/{employee_id}").status_code == 404


def test_list_paginates_on_the_server(client: TestClient, db: Session) -> None:
    _seed(db, 30)
    page1 = client.get("/api/employees", params={"page": 1, "page_size": 10})
    page2 = client.get("/api/employees", params={"page": 2, "page_size": 10})
    assert page1.status_code == 200
    body = page1.json()
    assert body["total"] == 30
    assert body["pages"] == 3
    assert len(body["items"]) == 10
    ids_page1 = {item["id"] for item in body["items"]}
    ids_page2 = {item["id"] for item in page2.json()["items"]}
    assert ids_page1.isdisjoint(ids_page2)


def test_list_search_filter_and_sort(client: TestClient, db: Session) -> None:
    _seed(db, 30)
    searched = client.get("/api/employees", params={"search": "pat01"})
    assert searched.json()["total"] == 1
    assert searched.json()["items"][0]["first_name"] == "Pat01"

    filtered = client.get(
        "/api/employees",
        params={"country": "India", "department": "Engineering", "page_size": 50},
    )
    assert filtered.json()["total"] > 0
    assert all(item["country"] == "India" for item in filtered.json()["items"])
    assert all(item["department"] == "Engineering" for item in filtered.json()["items"])

    sorted_desc = client.get(
        "/api/employees",
        params={"sort_by": "salary_amount", "sort_dir": "desc", "page_size": 5},
    )
    salaries = [float(item["salary_amount"]) for item in sorted_desc.json()["items"]]
    assert salaries == sorted(salaries, reverse=True)


def test_missing_employee_returns_404(client: TestClient) -> None:
    assert client.get("/api/employees/999").status_code == 404


def test_filter_options(client: TestClient, db: Session) -> None:
    db.add(make_employee())
    db.commit()
    options = client.get("/api/meta/filters")
    assert options.status_code == 200
    assert "United Kingdom" in options.json()["countries"]
    assert "Engineering" in options.json()["departments"]
