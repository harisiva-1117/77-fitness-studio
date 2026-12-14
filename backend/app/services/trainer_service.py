from app.database import get_supabase_client
from app.services.db import get_row, list_rows


def list_trainers(active_only: bool = True):
    client = get_supabase_client()
    filters = {'is_active': True} if active_only else None
    return list_rows(client, 'trainers', filters=filters, order='display_order', desc=False)


def get_trainer(trainer_id: str):
    client = get_supabase_client()
    trainer = get_row(client, 'trainers', trainer_id)
    if not trainer.get('is_active'):
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail='Trainer not found.')
    return trainer
