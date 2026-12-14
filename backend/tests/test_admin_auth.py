def test_admin_requires_auth(client):
    res = client.get('/api/admin/dashboard')
    assert res.status_code == 401


def test_admin_forbids_non_admin(client):
    res = client.get('/api/admin/dashboard', headers={'Authorization': 'Bearer user-token'})
    assert res.status_code == 403


def test_admin_allows_admin_and_returns_dashboard(client):
    res = client.get('/api/admin/dashboard', headers={'Authorization': 'Bearer admin-token'})
    assert res.status_code == 200
    body = res.json()
    assert body['success'] is True
    assert 'total_enquiries' in body['data']
    assert 'new_contact_messages' in body['data']
