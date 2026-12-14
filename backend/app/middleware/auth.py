from typing import Any

from fastapi import Depends, Header, HTTPException, status

from app.config import get_settings
from app.database import get_supabase_client


def _extract_bearer_token(authorization: str | None) -> str:
    if not authorization or not authorization.lower().startswith('bearer '):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Missing or invalid Authorization header.')
    token = authorization.split(' ', 1)[1].strip()
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Missing bearer token.')
    return token


def get_current_user(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    """Validate Supabase JWT by asking Supabase Auth for the user."""
    token = _extract_bearer_token(authorization)
    settings = get_settings()
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail='Authentication is not configured.')

    client = get_supabase_client()
    try:
        # supabase-py v2: auth.get_user(jwt)
        response = client.auth.get_user(token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid or expired token.')

    user = getattr(response, 'user', None)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid or expired token.')

    # Normalize to dict
    if hasattr(user, 'model_dump'):
        return user.model_dump()
    if isinstance(user, dict):
        return user
    return {
        'id': getattr(user, 'id', None),
        'email': getattr(user, 'email', None),
        'user_metadata': getattr(user, 'user_metadata', {}),
        'app_metadata': getattr(user, 'app_metadata', {}),
    }


def require_admin(user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    """Allow admin only. Role is checked from profiles table, with metadata fallback."""
    user_id = user.get('id')
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid user.')

    # Metadata fallback (useful before profile row exists)
    app_meta = user.get('app_metadata') or {}
    user_meta = user.get('user_metadata') or {}
    meta_role = app_meta.get('role') or user_meta.get('role')
    if meta_role == 'admin':
        return user

    client = get_supabase_client()
    try:
        res = client.table('profiles').select('id,role').eq('id', user_id).limit(1).execute()
        rows = res.data or []
    except Exception:
        rows = []

    if rows and rows[0].get('role') == 'admin':
        return user

    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Admin access required.')
