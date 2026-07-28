from fastapi import APIRouter
from app.api.v1.endpoints import generate, upload, publish, download

api_router = APIRouter()
api_router.include_router(generate.router, tags=["Generate"])
api_router.include_router(upload.router, tags=["Upload"])
api_router.include_router(publish.router, tags=["Publish"])
api_router.include_router(download.router, tags=["Download"])