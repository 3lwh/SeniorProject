from app.config import Config, connection_string


def test_health(client):
    assert client.get("/api/health").get_json() == {"status": "ok"}


def test_login_requires_credentials(client):
    res = client.post("/api/login", json={"bannerId": "S100001"})
    assert res.status_code == 400


def test_login_rejects_unknown_user(client, fake_db):
    fake_db(rows=[], columns=["UserID"])
    res = client.post("/api/login", json={"bannerId": "X", "password": "nope"})
    assert res.status_code == 401


def test_login_returns_token_and_user(client, fake_db):
    cols = ["UserID", "BannerID", "FirstName", "LastName", "Email", "Role"]
    fake_db(rows=[(7, "S100001", "Sara", "Ali", "sara@example.edu", "student")], columns=cols)
    res = client.post("/api/login", json={"bannerId": "S100001", "password": "pw"})
    body = res.get_json()
    assert res.status_code == 200
    assert body["token"]
    assert body["user"] == {
        "bannerId": "S100001", "firstName": "Sara", "lastName": "Ali",
        "email": "sara@example.edu", "role": "student",
    }


def test_courses_require_token(client):
    assert client.get("/api/courses").status_code == 401


def test_courses_reject_bad_token(client):
    res = client.get("/api/courses", headers={"Authorization": "Bearer not-a-jwt"})
    assert res.status_code == 401


def test_courses_list(client, fake_db, student_headers):
    fake_db(rows=[(1, "SWE201", "Software Engineering")], columns=["CourseID", "CourseCode", "CourseName"])
    res = client.get("/api/courses", headers=student_headers)
    assert res.status_code == 200
    assert res.get_json()["data"] == [{"CourseID": 1, "CourseCode": "SWE201", "CourseName": "Software Engineering"}]


def test_admin_routes_forbid_students(client, student_headers):
    res = client.delete("/api/courses/1", headers=student_headers)
    assert res.status_code == 403
    res = client.post("/api/registrations/process-automatic", headers=student_headers)
    assert res.status_code == 403


def test_student_registrations_need_student_id(client, student_headers):
    res = client.get("/api/student-registrations", headers=student_headers)
    assert res.status_code == 400


def test_unknown_route_is_json_404(client):
    res = client.get("/api/does-not-exist")
    assert res.status_code == 404
    assert res.get_json() == {"error": "Not found"}


def test_connection_string_modes():
    class Trusted(Config):
        DB_TRUSTED_CONNECTION = True
        DB_SERVER = "srv"

    class SqlAuth(Config):
        DB_TRUSTED_CONNECTION = False
        DB_USERNAME = "u"
        DB_PASSWORD = "p"

    assert "Trusted_Connection=yes" in connection_string(Trusted)
    assert "SERVER=srv" in connection_string(Trusted)
    s = connection_string(SqlAuth)
    assert "UID=u" in s and "PWD=p" in s and "Trusted_Connection" not in s
