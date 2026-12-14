from fastapi import APIRouter, HTTPException

from app.services.membership_service import get_membership_plan, list_membership_plans
from app.utils.responses import ok

router = APIRouter(tags=['memberships'])


@router.get('/memberships')
def get_memberships():
    try:
        return ok(list_membership_plans(active_only=True))
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail='Unable to load membership plans.')


@router.get('/memberships/{plan_id}')
def get_membership(plan_id: str):
    return ok(get_membership_plan(plan_id))
