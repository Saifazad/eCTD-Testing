from fastapi import APIRouter, HTTPException
from app.models.metadata import MetadataRequest
from app.core.rules import SECTIONS_CONFIG
from app.services.session_service import create_session, save_metadata
from app.core.config import DATA_DIR, DTD_DIR, STYLE_DIR
import os, shutil

router = APIRouter()

@router.post("/generate")
async def generate_template(meta: MetadataRequest):
    session_id = create_session()
    session_path = os.path.join(DATA_DIR, session_id)
    m1_gc = os.path.join(session_path, "m1", "gc")
    
    save_metadata(session_id, meta.dict())
    
    ui_sections = {}
    # Create folders and build UI sections
    for key, config in SECTIONS_CONFIG.items():
        folder_template = config.get('folder')
        if not isinstance(folder_template, str):
            raise HTTPException(500, f"Configuration error for section {key}: folder path must be a string")
        folder = folder_template.replace("{country}", meta.country).replace("{lang}", meta.lang)
        os.makedirs(os.path.join(m1_gc, folder), exist_ok=True)
        ui_sections[key] = {
            "name": config["name"],
            "exts": config["exts"],
            "mandatory": config["mandatory"],
            "folder": folder
        }
    
    # Copy DTDs
    dtd_dest = os.path.join(session_path, "util", "dtd")
    shutil.copytree(DTD_DIR, dtd_dest, dirs_exist_ok=True)
    
    # Copy Stylesheets
    style_dest = os.path.join(session_path, "util", "style")
    shutil.copytree(STYLE_DIR, style_dest, dirs_exist_ok=True)

    return {"session_id": session_id, "sections": ui_sections}