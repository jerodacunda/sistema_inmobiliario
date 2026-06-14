import time
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models.usuario import  Usuario
from models.enums import RolUsuario
from models.base import Base
from models.database import SessionLocal, engine
from auth import hash_password
from routers import auth_router, propietarios, propiedades, inquilinos, contratos, indices
from settings import settings
from logger import logger
from branding import APP_NAME, DEFAULT_ADMIN_NAME, DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD


@asynccontextmanager
async def lifespan(app: FastAPI):

    Base.metadata.create_all(
        bind=engine
    )
    crear_admin_inicial()
    yield


app = FastAPI(
    title=APP_NAME,
    version="1.0.0",
    debug=settings.DEBUG,
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(propietarios.router)
app.include_router(propiedades.router)
app.include_router(inquilinos.router)
app.include_router(contratos.router)
app.include_router(indices.router)


def crear_admin_inicial():
    """Crea el usuario admin por defecto si no existe ningún usuario."""
    db = SessionLocal()
    try:
        if db.query(Usuario).count() == 0:
            admin = Usuario(
                nombre=DEFAULT_ADMIN_NAME,
                email=DEFAULT_ADMIN_EMAIL,
                hashed_password=hash_password(DEFAULT_ADMIN_PASSWORD),
                rol=RolUsuario.ADMIN,
                debe_cambiar_password=True,
                activo=True,
            )
            db.add(admin)
            db.commit()
            logger.warning(
                "Usuario admin inicial creado: " + DEFAULT_ADMIN_EMAIL
            )

            logger.warning(
                "Cambiar contraseña por defecto"
            )
    finally:
        db.close()



@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.middleware("http")
async def log_requests(request, call_next):

    start = time.time()

    try:
        response = await call_next(
            request
        )
        return response

    finally:
        duration = round(
            time.time() - start,
            3
        )
        logger.info(
            f"{request.method} "
            f"{request.url.path} "
            f"{duration}s"
        )