import os
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from app.services.file_service import validate_and_rename
from app.services.session_service import get_session_path, load_file_info, save_file_info, load_metadata
from app.utils.checksum import calculate_md5
from app.core.rules import SECTIONS_CONFIG
import uuid

router = APIRouter()

@router.post("/upload/{session_id}")
async def upload_file(
    session_id: str,
    file: UploadFile = File(...),
    section: str = Form(...),
    country: str = Form(...)
):
    session_path = get_session_path(session_id)
    if not os.path.exists(session_path):
        raise HTTPException(400, "Session not found")
        
    metadata = load_metadata(session_id)
    
    config = SECTIONS_CONFIG.get(section)
    if not config:
        raise HTTPException(400, "Invalid section")
    
    try:
        validated_name, warnings = await validate_and_rename(file, section, country)
    except Exception as e:
        raise HTTPException(400, str(e))
    
    m1_gc = os.path.join(session_path, "m1", "gc")
    folder_template = config['folder']
    if not isinstance(folder_template, str):
        raise HTTPException(500, "Configuration error: folder path must be a string")
        
    lang = metadata.get('lang', 'ar')
    folder = folder_template.replace("{country}", country).replace("{lang}", lang)
    dest_dir = os.path.join(m1_gc, folder)
    os.makedirs(dest_dir, exist_ok=True)
    
    dest_path = os.path.join(dest_dir, validated_name)
    with open(dest_path, "wb") as f:
        f.write(await file.read())
    
    checksum = calculate_md5(dest_path)
    relative_path = os.path.join(folder, validated_name).replace("\\", "/")
    
    file_info = {
        "section": section,
        "xml_element": config['xml_element'],
        "country_specific": config['country_specific'],
        "stored_filename": validated_name,
        "relative_path": relative_path,
        "checksum": checksum,
        "leaf_id": f"id_{uuid.uuid4().hex[:8]}",
        "title": config['name'],
        "operation": "new",
        "country": country,
        "lang": lang
    }
    
    existing = load_file_info(session_id)
    existing = [f for f in existing if f['section'] != section]  # Replace if re-uploaded
    existing.append(file_info)
    save_file_info(session_id, existing)
    
    return {
        "stored_filename": validated_name,
        "checksum": checksum,
        "leaf_id": file_info['leaf_id'],
        "relative_path": relative_path,
        "warnings": warnings
    }