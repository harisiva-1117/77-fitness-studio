from fastapi import APIRouter, HTTPException

from app.services.program_service import get_program, list_programs
from app.utils.responses import ok

router = APIRouter(tags=['programs'])


@router.get('/programs')
def get_programs():
    try:
        return ok(list_programs(active_only=True))
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail='Unable to load programs.')


@router.get('/programs/{program_id}')
def get_program_detail(program_id: str):
    return ok(get_program(program_id))
