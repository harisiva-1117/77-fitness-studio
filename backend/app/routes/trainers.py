from fastapi import APIRouter, HTTPException

from app.services.trainer_service import get_trainer, list_trainers
from app.utils.responses import ok

router = APIRouter(tags=['trainers'])


@router.get('/trainers')
def get_trainers():
    try:
        return ok(list_trainers(active_only=True))
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail='Unable to load trainers.')


@router.get('/trainers/{trainer_id}')
def get_trainer_detail(trainer_id: str):
    return ok(get_trainer(trainer_id))
