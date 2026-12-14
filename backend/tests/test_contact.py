def test_contact_submission_success(client, fake_supabase):
    payload = {
        'full_name': 'Test User',
        'email': 'test@example.com',
        'phone': '+919000000000',
        'subject': 'Website contact form',
        'message': 'I would like to visit the gym.'
    }
    res = client.post('/api/contact', json=payload)
    assert res.status_code == 201
    body = res.json()
    assert body['success'] is True
    assert body['data']['status'] == 'new'
    assert len(fake_supabase.store['contact_messages']) == 1


def test_contact_submission_validation_error(client):
    res = client.post('/api/contact', json={'full_name': 'A', 'email': 'bad', 'message': 'hi'})
    assert res.status_code == 422
