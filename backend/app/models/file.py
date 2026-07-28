from pydantic import BaseModel
from typing import Optional

class FileInfo(BaseModel):
    filename: str
    section_id: str
    filepath: str
    checksum: str
    size_bytes: int

class FileUploadResponse(BaseModel):
    session_id: str
    status: str
    message: str
    file_info: Optional[FileInfo] = None
