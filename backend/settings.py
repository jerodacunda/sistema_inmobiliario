from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):

    ENV: str = "dev"

    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_HOURS: int = 12

    DATABASE_URL: str

    DEBUG: bool = False

    FRONTEND_URL: str = "http://localhost:5173"

    @property
    def is_prod(self):

        return self.ENV.lower() == "prod"

    @property
    def is_dev(self):

        return self.ENV.lower() == "dev"

    class Config:
        env_file = ".env"

settings = Settings()