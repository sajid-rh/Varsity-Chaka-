from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field, model_validator


class UserBase(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100, json_schema_extra={"example": "Tanvir Ahmed"})
    email: EmailStr = Field(..., json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})
    university_id: int = Field(..., json_schema_extra={"example": 1})
    username: Optional[str] = Field(None, max_length=50, json_schema_extra={"example": "tanvir_cse"})
    student_id: Optional[str] = Field(None, max_length=50, json_schema_extra={"example": "201-15-1234"})


class UserRegister(UserBase):
    password: str = Field(..., min_length=8, max_length=128, description="Password must be at least 8 characters")


class UserLogin(BaseModel):
    username_or_email: Optional[str] = Field(None, min_length=1, json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})
    email: Optional[str] = Field(None, json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})
    password: str = Field(..., min_length=1)
    remember_me: Optional[bool] = Field(False)

    @model_validator(mode="after")
    def validate_identifier(self):
        if not self.username_or_email and not self.email:
            raise ValueError("Either 'username_or_email' or 'email' must be provided.")
        return self


class VerifyEmailRequest(BaseModel):
    email: EmailStr = Field(..., json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})
    code: str = Field(..., min_length=6, max_length=10, json_schema_extra={"example": "123456"})


class ResendVerificationRequest(BaseModel):
    email: EmailStr = Field(..., json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})


class UserResponse(BaseModel):
    id: int
    university_id: int
    university_name: Optional[str] = None
    university_slug: Optional[str] = None
    full_name: str
    username: Optional[str] = None
    email: str
    student_id: Optional[str] = None
    role: str
    is_rider: bool
    is_passenger: bool
    is_email_verified: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class RegisterResponse(BaseModel):
    message: str
    user: UserResponse
    dev_verification_code: Optional[str] = Field(
        None,
        description="Development-only verification code. Omitted in production environments."
    )

