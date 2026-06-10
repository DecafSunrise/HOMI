from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.maintenance import MaintenanceTask
from app.models.appliance import Appliance
from app.schemas.maintenance import MaintenanceTaskCreate, MaintenanceTaskRead, MaintenanceTaskUpdate

router = APIRouter(prefix="/api", tags=["maintenance"])


def _check_overdue(task: MaintenanceTask) -> bool:
    if task.next_due_at is None:
        return False
    return task.next_due_at < date.today()


def _task_to_read(t: MaintenanceTask) -> MaintenanceTaskRead:
    return MaintenanceTaskRead(
        id=t.id, appliance_id=t.appliance_id, description=t.description,
        interval_days=t.interval_days, last_completed_at=t.last_completed_at,
        next_due_at=t.next_due_at, notes=t.notes,
        created_at=t.created_at, updated_at=t.updated_at,
        overdue=_check_overdue(t),
    )


@router.get("/appliances/{appliance_id}/maintenance", response_model=list[MaintenanceTaskRead])
async def list_maintenance(appliance_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(MaintenanceTask).where(MaintenanceTask.appliance_id == appliance_id)
        .order_by(MaintenanceTask.next_due_at.asc().nullslast())
    )
    return [_task_to_read(t) for t in result.scalars().all()]


@router.post("/appliances/{appliance_id}/maintenance", response_model=MaintenanceTaskRead, status_code=status.HTTP_201_CREATED)
async def create_maintenance(appliance_id: int, data: MaintenanceTaskCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Appliance).where(Appliance.id == appliance_id))
    if not result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Appliance not found")
    task = MaintenanceTask(appliance_id=appliance_id, **data.model_dump())
    db.add(task)
    await db.commit()
    await db.refresh(task)
    return _task_to_read(task)


@router.put("/maintenance/{task_id}", response_model=MaintenanceTaskRead)
async def update_maintenance(task_id: int, data: MaintenanceTaskUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MaintenanceTask).where(MaintenanceTask.id == task_id))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Maintenance task not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(task, key, val)
    await db.commit()
    await db.refresh(task)
    return _task_to_read(task)


@router.delete("/maintenance/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_maintenance(task_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MaintenanceTask).where(MaintenanceTask.id == task_id))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Maintenance task not found")
    await db.delete(task)
    await db.commit()


@router.post("/maintenance/{task_id}/complete", response_model=MaintenanceTaskRead)
async def complete_maintenance(task_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MaintenanceTask).where(MaintenanceTask.id == task_id))
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Maintenance task not found")
    task.last_completed_at = date.today()
    if task.interval_days:
        from datetime import timedelta
        task.next_due_at = date.today() + timedelta(days=task.interval_days)
    else:
        task.next_due_at = None
    await db.commit()
    await db.refresh(task)
    return _task_to_read(task)
