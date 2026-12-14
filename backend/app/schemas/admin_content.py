from pydantic import BaseModel, Field
from typing import Literal

class ProgramCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str = Field(min_length=5, max_length=2000)
    duration: str | None = Field(default=None, max_length=100)
    difficulty: str | None = Field(default=None, max_length=100)
    image_url: str | None = Field(default=None, max_length=500)
    is_active: bool = True
    display_order: int = 0

class ProgramUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    duration: str | None = None
    difficulty: str | None = None
    image_url: str | None = None
    is_active: bool | None = None
    display_order: int | None = None

class TrainerCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    specialization: str = Field(min_length=2, max_length=200)
    experience: str | None = None
    bio: str | None = None
    image_url: str | None = None
    is_active: bool = True
    display_order: int = 0

class TrainerUpdate(BaseModel):
    name: str | None = None
    specialization: str | None = None
    experience: str | None = None
    bio: str | None = None
    image_url: str | None = None
    is_active: bool | None = None
    display_order: int | None = None

class TestimonialCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=120)
    review: str = Field(min_length=5, max_length=2000)
    rating: int = Field(ge=1, le=5)
    image_url: str | None = None
    is_published: bool = False

class TestimonialUpdate(BaseModel):
    customer_name: str | None = None
    review: str | None = None
    rating: int | None = Field(default=None, ge=1, le=5)
    image_url: str | None = None
    is_published: bool | None = None

class SettingUpsert(BaseModel):
    setting_key: str = Field(min_length=2, max_length=120)
    setting_value: dict
