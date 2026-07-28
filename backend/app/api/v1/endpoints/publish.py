import os, zipfile, hashlib
from fastapi import APIRouter, HTTPException
from app.services.session_service import get_session_path, load_metadata, load_file_info, save_metadata
from app.services.xml_service import generate_gcc_xml, generate_ich_xml, validate_gcc_xml
from app.core.rules import SECTIONS_CONFIG
from app.core.config import DTD_DIR
from app.models.metadata import PublishRequest

router = APIRouter()

@router.post("/publish/{session_id}")
async def publish(session_id: str, pub_data: PublishRequest):
    session_path = get_session_path(session_id)
    metadata = load_metadata(session_id)
    
    # Merge sequence-specific metadata from the publish request
    metadata.update(pub_data.dict())
    save_metadata(session_id, metadata)
    
    files = load_file_info(session_id)
    
    # Mandatory check
    mandatory = [k for k, v in SECTIONS_CONFIG.items() if v['mandatory']]
    uploaded = set([f['section'] for f in files])
    for m in mandatory:
        if m not in uploaded:
            raise HTTPException(400, f"Mandatory section {m} ({SECTIONS_CONFIG[m]['name']}) missing!")
    
    m1_gc = os.path.join(session_path, "m1", "gc")
    
    # Generate GCC XML
    gcc_xml = generate_gcc_xml(metadata, files)
    gcc_path = os.path.join(m1_gc, "gc-regional.xml")
    with open(gcc_path, "w", encoding='utf-8') as f:
        f.write(gcc_xml)
    
    # Validate
    dtd_path = os.path.join(session_path, "util", "dtd", "gc-regional.dtd")
    if not os.path.exists(dtd_path):
        dtd_path = os.path.join(DTD_DIR, "gc-regional.dtd")
    
    valid = validate_gcc_xml(gcc_xml, dtd_path)
    
    # Generate ICH XML
    ich_xml = generate_ich_xml(hashlib.md5(gcc_xml.encode()).hexdigest())
    with open(os.path.join(session_path, "index.xml"), "w", encoding='utf-8') as f:
        f.write(ich_xml)
    with open(os.path.join(session_path, "index-md5.txt"), "w") as f:
        f.write(hashlib.md5(ich_xml.encode()).hexdigest())
    
    # ZIP
    zip_name = f"ectd_{metadata['sequence']}.zip"
    zip_path = os.path.join(session_path, zip_name)
    with zipfile.ZipFile(zip_path, 'w') as z:
        for root, _, files_ in os.walk(session_path):
            for f in files_:
                if f == zip_name: continue
                z.write(os.path.join(root, f), os.path.relpath(os.path.join(root, f), session_path))
    
    return {"validation": valid, "zip_name": zip_name}