from fastapi import APIRouter, Depends

from app.middleware.auth import require_admin
from app.schemas.admin_content import (
    ProgramCreate,
    ProgramUpdate,
    SettingUpsert,
    TestimonialCreate,
    TestimonialUpdate,
    TrainerCreate,
    TrainerUpdate,
)
from app.services.admin_content_service import (
    admin_create_program,
    admin_create_testimonial,
    admin_create_trainer,
    admin_delete_program,
    admin_delete_testimonial,
    admin_delete_trainer,
    admin_list_programs,
    admin_list_settings,
    admin_list_testimonials,
    admin_list_trainers,
    admin_update_program,
    admin_update_testimonial,
    admin_update_trainer,
    admin_upsert_setting,
)
from app.utils.responses import ok

router = APIRouter(prefix='/admin', tags=['admin-content'], dependencies=[Depends(require_admin)])


# ---------- Programs ----------

@router.get('/programs')
def list_programs():
    return ok(admin_list_programs())


@router.post('/programs', status_code=201)
def create_program(payload: ProgramCreate):
    return ok(admin_create_program(payload), message='Program created.')


@router.put('/programs/{program_id}')
def update_program(program_id: str, payload: ProgramUpdate):
    return ok(admin_update_program(program_id, payload), message='Program updated.')


@router.delete('/programs/{program_id}')
def delete_program(program_id: str):
    return ok(admin_delete_program(program_id), message='Program deleted.')


# ---------- Trainers ----------

@router.get('/trainers')
def list_trainers():
    return ok(admin_list_trainers())


@router.post('/trainers', status_code=201)
def create_trainer(payload: TrainerCreate):
    return ok(admin_create_trainer(payload), message='Trainer created.')


@router.put('/trainers/{trainer_id}')
def update_trainer(trainer_id: str, payload: TrainerUpdate):
    return ok(admin_update_trainer(trainer_id, payload), message='Trainer updated.')


@router.delete('/trainers/{trainer_id}')
def delete_trainer(trainer_id: str):
    return ok(admin_delete_trainer(trainer_id), message='Trainer deleted.')


# ---------- Testimonials ----------

@router.get('/testimonials')
def list_testimonials():
    return ok(admin_list_testimonials())


@router.post('/testimonials', status_code=201)
def create_testimonial(payload: TestimonialCreate):
    return ok(admin_create_testimonial(payload), message='Testimonial created.')


@router.put('/testimonials/{testimonial_id}')
def update_testimonial(testimonial_id: str, payload: TestimonialUpdate):
    return ok(admin_update_testimonial(testimonial_id, payload), message='Testimonial updated.')


@router.delete('/testimonials/{testimonial_id}')
def delete_testimonial(testimonial_id: str):
    return ok(admin_delete_testimonial(testimonial_id), message='Testimonial deleted.')


# ---------- Settings ----------

@router.get('/settings')
def list_settings():
    return ok(admin_list_settings())


@router.post('/settings')
def upsert_setting(payload: SettingUpsert):
    return ok(admin_upsert_setting(payload), message='Setting saved.')
