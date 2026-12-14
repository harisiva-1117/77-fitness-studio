from typing import Any

from fastapi import HTTPException

from app.database import get_supabase_client
from app.schemas.admin_content import (
    ProgramCreate,
    ProgramUpdate,
    SettingUpsert,
    TestimonialCreate,
    TestimonialUpdate,
    TrainerCreate,
    TrainerUpdate,
)
from app.services.db import delete_row, insert_row, list_rows, update_row


def _only_set(payload) -> dict[str, Any]:
    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not data:
        raise HTTPException(status_code=400, detail='No fields provided for update.')
    return data


# ---------- Programs ----------

def admin_list_programs():
    return list_rows(get_supabase_client(), 'gym_programs', order='display_order', desc=False)


def admin_create_program(payload: ProgramCreate):
    return insert_row(get_supabase_client(), 'gym_programs', payload.model_dump())


def admin_update_program(program_id: str, payload: ProgramUpdate):
    return update_row(get_supabase_client(), 'gym_programs', program_id, _only_set(payload))


def admin_delete_program(program_id: str):
    return delete_row(get_supabase_client(), 'gym_programs', program_id)


# ---------- Trainers ----------

def admin_list_trainers():
    return list_rows(get_supabase_client(), 'trainers', order='display_order', desc=False)


def admin_create_trainer(payload: TrainerCreate):
    return insert_row(get_supabase_client(), 'trainers', payload.model_dump())


def admin_update_trainer(trainer_id: str, payload: TrainerUpdate):
    return update_row(get_supabase_client(), 'trainers', trainer_id, _only_set(payload))


def admin_delete_trainer(trainer_id: str):
    return delete_row(get_supabase_client(), 'trainers', trainer_id)


# ---------- Testimonials ----------

def admin_list_testimonials():
    return list_rows(get_supabase_client(), 'testimonials', order='created_at', desc=True)


def admin_create_testimonial(payload: TestimonialCreate):
    return insert_row(get_supabase_client(), 'testimonials', payload.model_dump())


def admin_update_testimonial(testimonial_id: str, payload: TestimonialUpdate):
    return update_row(get_supabase_client(), 'testimonials', testimonial_id, _only_set(payload))


def admin_delete_testimonial(testimonial_id: str):
    return delete_row(get_supabase_client(), 'testimonials', testimonial_id)


# ---------- Settings ----------

def admin_list_settings():
    return list_rows(get_supabase_client(), 'gym_settings', order='setting_key', desc=False)


def admin_upsert_setting(payload: SettingUpsert):
    client = get_supabase_client()
    existing = client.table('gym_settings').select('id').eq('setting_key', payload.setting_key).limit(1).execute().data or []
    if existing:
        return update_row(client, 'gym_settings', existing[0]['id'], {'setting_value': payload.setting_value})
    return insert_row(client, 'gym_settings', payload.model_dump())
