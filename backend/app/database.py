from typing import Any, Optional

_supabase_client: Optional[Any] = None


def get_supabase_client() -> Any:
    """Return a cached Supabase client using the service role key (server-side only)."""
    global _supabase_client
    if _supabase_client is not None:
        return _supabase_client

    from app.config import get_settings

    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError(
            'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.'
        )

    try:
        from supabase import create_client
    except Exception as exc:  # pragma: no cover - depends on installed package
        raise RuntimeError('supabase package is not installed. Run pip install -r backend/requirements.txt') from exc

    _supabase_client = create_client(settings.supabase_url, settings.supabase_service_role_key)
    return _supabase_client


def reset_supabase_client() -> None:
    """Used by tests to clear cached client."""
    global _supabase_client
    _supabase_client = None
