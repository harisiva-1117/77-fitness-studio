from pydantic import BaseModel, EmailStr, Field

class EnquiryCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    membership_plan_id: str = Field(min_length=1, max_length=100)
    message: str = Field(min_length=5, max_length=2000)
