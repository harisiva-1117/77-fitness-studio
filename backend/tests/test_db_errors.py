"""Database failure handling: services must translate DB failures into clean 500s."""

import app.services.contact_service as contact_service
import app.services.membership_service as membership_service
import app.services.program_service as program_service


def _boom():
    raise RuntimeError('simulated database outage')


def test_contact_db_failure_returns_500(client, monkeypatch):
    monkeypatch.setattr(contact_service, 'get_supabase_client', _boom)
    res = client.post(
        '/api/contact',
        json={'full_name': 'Test User', 'email': 'test@example.com', 'message': 'Hello there.'},
    )
    assert res.status_code == 500
    # The raw driver error is not leaked to the client.
    assert 'simulated database outage' not in res.text


def test_memberships_db_failure_returns_500(client, monkeypatch):
    monkeypatch.setattr(membership_service, 'get_supabase_client', _boom)
    res = client.get('/api/memberships')
    assert res.status_code == 500


def test_programs_db_failure_returns_500(client, monkeypatch):
    monkeypatch.setattr(program_service, 'get_supabase_client', _boom)
    res = client.get('/api/programs')
    assert res.status_code == 500
