import re
from typing import Literal

from pydantic import BaseModel, Field, field_validator

Lang = Literal["ru", "kk", "en"]
Level = Literal["bachelor", "master", "phd", "mba"]
Status = Literal["new", "in_progress", "done"]


class I18n(BaseModel):
    ru: str
    kk: str
    en: str


class Program(BaseModel):
    slug: str
    code: str | None
    field: str
    name: I18n
    price: int | None = None
    grant: int | None = Field(None, description="Проходной балл на грант, 2025")
    paid: int | None = Field(None, description="Минимальный балл для платного обучения")


class LeadIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(min_length=10, max_length=24)
    level: Level = "bachelor"
    program: str | None = Field(None, max_length=160)
    score: int | None = Field(None, ge=0, le=140)
    message: str | None = Field(None, max_length=1000)
    lang: Lang = "ru"
    # Ловушка для ботов: поле скрыто от людей и должно быть пустым.
    website: str | None = Field(None, max_length=200)

    @field_validator("name", "program", "message")
    @classmethod
    def strip(cls, v: str | None) -> str | None:
        if v is None:
            return None
        v = v.strip()
        return v or None

    @field_validator("phone")
    @classmethod
    def phone_kz(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        # Казахстанский номер: 8XXXXXXXXXX или 7XXXXXXXXXX → +7XXXXXXXXXX
        if len(digits) == 11 and digits[0] in "78":
            return "+7" + digits[1:]
        if len(digits) == 10 and digits[0] == "7":
            return "+7" + digits
        raise ValueError("phone")


class Lead(BaseModel):
    id: int
    created_at: str
    name: str
    phone: str
    level: Level
    program: str | None
    score: int | None
    message: str | None
    lang: Lang
    status: Status


class StatusIn(BaseModel):
    status: Status


class HolidaySettings(BaseModel):
    new_year: bool = Field(strict=True)
