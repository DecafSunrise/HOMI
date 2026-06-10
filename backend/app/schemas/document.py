from datetime import datetime

from pydantic import BaseModel


class ApplianceDocumentRead(BaseModel):
    id: int
    appliance_id: int
    file_path: str
    title: str | None = None
    doc_type: str | None = None
    uploaded_at: datetime

    model_config = {"from_attributes": True}
