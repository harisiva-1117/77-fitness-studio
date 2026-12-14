from fastapi import APIRouter, Depends, HTTPException, Request

from app.config import get_settings
from app.middleware.security import RateLimiter, client_ip
from app.schemas.membership import MembershipEnquiryCreate
from app.services.enquiry_service import create_membership_enquiry
from app.utils.responses import ok

router = APIRouter(tags=['enquiries'])
_limiter = RateLimiter(max_requests=get_settings().rate_limit_per_minute, window_seconds=60)


def _rate_limit(request: Request):
    _limiter.check(f"enquiry:{client_ip(request)}")


@router.post('/membership-enquiries', status_code=201)
def submit_membership_enquiry(payload: MembershipEnquiryCreate, request: Request, _: None = Depends(_rate_limit)):
    try:
        row = create_membership_enquiry(payload)
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=500, detail='Unable to save membership enquiry.')
    return ok(row, message='Membership enquiry submitted successfully.', status_code=201)
