import os
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.database import get_db, engine, Base
from app.models.property import Property
from app.models.slot import ApplianceSlot
from app.models.appliance import Appliance
from app.models.maintenance import MaintenanceTask
from app.models.photo import AppliancePhoto, PropertyPhoto
from app.models.repair import Repair
from app.models.document import ApplianceDocument

router = APIRouter(prefix="/api/settings", tags=["settings"])


@router.get("/export")
async def export_all(db: AsyncSession = Depends(get_db)):
    data = {}

    result = await db.execute(select(Property))
    data["properties"] = [
        {
            "id": p.id,
            "name": p.name,
            "address": p.address,
            "created_at": p.created_at.isoformat() if p.created_at else None,
            "updated_at": p.updated_at.isoformat() if p.updated_at else None,
        }
        for p in result.scalars().all()
    ]

    result = await db.execute(
        select(ApplianceSlot).options(selectinload(ApplianceSlot.appliances))
    )
    data["slots"] = []
    data["appliances"] = []
    for s in result.scalars().all():
        data["slots"].append(
            {
                "id": s.id,
                "property_id": s.property_id,
                "name": s.name,
                "category": s.category,
                "created_at": s.created_at.isoformat() if s.created_at else None,
            }
        )
        for a in s.appliances:
            data["appliances"].append(
                {
                    "id": a.id,
                    "slot_id": a.slot_id,
                    "brand": a.brand,
                    "model": a.model,
                    "serial_number": a.serial_number,
                    "purchase_date": a.purchase_date.isoformat() if a.purchase_date else None,
                    "purchase_price": a.purchase_price,
                    "expected_lifespan_years": a.expected_lifespan_years,
                    "status": a.status,
                    "notes": a.notes,
                    "installed_at": a.installed_at.isoformat() if a.installed_at else None,
                    "removed_at": a.removed_at.isoformat() if a.removed_at else None,
                    "created_at": a.created_at.isoformat() if a.created_at else None,
                    "updated_at": a.updated_at.isoformat() if a.updated_at else None,
                }
            )

    result = await db.execute(select(MaintenanceTask))
    data["maintenance_tasks"] = [
        {
            "id": t.id,
            "appliance_id": t.appliance_id,
            "description": t.description,
            "interval_days": t.interval_days,
            "last_completed_at": t.last_completed_at.isoformat() if t.last_completed_at else None,
            "next_due_at": t.next_due_at.isoformat() if t.next_due_at else None,
            "notes": t.notes,
            "created_at": t.created_at.isoformat() if t.created_at else None,
            "updated_at": t.updated_at.isoformat() if t.updated_at else None,
        }
        for t in result.scalars().all()
    ]

    result = await db.execute(select(AppliancePhoto))
    data["appliance_photos"] = [
        {
            "id": ph.id,
            "appliance_id": ph.appliance_id,
            "file_path": ph.file_path,
            "caption": ph.caption,
            "is_primary": ph.is_primary,
            "uploaded_at": ph.uploaded_at.isoformat() if ph.uploaded_at else None,
        }
        for ph in result.scalars().all()
    ]

    result = await db.execute(select(ApplianceDocument))
    data["appliance_documents"] = [
        {
            "id": d.id,
            "appliance_id": d.appliance_id,
            "file_path": d.file_path,
            "title": d.title,
            "doc_type": d.doc_type,
            "uploaded_at": d.uploaded_at.isoformat() if d.uploaded_at else None,
        }
        for d in result.scalars().all()
    ]

    result = await db.execute(select(PropertyPhoto))
    data["property_photos"] = [
        {
            "id": ph.id,
            "property_id": ph.property_id,
            "file_path": ph.file_path,
            "caption": ph.caption,
            "is_primary": ph.is_primary,
            "uploaded_at": ph.uploaded_at.isoformat() if ph.uploaded_at else None,
        }
        for ph in result.scalars().all()
    ]

    result = await db.execute(select(Repair))
    data["repairs"] = [
        {
            "id": r.id,
            "appliance_id": r.appliance_id,
            "repair_date": r.repair_date.isoformat() if r.repair_date else None,
            "description": r.description,
            "cost": r.cost,
            "vendor": r.vendor,
            "notes": r.notes,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "updated_at": r.updated_at.isoformat() if r.updated_at else None,
        }
        for r in result.scalars().all()
    ]

    return data


@router.post("/clear")
async def clear_database(db: AsyncSession = Depends(get_db)):
    for table in reversed(Base.metadata.sorted_tables):
        await db.execute(text(f"DELETE FROM {table.name}"))
    await db.commit()
    return {"status": "ok"}


@router.get("/export-pdf")
async def export_pdf(extended: bool = False, db: AsyncSession = Depends(get_db)):
    try:
        from fpdf import FPDF
    except ImportError:
        raise HTTPException(status_code=500, detail="PDF library not installed")

    result = await db.execute(
        select(Property)
        .options(
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.maintenance_tasks),
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.repairs),
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.photos),
            selectinload(Property.slots).selectinload(ApplianceSlot.appliances)
            .selectinload(Appliance.documents),
            selectinload(Property.photos),
        )
    )
    properties = result.scalars().all()

    pdf = FPDF(orientation="P", unit="mm", format="Letter")
    pdf.set_auto_page_break(auto=True, margin=20)
    photos_dir = settings.photos_dir

    for prop in properties:
        pdf.add_page()

        # Property photos
        if prop.photos:
            pdf.set_font("Helvetica", "B", 12)
            pdf.multi_cell(0, 8, "Property Photos")
            for ph in prop.photos:
                fpath = os.path.join(photos_dir, ph.file_path)
                if os.path.exists(fpath):
                    pdf.image(fpath, x=10, w=50)
                    pdf.ln(2)
            pdf.set_x(10)
            pdf.ln(2)

        # Property name
        pdf.set_font("Helvetica", "B", 20)
        pdf.set_x(10)
        pdf.multi_cell(0, 12, prop.name)
        if prop.address:
            pdf.set_font("Helvetica", "", 10)
            pdf.set_x(10)
            pdf.multi_cell(0, 6, prop.address)
        pdf.ln(4)

        for slot in sorted(prop.slots, key=lambda s: s.name or ""):
            active = [a for a in slot.appliances if a.status == "active"]
            current = active[0] if active else None

            pdf.set_font("Helvetica", "B", 13)
            line = slot.name or "Unnamed Slot"
            if slot.category:
                line += f"  ({slot.category.replace('_', ' ').title()})"
            pdf.set_x(10)
            pdf.multi_cell(0, 8, line)

            if current:
                # Appliance photo
                if current.photos:
                    primary = next((ph for ph in current.photos if ph.is_primary), None)
                    target_ph = primary or current.photos[0]
                    fpath = os.path.join(photos_dir, target_ph.file_path)
                    if os.path.exists(fpath):
                        pdf.image(fpath, x=10, w=40)
                        pdf.ln(1)
                    pdf.set_x(10)

                pdf.set_font("Helvetica", "", 10)
                brand = current.brand or "Unknown"
                model = current.model or ""
                pdf.set_x(10)
                pdf.multi_cell(0, 5, f"  {brand} {model}")

                age = _compute_age_years(current.purchase_date)
                parts = []
                if age is not None:
                    parts.append(f"Age: {age} yrs")
                if current.expected_lifespan_years:
                    parts.append(f"Lifespan: {current.expected_lifespan_years} yrs")
                if current.purchase_price:
                    parts.append(f"Price: ${current.purchase_price:.2f}")
                if parts:
                    pdf.set_font("Helvetica", "", 8)
                    pdf.set_x(10)
                    pdf.multi_cell(0, 4, "  " + " | ".join(parts))
                if current.serial_number:
                    pdf.set_font("Helvetica", "", 8)
                    pdf.set_x(10)
                    pdf.multi_cell(0, 4, f"  S/N: {current.serial_number}")

                if current.notes:
                    pdf.set_font("Helvetica", "I", 8)
                    pdf.set_x(10)
                    pdf.multi_cell(0, 4, f"  Notes: {current.notes}")

                if current.repairs:
                    pdf.set_font("Helvetica", "", 8)
                    total = sum(r.cost or 0 for r in current.repairs)
                    pdf.set_x(10)
                    pdf.multi_cell(0, 4, f"  Repairs: {len(current.repairs)} (${total:.2f})")

                if current.maintenance_tasks:
                    pdf.set_font("Helvetica", "", 8)
                    overdue = sum(1 for t in current.maintenance_tasks if t.next_due_at and t.next_due_at < date.today())
                    pdf.set_x(10)
                    pdf.multi_cell(0, 4, f"  Maintenance tasks: {len(current.maintenance_tasks)} ({overdue} overdue)")

                if current.documents:
                    pdf.set_font("Helvetica", "", 8)
                    pdf.set_x(10)
                    doc_count = len(current.documents)
                    warranty = sum(1 for d in current.documents if d.doc_type == "warranty")
                    pdf.multi_cell(0, 4, f"  Documents: {doc_count} ({warranty} warranty)")

            else:
                pdf.set_font("Helvetica", "I", 9)
                pdf.set_x(10)
                pdf.multi_cell(0, 5, "  (No appliance installed)")

            if extended and len(slot.appliances) > 1:
                pdf.ln(1)
                pdf.set_font("Helvetica", "", 8)
                pdf.set_text_color(100, 100, 100)
                pdf.set_x(10)
                pdf.multi_cell(0, 4, "  Lineage:")
                for a in sorted(slot.appliances, key=lambda x: x.installed_at or x.created_at):
                    if a.id == (current.id if current else None):
                        continue
                    status_str = a.status or "removed"
                    age_str = f"{_compute_age_years(a.purchase_date)} yrs" if _compute_age_years(a.purchase_date) else ""
                    pdf.set_x(10)
                    pdf.multi_cell(0, 3, f"    {a.brand or '?'} {a.model or ''} ({status_str}) {age_str}".strip())
                pdf.set_text_color(0, 0, 0)

            pdf.ln(3)

        pdf.ln(4)
        pdf.set_font("Helvetica", "I", 7)
        pdf.multi_cell(0, 4, f"Generated by HOMI on {date.today().isoformat()}")

    # Filename: first property name + date
    safe_name = properties[0].name.replace(" ", "_") if properties else "Properties"
    safe_name = "".join(c for c in safe_name if c.isalnum() or c in "_-")
    today = date.today().isoformat()
    filename = f"{safe_name}-{today}.pdf"

    return Response(
        content=bytes(pdf.output()),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


def _compute_age_years(purchase_date: date | None) -> float | None:
    if purchase_date is None:
        return None
    delta = date.today() - purchase_date
    return round(delta.days / 365.25, 1)
