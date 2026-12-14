from app.database import get_supabase_client
from app.schemas.membership import MembershipPlanCreate, MembershipPlanUpdate
from app.services.db import delete_row, get_row, insert_row, list_rows, update_row


PUBLIC_PLAN_FIELDS = 'id,name,description,price_inr,billing_period,features,is_active,is_featured,display_order,created_at,updated_at'


def list_membership_plans(*, active_only: bool = True):
    client = get_supabase_client()
    filters = {'is_active': True} if active_only else None
    return list_rows(client, 'membership_plans', select=PUBLIC_PLAN_FIELDS, filters=filters, order='display_order', desc=False)


def get_membership_plan(plan_id: str):
    client = get_supabase_client()
    plan = get_row(client, 'membership_plans', plan_id, select=PUBLIC_PLAN_FIELDS)
    if not plan.get('is_active'):
        # hide inactive from public endpoint
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail='Membership plan not found.')
    return plan


def resolve_membership_plan_id(plan_id_or_name: str) -> str:
    """Resolve a plan UUID or legacy/frontend slug/name to an actual active plan UUID."""
    client = get_supabase_client()
    value = (plan_id_or_name or '').strip()
    if not value:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail='membership_plan_id is required.')

    # Try UUID/direct ID lookup first
    try:
        res = client.table('membership_plans').select('id,is_active,name').eq('id', value).limit(1).execute()
        rows = res.data or []
        if rows and rows[0].get('is_active'):
            return rows[0]['id']
    except Exception:
        pass

    # Fallback: match by name (case-insensitive) for frontend slugs like "foundation"
    try:
        res = client.table('membership_plans').select('id,is_active,name').ilike('name', value).limit(1).execute()
        rows = res.data or []
        if rows and rows[0].get('is_active'):
            return rows[0]['id']
    except Exception:
        pass

    from fastapi import HTTPException
    raise HTTPException(status_code=400, detail='Selected membership plan is invalid or unavailable.')


def admin_list_membership_plans():
    return list_membership_plans(active_only=False)


def admin_create_membership_plan(payload: MembershipPlanCreate):
    client = get_supabase_client()
    return insert_row(client, 'membership_plans', payload.model_dump())


def admin_update_membership_plan(plan_id: str, payload: MembershipPlanUpdate):
    client = get_supabase_client()
    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not data:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail='No fields provided for update.')
    return update_row(client, 'membership_plans', plan_id, data)


def admin_delete_membership_plan(plan_id: str):
    client = get_supabase_client()
    # Soft-delete by deactivating to preserve enquiry history.
    return update_row(client, 'membership_plans', plan_id, {'is_active': False})
