import os
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from app.services.session_service import get_session_path

router = APIRouter()

@router.get("/download/{session_id}")
async def download(session_id: str):
    session_path = get_session_path(session_id)
    zip_files = [f for f in os.listdir(session_path) if f.endswith('.zip')]
    if not zip_files:
        raise HTTPException(404, "No ZIP found")
    return FileResponse(os.path.join(session_path, zip_files[0]), filename=zip_files[0])