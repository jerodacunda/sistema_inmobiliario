from pydantic import BaseModel
from schemas.usuario import UsuarioOut


class LoginRequest(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    usuario: UsuarioOut