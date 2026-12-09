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
    phone: Optional[str] = Field(None, max_length=20)
    department: Optional[str] = Field(None, max_length=100)
    batch: Optional[str] = Field(None, max_length=50)
    gender: Optional[str] = Field(None, max_length=20)
    emergency_contact_name: Optional[str] = Field(None, max_length=100)
    emergency_contact_phone: Optional[str] = Field(None, max_length=20)
    profile_photo: Optional[str] = Field(None, description="Base64 or image URL")
    student_id_card_url: Optional[str] = Field(None, description="Base64 or image URL for University ID card")
    nid_card_url: Optional[str] = Field(None, description="Base64 or image URL for NID card")
    is_rider: Optional[bool] = Field(False, description="Flag indicating rider registration")
    driving_license_number: Optional[str] = Field(None, max_length=100, description="BRTA Driving License number")
    bike_brand: Optional[str] = Field(None, max_length=50)
    bike_model: Optional[str] = Field(None, max_length=50)
    bike_year: Optional[int] = Field(None, ge=1990, le=2035)
    bike_color: Optional[str] = Field(None, max_length=30)
    bike_plate: Optional[str] = Field(None, max_length=50)
    bike_reg_doc_no: Optional[str] = Field(None, max_length=50)
    bike_cc: Optional[int] = Field(None, ge=50, le=2500)
    bike_is_active: Optional[bool] = Field(True)
    license_front_url: Optional[str] = Field(None, description="Base64 or image URL for driver's license photo")
    bike_registration_photo_url: Optional[str] = Field(None, description="Base64 or image URL for bike registration photo")
    bike_with_plate_photo_url: Optional[str] = Field(None, description="Base64 or image URL for bike photo with license plate")


class UserLogin(BaseModel):
    username_or_email: Optional[str] = Field(None, min_length=1, json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})
    email: Optional[str] = Field(None, json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})
    password: str = Field(..., min_length=1)
    remember_me: Optional[bool] = Field(False)
    role_intent: Optional[str] = Field(None, description="Student login role intent: 'passenger' or 'rider'")

    @model_validator(mode="after")
    def validate_identifier(self):
        if not self.username_or_email and not self.email:
            raise ValueError("Either 'username_or_email' or 'email' must be provided.")
        return self


class VerifyEmailRequest(BaseModel):
    email: Optional[EmailStr] = Field(None, json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})
    code: Optional[str] = Field(None, min_length=4, max_length=16, json_schema_extra={"example": "123456"})
    token: Optional[str] = Field(None, min_length=16, max_length=255, description="Cryptographic token from email verification link")

    @model_validator(mode="after")
    def validate_code_or_token(self):
        if not self.token and not self.code:
            raise ValueError("Either 'token' or 'code' must be provided.")
        if not self.token and not self.email:
            raise ValueError("Email is required when verifying with a code.")
        return self


class ResendVerificationRequest(BaseModel):
    email: EmailStr = Field(..., json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})


class ForgotPasswordRequest(BaseModel):
    email: EmailStr = Field(..., json_schema_extra={"example": "tanvir.cse@diu.edu.bd"})


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=10, max_length=255, description="Reset token delivered to email")
    new_password: str = Field(..., min_length=8, max_length=128, description="New password (minimum 8 characters)")


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    department: Optional[str] = Field(None, max_length=100)
    batch: Optional[str] = Field(None, max_length=50)
    bio: Optional[str] = Field(None, max_length=255)
    emergency_contact_name: Optional[str] = Field(None, max_length=100)
    emergency_contact_phone: Optional[str] = Field(None, max_length=20)
    gender: Optional[str] = Field(None, max_length=20)
    profile_photo: Optional[str] = Field(None, description="Base64 or image URL")
    student_id_card_url: Optional[str] = Field(None, description="Base64 or image URL for University ID card")
    nid_card_url: Optional[str] = Field(None, description="Base64 or image URL for NID card")


class RiderApplyRequest(BaseModel):
    driving_license_number: str = Field(..., min_length=4, max_length=100)
    driving_license_expiry: str = Field(..., min_length=4, max_length=50)
    motorcycle_brand: str = Field(..., min_length=2, max_length=50)
    motorcycle_model: str = Field(..., min_length=2, max_length=50)
    license_plate: str = Field(..., min_length=3, max_length=50)
    motorcycle_color: str = Field(..., min_length=2, max_length=30)
    motorcycle_cc: Optional[int] = Field(None)


class PasswordChangeRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)


class UserResponse(BaseModel):
    id: int
    university_id: int
    university_name: Optional[str] = None
    university_slug: Optional[str] = None
    full_name: str
    username: Optional[str] = None
    email: str
    student_id: Optional[str] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    batch: Optional[str] = None
    bio: Optional[str] = None
    profile_photo: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    gender: Optional[str] = None
    role: str
    is_rider: bool
    is_passenger: bool
    rider_verification_status: str = "unverified"
    driving_license_number: Optional[str] = None
    driving_license_expiry: Optional[str] = None
    student_id_verified: bool = False
    license_front_url: Optional[str] = None
    license_back_url: Optional[str] = None
    student_id_card_url: Optional[str] = None
    nid_card_url: Optional[str] = None
    rider_rejection_reason: Optional[str] = None
    rider_applied_at: Optional[datetime] = None
    rider_verified_at: Optional[datetime] = None
    rider_verified_by_id: Optional[int] = None
    rider_verified_by_name: Optional[str] = None
    uni_admin_approved: bool = False
    super_admin_approved: bool = False
    uni_admin_verified_at: Optional[datetime] = None
    super_admin_verified_at: Optional[datetime] = None
    rating_avg: float = 5.0
    rating_count: int = 0
    is_email_verified: bool
    is_verified: bool = False
    is_active: bool
    must_change_password: bool = False
    message: Optional[str] = None
    profile_completion_percentage: int = 40
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
    active_mode: Optional[str] = Field("passenger", description="Active student mode: 'passenger' or 'rider'")


class RegisterResponse(BaseModel):
    message: str
    user: UserResponse
    dev_verification_code: Optional[str] = Field(
        None,
        description="Development-only verification code. Omitted in production environments."
    )


class UserBlockCreate(BaseModel):
    reason: Optional[str] = Field(None, max_length=255)


class UserBlockItem(BaseModel):
    id: int
    blocker_id: int
    blocked_id: int
    reason: Optional[str] = None
    created_at: datetime
    blocked_user_name: Optional[str] = None
    blocked_user_email: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

