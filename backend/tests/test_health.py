def test_health_endpoint(client):
    res = client.get('/api/health')
    assert res.status_code == 200
    body = res.json()
    assert body['success'] is True
    assert body['data']['status'] == 'healthy'
    assert body['data']['service'] == 'harisiva77-gym-api'
