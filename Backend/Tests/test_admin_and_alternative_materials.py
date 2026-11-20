import pytest
from fastapi.testclient import TestClient
import sys
from pathlib import Path

# Add Backend to path
backend_path = Path(__file__).resolve().parent.parent
if str(backend_path) not in sys.path:
    sys.path.insert(0, str(backend_path))

from main import app
import database


@pytest.fixture
def client():
    return TestClient(app)


def test_admin_dashboard_summary(client):
    res = client.get("/admin/summary")
    assert res.status_code == 200
    data = res.json()
    assert "total_students" in data
    assert "total_enrollments" in data
    assert "subjects_breakdown" in data
    assert "recent_activity" in data
    assert data["total_students"] >= 1
    assert len(data["subjects_breakdown"]) == 3


def test_admin_students_list_and_filtering(client):
    # 1. Fetch all
    res = client.get("/admin/students")
    assert res.status_code == 200
    students = res.json()
    assert len(students) >= 1

    first_student = students[0]
    assert "student_id" in first_student
    assert "name" in first_student
    assert "enrolled_subjects" in first_student
    assert "average_score" in first_student

    # 2. Filter by subject
    res_subj = client.get("/admin/students?subject=OOPS")
    assert res_subj.status_code == 200
    oops_students = res_subj.json()
    for s in oops_students:
        assert any(es["subject_name"] == "OOPS" for es in s["enrolled_subjects"])


def test_admin_student_detail(client):
    res = client.get("/admin/students/1")
    assert res.status_code == 200
    data = res.json()
    assert "student" in data
    assert "summary" in data
    assert "subjects" in data
    assert len(data["subjects"]) == 3


def test_admin_enroll_student(client):
    payload = {
        "student_id": 999,
        "subject": "Data Structures",
        "status": "Active"
    }
    res = client.post("/admin/students/enroll", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["student_id"] == 999
    assert data["subject_name"] == "Data Structures"


def test_alternative_study_materials_endpoint(client):
    res = client.get("/study-materials/OOPS/Classes%20and%20Objects/alternative")
    assert res.status_code == 200
    data = res.json()
    assert data["count"] >= 1
    assert len(data["materials"]) >= 1
    assert any(m["type"] in ("youtube", "website") for m in data["materials"])


def test_assessment_fail_below_40_recommends_same_topic_and_alternatives(client):
    # Generate assessment
    gen_res = client.get("/assessment/generate/OOPS/Classes%20and%20Objects?count=5")
    assert gen_res.status_code == 200
    aid = gen_res.json()["assessment_id"]

    # Deliberately submit incorrect answers to get score 0% (< 40%)
    wrong_answers = ["INCORRECT_CHOICE_XYZ"] * 5
    sub_res = client.post("/assessment/submit", json={"assessment_id": aid, "answers": wrong_answers})
    assert sub_res.status_code == 200
    res_data = sub_res.json()

    assert res_data["percentage"] < 40.0
    assert res_data["topic_cleared"] is False
    assert res_data["next_topic"] is None  # Does NOT advance
    assert res_data["recommended_topic"] is not None
    assert res_data["recommended_topic"]["name"] == "Classes and Objects"
    assert res_data["recommended_topic"]["failed_test"] is True
    assert len(res_data["recommended_topic"]["alternative_materials"]) >= 1


def test_admin_excluded_from_student_roster(client):
    """Verify that Pragnya Samal (Admin) is excluded from the student roster in Admin view."""
    res = client.get("/admin/students")
    assert res.status_code == 200
    students = res.json()
    for s in students:
        assert s["email"].lower() != "admin@personalizedlearning.edu"
        assert "pragnya" not in s["name"].lower()
        assert s.get("role") != "admin"


def test_student_registration_and_admin_sync(client):
    """Verify new student registration records exact datetime, course, roll number, and syncs to Admin Dashboard."""
    import uuid
    unique_email = f"learner_{uuid.uuid4().hex[:8]}@university.edu"
    reg_payload = {
        "name": "Aarav Gupta",
        "email": unique_email,
        "roll_number": "CS202488",
        "branch": "Computer Science",
        "subject": "OOPS",
        "password": "securepassword123"
    }

    reg_res = client.post("/auth/register", json=reg_payload)
    assert reg_res.status_code == 200
    data = reg_res.json()
    assert data["success"] is True
    student_data = data["student"]
    assert student_data["name"] == "Aarav Gupta"
    assert student_data["email"] == unique_email
    assert student_data["roll_number"] == "CS202488"
    assert student_data["branch"] == "Computer Science"
    assert student_data["enrolled_subject"] == "OOPS"
    assert "joined_on" in student_data
    student_id = student_data["student_id"]

    # Verify that Admin Dashboard immediately sees the student
    admin_res = client.get("/admin/students")
    assert admin_res.status_code == 200
    students = admin_res.json()
    found = next((s for s in students if s["student_id"] == student_id), None)
    assert found is not None
    assert found["name"] == "Aarav Gupta"
    assert found["roll_number"] == "CS202488"
    assert found["branch"] == "Computer Science"
    assert found["joined_on"] == student_data["joined_on"]
    assert any(es["subject_name"] == "OOPS" for es in found["enrolled_subjects"])

    # Verify student drilldown API
    detail_res = client.get(f"/admin/students/{student_id}")
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert detail["student"]["roll_number"] == "CS202488"
    assert detail["student"]["branch"] == "Computer Science"
    assert detail["student"]["joined_on"] == student_data["joined_on"]
