def test_membership_enquiry_accepts_plan_name_and_resolves_id(client, fake_supabase):
    payload = {
        'full_name': 'Lead User',
        'email': 'lead@example.com',
        'phone': '9999999999',
        'membership_plan_id': 'foundation',
        'message': 'I want to join this plan.'
    }
    res = client.post('/api/membership-enquiries', json=payload)
    assert res.status_code == 201
    body = res.json()
    assert body['success'] is True
    saved = fake_supabase.store['membership_enquiries'][0]
    assert saved['membership_plan_id'] == 'plan-foundation'  # resolved server-side
    assert saved['status'] == 'new'


def test_membership_enquiry_rejects_invalid_plan(client):
    payload = {
        'full_name': 'Lead User',
        'email': 'lead@example.com',
        'phone': None,
        'membership_plan_id': 'unknown-plan',
        'message': 'I want to join.'
    }
    res = client.post('/api/membership-enquiries', json=payload)
    assert res.status_code == 400
