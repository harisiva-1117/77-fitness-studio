from pydantic import BaseModel, EmailStr, Field


class ContactCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    subject: str = Field(default='Website contact form', min_length=2, max_length=200)
    message: str = Field(min_length=5, max_length=2000)


class ContactStatusUpdate(BaseModel):
    status: str = Field(pattern='^(new|read|replied|closed)$')
