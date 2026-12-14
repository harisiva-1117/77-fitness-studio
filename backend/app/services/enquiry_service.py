from app.database import get_supabase_client
from app.schemas.membership import MembershipEnquiryCreate
from app.services.db import get_row, insert_row, list_rows, update_row
from app.services.membership_service import resolve_membership_plan_id


def create_membership_enquiry(payload: MembershipEnquiryCreate):
    client = get_supabase_client()
    data = payload.model_dump()
    # Never trust frontend price; resolve plan server-side and store actual plan UUID.
    data['membership_plan_id'] = resolve_membership_plan_id(data['membership_plan_id'])
    data['status'] = 'new'
    return insert_row(client, 'membership_enquiries', data)


def list_membership_enquiries(status: str | None = None):
    client = get_supabase_client()
    filters = {'status': status} if status else None
    return list_rows(client, 'membership_enquiries', filters=filters, order='created_at', desc=True)


def get_membership_enquiry(enquiry_id: str):
    client = get_supabase_client()
    return get_row(client, 'membership_enquiries', enquiry_id)


def update_membership_enquiry_status(enquiry_id: str, status: str):
    client = get_supabase_client()
    return update_row(client, 'membership_enquiries', enquiry_id, {'status': status})
