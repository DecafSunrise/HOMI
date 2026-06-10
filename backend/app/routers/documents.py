import os
import shutil
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.database import get_db
from app.models.appliance import Appliance
from app.models.document import ApplianceDocument
from app.schemas.document import ApplianceDocumentRead

router = APIRouter(prefix="/api", tags=["documents"])

ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png", ".gif", ".webp", ".doc", ".docx", ".txt", ".zip"}


@router.get("/appliances/{appliance_id}/documents", response_model=list[ApplianceDocumentRead])
async def list_documents(appliance_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ApplianceDocument).where(ApplianceDocument.appliance_id == appliance_id)
        .order_by(ApplianceDocument.uploaded_at.desc())
    )
    return result.scalars().all()


@router.post("/appliances/{appliance_id}/documents", response_model=ApplianceDocumentRead, status_code=status.HTTP_201_CREATED)
async def upload_document(
    appliance_id: int,
    file: UploadFile = File(...),
    title: str = Form(""),
    doc_type: str = Form(""),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Appliance).options(selectinload(Appliance.documents)).where(Appliance.id == appliance_id)
    )
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Appliance not found")

    ext = os.path.splitext(file.filename or ".pdf")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}")

    os.makedirs(settings.documents_dir, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = os.path.join(settings.documents_dir, filename)

    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)

    doc = ApplianceDocument(
        appliance_id=appliance_id,
        file_path=filename,
        title=title or None,
        doc_type=doc_type or None,
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return doc


@router.delete("/documents/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(document_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(ApplianceDocument).where(ApplianceDocument.id == document_id))
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    filepath = os.path.join(settings.documents_dir, doc.file_path)
    if os.path.exists(filepath):
        os.remove(filepath)
    await db.delete(doc)
    await db.commit()
