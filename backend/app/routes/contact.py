from fastapi import APIRouter, Depends, HTTPException, Request

from app.config import get_settings
from app.middleware.security import RateLimiter, client_ip
from app.schemas.contact import ContactCreate
from app.services.contact_service import create_contact_message
from app.utils.responses import ok

router = APIRouter(tags=['contact'])
_limiter = RateLimiter(max_requests=get_settings().rate_limit_per_minute, window_seconds=60)


def _rate_limit(request: Request):
    _limiter.check(f"contact:{client_ip(request)}")


@router.post('/contact', status_code=201)
def submit_contact(payload: ContactCreate, request: Request, _: None = Depends(_rate_limit)):
    try:
        row = create_contact_message(payload)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail='Unable to save contact message.')
    return ok(row, message='Contact message submitted successfully.', status_code=201)
