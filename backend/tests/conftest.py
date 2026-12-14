import os
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

# Ensure required settings exist for import-time config, but no real Supabase is used.
os.environ.setdefault('SUPABASE_URL', 'https://example.supabase.co')
os.environ.setdefault('SUPABASE_SERVICE_ROLE_KEY', 'service-role-test-key')
os.environ.setdefault('FRONTEND_ORIGIN', 'http://localhost:5173')

from app.main import app  # noqa: E402
import app.routes.contact as contact_route  # noqa: E402
import app.routes.enquiries as enquiry_route  # noqa: E402
import app.database as db  # noqa: E402
import app.middleware.auth as auth  # noqa: E402
import app.services.contact_service as contact_service  # noqa: E402
import app.services.enquiry_service as enquiry_service  # noqa: E402
import app.services.membership_service as membership_service  # noqa: E402
import app.services.admin_content_service as admin_content_service  # noqa: E402
import app.services.program_service as program_service  # noqa: E402
import app.services.trainer_service as trainer_service  # noqa: E402
import app.services.testimonial_service as testimonial_service  # noqa: E402


class FakeQuery:
    def __init__(self, store, table):
        self.store = store
        self.table = table
        self._op = 'select'
        self._payload = None
        self._filters = []
        self._limit = None
        self._order = None

    def select(self, *_args, **_kwargs):
        # Don't override insert/update/delete when chained as .insert(...).select('*')
        if self._op not in ('insert', 'update', 'delete'):
            self._op = 'select'
        return self

    def eq(self, key, value):
        self._filters.append((key, value))
        return self

    def ilike(self, key, value):
        self._filters.append((key.lower(), str(value).lower(), 'ilike'))
        return self

    def order(self, key, desc=False):
        self._order = (key, desc)
        return self

    def limit(self, n):
        self._limit = n
        return self

    def insert(self, payload):
        self._op = 'insert'
        self._payload = payload
        return self

    def update(self, payload):
        self._op = 'update'
        self._payload = payload
        return self

    def delete(self):
        self._op = 'delete'
        return self

    def _match(self, row):
        for f in self._filters:
            if len(f) == 3:
                key, value, mode = f
                if mode == 'ilike' and str(row.get(key, '')).lower() != value:
                    return False
            else:
                key, value = f
                if row.get(key) != value:
                    return False
        return True

    def execute(self):
        rows = self.store.setdefault(self.table, [])
        if self._op == 'select':
            data = [r.copy() for r in rows if self._match(r)]
            if self._order:
                key, desc = self._order
                data.sort(key=lambda r: r.get(key, 0), reverse=desc)
            if self._limit is not None:
                data = data[: self._limit]
            return SimpleNamespace(data=data, error=None)

        if self._op == 'insert':
            payload = self._payload.copy()
            payload.setdefault('id', f'{self.table}-{len(rows) + 1}')
            rows.append(payload)
            return SimpleNamespace(data=[payload.copy()], error=None)

        if self._op == 'update':
            updated = []
            for row in rows:
                if self._match(row):
                    row.update(self._payload)
                    updated.append(row.copy())
            return SimpleNamespace(data=updated, error=None)

        if self._op == 'delete':
            kept = []
            deleted = []
            for row in rows:
                (deleted if self._match(row) else kept).append(row)
            self.store[self.table] = kept
            return SimpleNamespace(data=deleted, error=None)

        return SimpleNamespace(data=[], error=None)


class FakeSupabase:
    def __init__(self):
        self.store = {
            'membership_plans': [
                {'id': 'plan-foundation', 'name': 'Foundation', 'description': 'desc', 'price_inr': 1499, 'billing_period': 'month', 'features': ['A'], 'is_active': True, 'is_featured': False, 'display_order': 1},
                {'id': 'plan-performance', 'name': 'Performance', 'description': 'desc', 'price_inr': 2499, 'billing_period': 'month', 'features': ['A', 'B'], 'is_active': True, 'is_featured': True, 'display_order': 2},
            ],
            'contact_messages': [],
            'membership_enquiries': [],
            'gym_programs': [
                {'id': 'prog-1', 'name': 'Strength & Power', 'description': 'desc', 'duration': '60 min', 'difficulty': 'All levels', 'is_active': True, 'display_order': 1}
            ],
            'trainers': [
                {'id': 'trainer-1', 'name': 'Coach Demo', 'specialization': 'Strength', 'experience': '5 years', 'bio': 'Bio', 'image_url': None, 'is_active': True, 'display_order': 1}
            ],
            'testimonials': [
                {'id': 't1', 'customer_name': 'Member', 'review': 'Great gym', 'rating': 5, 'image_url': None, 'is_published': True}
            ],
            'profiles': [],
        }
        self.auth = self

    def table(self, name):
        return FakeQuery(self.store, name)

    def get_user(self, token):
        if token == 'admin-token':
            return SimpleNamespace(user={'id': 'admin-1', 'email': 'admin@example.com', 'app_metadata': {'role': 'admin'}, 'user_metadata': {}})
        if token == 'user-token':
            return SimpleNamespace(user={'id': 'user-1', 'email': 'user@example.com', 'app_metadata': {}, 'user_metadata': {}})
        raise Exception('invalid token')


@pytest.fixture()
def fake_supabase():
    return FakeSupabase()


@pytest.fixture()
def client(fake_supabase, monkeypatch):
    monkeypatch.setattr(db, 'get_supabase_client', lambda: fake_supabase)
    monkeypatch.setattr(auth, 'get_supabase_client', lambda: fake_supabase)
    for mod in (contact_service, enquiry_service, membership_service, program_service, trainer_service, testimonial_service, admin_content_service):
        monkeypatch.setattr(mod, 'get_supabase_client', lambda: fake_supabase)
    contact_route._limiter._hits.clear()
    enquiry_route._limiter._hits.clear()
    return TestClient(app)
