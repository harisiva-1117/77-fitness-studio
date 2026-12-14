from app.database import get_supabase_client
from app.services.db import list_rows


def list_published_testimonials():
    client = get_supabase_client()
    return list_rows(client, 'testimonials', filters={'is_published': True}, order='created_at', desc=True)
