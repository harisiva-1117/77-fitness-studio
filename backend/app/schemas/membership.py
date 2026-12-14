from typing import Any, Literal

from pydantic import BaseModel, EmailStr, Field


class MembershipPlanCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str = Field(min_length=5, max_length=1000)
    price_inr: float = Field(ge=0)
    billing_period: Literal['month', 'year'] = 'month'
    features: list[str] = Field(default_factory=list)
    is_active: bool = True
    is_featured: bool = False
    display_order: int = 0


class MembershipPlanUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    description: str | None = Field(default=None, min_length=5, max_length=1000)
    price_inr: float | None = Field(default=None, ge=0)
    billing_period: Literal['month', 'year'] | None = None
    features: list[str] | None = None
    is_active: bool | None = None
    is_featured: bool | None = None
    display_order: int | None = None


class MembershipEnquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    # Accept UUID or local plan slug/name; server resolves to actual plan ID.
    membership_plan_id: str = Field(min_length=1, max_length=100)
    message: str = Field(min_length=5, max_length=2000)


class EnquiryStatusUpdate(BaseModel):
    status: str = Field(pattern='^(new|contacted|converted|closed)$')
