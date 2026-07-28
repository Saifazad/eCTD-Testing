import os
import uuid
import shutil
import json
from app.core.config import DATA_DIR
from app.core.rules import SECTIONS_CONFIG

def create_session() -> str:
    sid = str(uuid.uuid4())
    os.makedirs(os.path.join(DATA_DIR, sid), exist_ok=True)
    return sid

def get_session_path(sid: str) -> str:
    return os.path.join(DATA_DIR, sid)

def save_metadata(sid: str, metadata: dict):
    with open(os.path.join(get_session_path(sid), "metadata.json"), "w") as f:
        json.dump(metadata, f)

def load_metadata(sid: str) -> dict:
    with open(os.path.join(get_session_path(sid), "metadata.json"), "r") as f:
        return json.load(f)

def save_file_info(sid: str, file_info: list):
    with open(os.path.join(get_session_path(sid), "files.json"), "w") as f:
        json.dump(file_info, f, indent=2)

def load_file_info(sid: str) -> list:
    path = os.path.join(get_session_path(sid), "files.json")
    if not os.path.exists(path): return []
    with open(path, "r") as f:
        return json.load(f)