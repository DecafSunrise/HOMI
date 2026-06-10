from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.property import Property
from app.schemas.property import PropertyCreate, PropertyRead, PropertyUpdate

router = APIRouter(prefix="/api/properties", tags=["properties"])


def _to_read(p: Property) -> PropertyRead:
    d = {
        "id": p.id,
        "name": p.name,
        "address": p.address,
        "created_at": p.created_at,
        "updated_at": p.updated_at,
    }
    if p.photos:
        primary = next((ph for ph in p.photos if ph.is_primary), None)
        d["photo_url"] = (primary or sorted(p.photos, key=lambda x: x.uploaded_at, reverse=True)[0]).file_path
    else:
        d["photo_url"] = None
    return PropertyRead(**d)


@router.get("", response_model=list[PropertyRead])
async def list_properties(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Property).options(selectinload(Property.photos)).order_by(Property.name)
    )
    return [_to_read(p) for p in result.scalars().all()]


@router.post("", response_model=PropertyRead, status_code=status.HTTP_201_CREATED)
async def create_property(data: PropertyCreate, db: AsyncSession = Depends(get_db)):
    prop = Property(**data.model_dump())
    db.add(prop)
    await db.commit()
    await db.refresh(prop)
    return PropertyRead(id=prop.id, name=prop.name, address=prop.address,
                        photo_url=None, created_at=prop.created_at, updated_at=prop.updated_at)


@router.get("/{property_id}", response_model=PropertyRead)
async def get_property(property_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Property).options(selectinload(Property.photos)).where(Property.id == property_id)
    )
    prop = result.scalar_one_or_none()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    return _to_read(prop)


@router.put("/{property_id}", response_model=PropertyRead)
async def update_property(property_id: int, data: PropertyUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Property).options(selectinload(Property.photos)).where(Property.id == property_id)
    )
    prop = result.scalar_one_or_none()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(prop, key, val)
    await db.commit()
    await db.refresh(prop)
    return _to_read(prop)


@router.delete("/{property_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_property(property_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Property).where(Property.id == property_id))
    prop = result.scalar_one_or_none()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    await db.delete(prop)
    await db.commit()
