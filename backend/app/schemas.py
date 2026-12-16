from datetime import datetime
from typing import Literal, Any
from pydantic import BaseModel, Field, field_validator, model_validator, EmailStr


class ScheduledTaskCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    instruction: str = Field(min_length=3, max_length=10000)
    model: str = Field(min_length=1, max_length=200)

    schedule_type: Literal[
        "once",
        "daily",
        "weekly",
        "interval"
    ]

    run_at: datetime | None = None
    time_of_day: str | None = None
    weekdays: list[int] = Field(default_factory=list)
    interval_minutes: int | None = Field(
        default=None,
        ge=5,
        le=525600
    )

    allow_file_changes: bool = False
    allow_checks: bool = False

    @field_validator("weekdays")
    @classmethod
    def validate_weekdays(cls, value):
        if any(day < 0 or day > 6 for day in value):
            raise ValueError(
                "Weekdays must be between 0 and 6, Monday to Sunday."
            )

        return sorted(set(value))

    @field_validator("time_of_day")
    @classmethod
    def validate_time(cls, value):
        if value is not None:
            try:
                datetime.strptime(value, "%H:%M")
            except ValueError:
                raise ValueError("Time must use HH:MM format.")

        return value

    @model_validator(mode="after")
    def validate_schedule(self):
        if self.schedule_type == "once":
            if self.run_at is None:
                raise ValueError("A date and time are required.")

            if self.run_at.tzinfo is None:
                raise ValueError(
                    "run_at must include a timezone offset."
                )

        elif self.schedule_type == "daily":
            if self.time_of_day is None:
                raise ValueError("A daily execution time is required.")

        elif self.schedule_type == "weekly":
            if self.time_of_day is None:
                raise ValueError("A weekly execution time is required.")

            if not self.weekdays:
                raise ValueError("Select at least one weekday.")

        elif self.schedule_type == "interval":
            if self.interval_minutes is None:
                raise ValueError("Interval minutes are required.")

        return self


class ScheduledTaskUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    instruction: str | None = Field(default=None, min_length=3, max_length=10000)
    model: str | None = None

    schedule_type: Literal[
        "once",
        "daily",
        "weekly",
        "interval"
    ] | None = None

    run_at: datetime | None = None
    time_of_day: str | None = None
    weekdays: list[int] | None = None
    interval_minutes: int | None = Field(
        default=None,
        ge=5,
        le=525600
    )

    allow_file_changes: bool | None = None
    allow_checks: bool | None = None


class ScheduledTaskStatus(BaseModel):
    status: Literal["active", "paused"]


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: str
    attachments: list[dict[str, Any]] = Field(default_factory=list)


class AgentRequest(BaseModel):
    messages: list[Message]
    model: str
    allow_file_changes: bool = False
    allow_checks: bool = False
    # ==========================================
# AUTHENTICATION SCHEMAS
# ==========================================

class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserResponse(BaseModel):
    id: str
    email: EmailStr
    created_at: datetime


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ==========================================
# CHAT HISTORY SCHEMAS
# ==========================================

class ConversationCreate(BaseModel):
    id: str
    title: str = Field(default="New Chat", max_length=200)
    chat_data: dict[str, Any]


class ConversationUpdate(BaseModel):
    title: str = Field(default="New Chat", max_length=200)
    chat_data: dict[str, Any]


class ConversationResponse(BaseModel):
    id: str
    title: str
    chat_data: dict[str, Any]
    created_at: datetime
    updated_at: datetime