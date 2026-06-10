import os
import shutil
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.photo import AppliancePhoto
from app.models.appliance import Appliance
from app.schemas.photo import PhotoCreate, PhotoRead, PhotoUpdate

router = APIRouter(prefix="/api", tags=["photos"])

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}


@router.get("/appliances/{appliance_id}/photos", response_model=list[PhotoRead])
async def list_photos(appliance_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(AppliancePhoto).where(AppliancePhoto.appliance_id == appliance_id)
        .order_by(AppliancePhoto.is_primary.desc(), AppliancePhoto.uploaded_at.desc())
    )
    return result.scalars().all()


@router.post("/appliances/{appliance_id}/photos", response_model=PhotoRead, status_code=status.HTTP_201_CREATED)
async def upload_photo(
    appliance_id: int,
    file: UploadFile = File(...),
    caption: str = Form(""),
    is_primary: bool = Form(False),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Appliance).where(Appliance.id == appliance_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Appliance not found")

    ext = os.path.splitext(file.filename or ".jpg")[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}")

    os.makedirs(settings.photos_dir, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = os.path.join(settings.photos_dir, filename)

    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)

    if is_primary:
        await db.execute(
            select(AppliancePhoto).where(
                AppliancePhoto.appliance_id == appliance_id,
                AppliancePhoto.is_primary == True,
            )
        )
        # unset previous primary
        old = await db.execute(
            select(AppliancePhoto).where(
                AppliancePhoto.appliance_id == appliance_id,
                AppliancePhoto.is_primary == True,
            )
        )
        for o in old.scalars().all():
            o.is_primary = False

    photo = AppliancePhoto(
        appliance_id=appliance_id,
        file_path=filename,
        caption=caption or None,
        is_primary=is_primary,
    )
    db.add(photo)
    await db.commit()
    await db.refresh(photo)
    return PhotoRead(
        id=photo.id, appliance_id=photo.appliance_id,
        file_path=photo.file_path, caption=photo.caption,
        is_primary=photo.is_primary, uploaded_at=photo.uploaded_at,
    )


@router.put("/photos/{photo_id}", response_model=PhotoRead)
async def update_photo(photo_id: int, data: PhotoUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AppliancePhoto).where(AppliancePhoto.id == photo_id))
    photo = result.scalar_one_or_none()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")

    if data.is_primary:
        old = await db.execute(
            select(AppliancePhoto).where(
                AppliancePhoto.appliance_id == photo.appliance_id,
                AppliancePhoto.is_primary == True,
                AppliancePhoto.id != photo_id,
            )
        )
        for o in old.scalars().all():
            o.is_primary = False

    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(photo, key, val)
    await db.commit()
    await db.refresh(photo)
    return photo


@router.delete("/photos/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_photo(photo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AppliancePhoto).where(AppliancePhoto.id == photo_id))
    photo = result.scalar_one_or_none()
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    filepath = os.path.join(settings.photos_dir, photo.file_path)
    if os.path.exists(filepath):
        os.remove(filepath)
    await db.delete(photo)
    await db.commit()
