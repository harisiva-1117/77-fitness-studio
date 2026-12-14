from app.database import get_supabase_client
from app.services.db import get_row, list_rows


def list_programs(active_only: bool = True):
    client = get_supabase_client()
    filters = {'is_active': True} if active_only else None
    return list_rows(client, 'gym_programs', filters=filters, order='display_order', desc=False)


def get_program(program_id: str):
    client = get_supabase_client()
    program = get_row(client, 'gym_programs', program_id)
    if not program.get('is_active'):
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail='Program not found.')
    return program
