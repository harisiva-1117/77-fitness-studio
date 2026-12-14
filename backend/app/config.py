from functools import lru_cache
from typing import List

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', extra='ignore')

    app_name: str = 'HARISIVA77 GYM API'
    environment: str = Field(default='development', alias='ENVIRONMENT')
    frontend_origin: str = Field(default='http://localhost:5173', alias='FRONTEND_ORIGIN')
    supabase_url: str = Field(default='', alias='SUPABASE_URL')
    supabase_service_role_key: str = Field(default='', alias='SUPABASE_SERVICE_ROLE_KEY')
    supabase_anon_key: str = Field(default='', alias='SUPABASE_ANON_KEY')
    supabase_jwt_secret: str = Field(default='', alias='SUPABASE_JWT_SECRET')
    rate_limit_per_minute: int = Field(default=20, alias='RATE_LIMIT_PER_MINUTE')

    @field_validator('frontend_origin')
    @classmethod
    def strip_origin(cls, value: str) -> str:
        return value.rstrip('/')

    @property
    def cors_origins(self) -> List[str]:
        # Support comma-separated origins in FRONTEND_ORIGIN.
        origins = [o.strip().rstrip('/') for o in self.frontend_origin.split(',') if o.strip()]
        return origins or ['http://localhost:5173']


@lru_cache
def get_settings() -> Settings:
    return Settings()
