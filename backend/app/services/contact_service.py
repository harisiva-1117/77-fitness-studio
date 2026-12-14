from app.database import get_supabase_client
from app.schemas.contact import ContactCreate
from app.services.db import get_row, insert_row, list_rows, update_row


def create_contact_message(payload: ContactCreate):
    client = get_supabase_client()
    data = payload.model_dump()
    data['status'] = 'new'
    return insert_row(client, 'contact_messages', data)


def list_contact_messages(status: str | None = None):
    client = get_supabase_client()
    filters = {'status': status} if status else None
    return list_rows(client, 'contact_messages', filters=filters, order='created_at', desc=True)


def get_contact_message(message_id: str):
    client = get_supabase_client()
    return get_row(client, 'contact_messages', message_id)


def update_contact_message_status(message_id: str, status: str):
    client = get_supabase_client()
    return update_row(client, 'contact_messages', message_id, {'status': status})
