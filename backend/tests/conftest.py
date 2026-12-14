import sys
from pathlib import Path

import jwt
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import create_app  # noqa: E402
from app.config import Config  # noqa: E402


class FakeCursor:
    """Minimal pyodbc-like cursor that returns canned rows for any query."""

    def __init__(self, rows=None, columns=None):
        self._rows = rows or []
        self.description = [(c,) for c in (columns or [])]
        self.executed = []

    def execute(self, sql, *params):
        self.executed.append((sql, params))
        return self

    def fetchone(self):
        return self._rows[0] if self._rows else None

    def fetchall(self):
        return list(self._rows)

    def nextset(self):
        return False

    def close(self):
        pass


class FakeConnection:
    def __init__(self, cursor):
        self._cursor = cursor

    def cursor(self):
        return self._cursor

    def commit(self):
        pass

    def rollback(self):
        pass

    def close(self):
        pass


@pytest.fixture
def app():
    app = create_app()
    app.config.update(TESTING=True)
    return app


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def fake_db(monkeypatch):
    """Patch get_db everywhere it was imported and return a setter for canned results."""
    holder = {}

    def use(rows=None, columns=None):
        cursor = FakeCursor(rows, columns)
        conn = FakeConnection(cursor)
        import app.api.auth as auth_mod
        import app.api.courses as courses_mod
        import app.api.students as students_mod
        import app.api.registrations as reg_mod
        import app.api.student_registrations as sreg_mod
        for mod in (auth_mod, courses_mod, students_mod, reg_mod, sreg_mod):
            monkeypatch.setattr(mod, "get_db", lambda: conn)
        holder["cursor"] = cursor
        return cursor

    return use


def make_token(role="student", user_id=1, banner_id="S100001"):
    return jwt.encode({"user_id": user_id, "banner_id": banner_id, "role": role}, Config.SECRET_KEY, algorithm="HS256")


@pytest.fixture
def student_headers():
    return {"Authorization": f"Bearer {make_token('student')}"}


@pytest.fixture
def admin_headers():
    return {"Authorization": f"Bearer {make_token('admin')}"}
