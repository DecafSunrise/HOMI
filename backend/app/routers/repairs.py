from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.repair import Repair
from app.models.appliance import Appliance
from app.schemas.repair import RepairCreate, RepairRead, RepairUpdate

router = APIRouter(prefix="/api", tags=["repairs"])


@router.get("/appliances/{appliance_id}/repairs", response_model=list[RepairRead])
async def list_repairs(appliance_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Repair).where(Repair.appliance_id == appliance_id)
        .order_by(Repair.repair_date.desc())
    )
    return result.scalars().all()


@router.post("/appliances/{appliance_id}/repairs", response_model=RepairRead, status_code=status.HTTP_201_CREATED)
async def create_repair(appliance_id: int, data: RepairCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Appliance).where(Appliance.id == appliance_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Appliance not found")
    repair = Repair(appliance_id=appliance_id, **data.model_dump())
    db.add(repair)
    await db.commit()
    await db.refresh(repair)
    return repair


@router.put("/repairs/{repair_id}", response_model=RepairRead)
async def update_repair(repair_id: int, data: RepairUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Repair).where(Repair.id == repair_id))
    repair = result.scalar_one_or_none()
    if not repair:
        raise HTTPException(status_code=404, detail="Repair not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(repair, key, val)
    await db.commit()
    await db.refresh(repair)
    return repair


@router.delete("/repairs/{repair_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_repair(repair_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Repair).where(Repair.id == repair_id))
    repair = result.scalar_one_or_none()
    if not repair:
        raise HTTPException(status_code=404, detail="Repair not found")
    await db.delete(repair)
    await db.commit()
