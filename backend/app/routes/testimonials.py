from fastapi import APIRouter, HTTPException

from app.services.testimonial_service import list_published_testimonials
from app.utils.responses import ok

router = APIRouter(tags=['testimonials'])


@router.get('/testimonials')
def get_testimonials():
    try:
        return ok(list_published_testimonials())
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail='Unable to load testimonials.')
