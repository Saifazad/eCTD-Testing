from pydantic import BaseModel
from typing import Optional

class MetadataRequest(BaseModel):
    country: str
    applicant: str
    product_name: str
    active_substance: str
    app_number: Optional[str] = "PENDING"
    sequence: str = "0000"
    submission_type: str = "new-gen"
    submission_unit: str = "initial"
    procedure: str = "gcc"
    related_sequence: Optional[str] = None
    lang: str = "ar"

class PublishRequest(BaseModel):
    app_number: str = "PENDING"
    sequence: str = "0000"
    procedure: str = "gcc"
    related_sequence: Optional[str] = None