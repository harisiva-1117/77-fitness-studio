def test_list_memberships(client):
    res = client.get('/api/memberships')
    assert res.status_code == 200
    body = res.json()
    assert body['success'] is True
    assert len(body['data']) == 2
    assert body['data'][0]['name'] == 'Foundation'
    assert body['data'][0]['price_inr'] == 1499


def test_get_membership_by_id(client):
    res = client.get('/api/memberships/plan-performance')
    assert res.status_code == 200
    assert res.json()['data']['name'] == 'Performance'
