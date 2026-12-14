def test_contact_rate_limit(client):
    payload = {'full_name': 'Spam User', 'email': 'spam@example.com', 'message': 'Repeated submission.'}
    statuses = [client.post('/api/contact', json=payload).status_code for _ in range(21)]
    assert statuses[:20] == [201] * 20
    assert statuses[20] == 429
