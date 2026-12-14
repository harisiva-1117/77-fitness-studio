ADMIN = {'Authorization': 'Bearer admin-token'}
USER = {'Authorization': 'Bearer user-token'}


def _program_payload():
    return {
        'name': 'Conditioning',
        'description': 'Short, sharp conditioning sessions.',
        'duration': '45 min',
        'difficulty': 'Intermediate',
        'is_active': True,
        'display_order': 2,
    }


def test_admin_content_requires_admin(client):
    res = client.get('/api/admin/programs', headers=USER)
    assert res.status_code == 403
    res = client.get('/api/admin/trainers')
    assert res.status_code == 401


def test_admin_program_crud(client, fake_supabase):
    res = client.get('/api/admin/programs', headers=ADMIN)
    assert res.status_code == 200
    assert len(res.json()['data']) == 1

    res = client.post('/api/admin/programs', json=_program_payload(), headers=ADMIN)
    assert res.status_code == 201
    assert res.json()['data']['name'] == 'Conditioning'
    program_id = res.json()['data']['id']

    res = client.put(f'/api/admin/programs/{program_id}', json={'difficulty': 'Advanced'}, headers=ADMIN)
    assert res.status_code == 200
    assert res.json()['data']['difficulty'] == 'Advanced'

    res = client.delete(f'/api/admin/programs/{program_id}', headers=ADMIN)
    assert res.status_code == 200
    assert len(fake_supabase.store['gym_programs']) == 1


def test_admin_program_validation(client):
    res = client.post('/api/admin/programs', json={'name': 'x'}, headers=ADMIN)
    assert res.status_code == 422
    assert res.json()['success'] is False


def test_admin_update_requires_fields(client):
    res = client.put('/api/admin/programs/prog-1', json={}, headers=ADMIN)
    assert res.status_code == 400


def test_admin_trainer_crud(client, fake_supabase):
    res = client.post(
        '/api/admin/trainers',
        json={'name': 'Coach Two', 'specialization': 'Conditioning', 'display_order': 2},
        headers=ADMIN,
    )
    assert res.status_code == 201
    trainer_id = res.json()['data']['id']

    res = client.put(f'/api/admin/trainers/{trainer_id}', json={'experience': '8 years'}, headers=ADMIN)
    assert res.status_code == 200
    assert res.json()['data']['experience'] == '8 years'

    res = client.delete(f'/api/admin/trainers/{trainer_id}', headers=ADMIN)
    assert res.status_code == 200
    assert len(fake_supabase.store['trainers']) == 1


def test_admin_testimonial_crud(client, fake_supabase):
    res = client.post(
        '/api/admin/testimonials',
        json={'customer_name': 'Real Member', 'review': 'Great coaching.', 'rating': 5, 'is_published': False},
        headers=ADMIN,
    )
    assert res.status_code == 201
    testimonial_id = res.json()['data']['id']

    res = client.put(f'/api/admin/testimonials/{testimonial_id}', json={'is_published': True}, headers=ADMIN)
    assert res.status_code == 200
    assert res.json()['data']['is_published'] is True

    # Invalid rating is rejected.
    res = client.post(
        '/api/admin/testimonials',
        json={'customer_name': 'Bad', 'review': 'Bad rating.', 'rating': 9},
        headers=ADMIN,
    )
    assert res.status_code == 422

    res = client.delete(f'/api/admin/testimonials/{testimonial_id}', headers=ADMIN)
    assert res.status_code == 200


def test_admin_settings_upsert(client, fake_supabase):
    res = client.post(
        '/api/admin/settings',
        json={'setting_key': 'pricing_notice', 'setting_value': {'provisional': True}},
        headers=ADMIN,
    )
    assert res.status_code == 200
    assert len(fake_supabase.store['gym_settings']) == 1

    # Second call updates the existing row instead of inserting a duplicate.
    res = client.post(
        '/api/admin/settings',
        json={'setting_key': 'pricing_notice', 'setting_value': {'provisional': False}},
        headers=ADMIN,
    )
    assert res.status_code == 200
    assert len(fake_supabase.store['gym_settings']) == 1
    assert fake_supabase.store['gym_settings'][0]['setting_value'] == {'provisional': False}

    res = client.get('/api/admin/settings', headers=ADMIN)
    assert res.status_code == 200
    assert len(res.json()['data']) == 1


def test_admin_contact_and_enquiry_status_update(client, fake_supabase):
    contact = client.post(
        '/api/contact',
        json={'full_name': 'Test User', 'email': 'test@example.com', 'message': 'Hello there.'},
    ).json()['data']
    res = client.patch(f"/api/admin/contacts/{contact['id']}", json={'status': 'read'}, headers=ADMIN)
    assert res.status_code == 200
    assert res.json()['data']['status'] == 'read'

    enquiry = client.post(
        '/api/membership-enquiries',
        json={
            'full_name': 'Lead User',
            'email': 'lead@example.com',
            'membership_plan_id': 'foundation',
            'message': 'Please call me.',
        },
    ).json()['data']
    res = client.patch(f"/api/admin/enquiries/{enquiry['id']}", json={'status': 'contacted'}, headers=ADMIN)
    assert res.status_code == 200
    assert res.json()['data']['status'] == 'contacted'

    res = client.patch(f"/api/admin/contacts/{contact['id']}", json={'status': 'bogus'}, headers=ADMIN)
    assert res.status_code == 422
