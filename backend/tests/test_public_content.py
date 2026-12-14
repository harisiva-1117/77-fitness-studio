def test_list_programs(client):
    res = client.get('/api/programs')
    assert res.status_code == 200
    body = res.json()
    assert body['success'] is True
    assert body['data'][0]['name'] == 'Strength & Power'


def test_get_program_by_id(client):
    res = client.get('/api/programs/prog-1')
    assert res.status_code == 200
    assert res.json()['data']['id'] == 'prog-1'


def test_get_program_missing_returns_404(client):
    res = client.get('/api/programs/missing-id')
    assert res.status_code == 404


def test_list_trainers(client):
    res = client.get('/api/trainers')
    assert res.status_code == 200
    assert res.json()['data'][0]['name'] == 'Coach Demo'


def test_get_trainer_missing_returns_404(client):
    res = client.get('/api/trainers/missing-id')
    assert res.status_code == 404


def test_list_published_testimonials(client):
    res = client.get('/api/testimonials')
    assert res.status_code == 200
    assert len(res.json()['data']) == 1
    assert res.json()['data'][0]['is_published'] is True
