from fastapi import APIRouter, Depends

from app.middleware.auth import require_admin
from app.schemas.contact import ContactStatusUpdate
from app.schemas.membership import EnquiryStatusUpdate, MembershipPlanCreate, MembershipPlanUpdate
from app.services.admin_content_service import (
    admin_list_programs,
    admin_list_testimonials,
    admin_list_trainers,
)
from app.services.contact_service import (
    get_contact_message,
    list_contact_messages,
    update_contact_message_status,
)
from app.services.enquiry_service import (
    list_membership_enquiries,
    update_membership_enquiry_status,
)
from app.services.membership_service import (
    admin_create_membership_plan,
    admin_delete_membership_plan,
    admin_list_membership_plans,
    admin_update_membership_plan,
)
from app.utils.responses import ok

router = APIRouter(prefix='/admin', tags=['admin'], dependencies=[Depends(require_admin)])


@router.get('/dashboard')
def dashboard():
    contacts = list_contact_messages()
    enquiries = list_membership_enquiries()
    plans = admin_list_membership_plans()
    programs = admin_list_programs()
    trainers = admin_list_trainers()
    testimonials = admin_list_testimonials()
    return ok({
        'total_contacts': len(contacts),
        'new_contact_messages': len([c for c in contacts if c.get('status') == 'new']),
        'total_enquiries': len(enquiries),
        'total_membership_enquiries': len(enquiries),
        'new_enquiries': len([e for e in enquiries if e.get('status') == 'new']),
        'total_plans': len(plans),
        'active_membership_plans': len([p for p in plans if p.get('is_active')]),
        'total_programs': len(programs),
        'total_trainers': len(trainers),
        'total_testimonials': len(testimonials),
        'published_testimonials': len([t for t in testimonials if t.get('is_published')]),
    })


# ---------- Contact messages ----------

@router.get('/contacts')
def admin_contacts(status: str | None = None):
    return ok(list_contact_messages(status=status))


@router.get('/contacts/{message_id}')
def admin_contact_detail(message_id: str):
    return ok(get_contact_message(message_id))


@router.patch('/contacts/{message_id}')
def admin_contact_update(message_id: str, payload: ContactStatusUpdate):
    return ok(update_contact_message_status(message_id, payload.status), message='Contact status updated.')


# ---------- Membership enquiries ----------

@router.get('/enquiries')
def admin_enquiries(status: str | None = None):
    return ok(list_membership_enquiries(status=status))


@router.patch('/enquiries/{enquiry_id}')
def admin_enquiry_update(enquiry_id: str, payload: EnquiryStatusUpdate):
    return ok(update_membership_enquiry_status(enquiry_id, payload.status), message='Enquiry status updated.')


# ---------- Membership plans ----------

@router.get('/memberships')
def admin_memberships():
    return ok(admin_list_membership_plans())


@router.post('/memberships', status_code=201)
def admin_create_membership(payload: MembershipPlanCreate):
    return ok(admin_create_membership_plan(payload), message='Membership plan created.')


@router.put('/memberships/{plan_id}')
def admin_update_membership(plan_id: str, payload: MembershipPlanUpdate):
    return ok(admin_update_membership_plan(plan_id, payload), message='Membership plan updated.')


@router.delete('/memberships/{plan_id}')
def admin_delete_membership(plan_id: str):
    return ok(admin_delete_membership_plan(plan_id), message='Membership plan deactivated.')
