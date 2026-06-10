import os
from datetime import date

from fastapi import HTTPException
from fpdf import FPDF

from app.config import settings


def generate_pdf(properties: list, extended: bool = False) -> bytes:
    try:
        pdf = FPDF(orientation="P", unit="mm", format="Letter")
    except ImportError:
        raise HTTPException(status_code=500, detail="PDF library not installed")

    pdf.set_auto_page_break(auto=True, margin=20)
    photos_dir = settings.photos_dir

    for prop in properties:
        pdf.add_page()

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

    return bytes(pdf.output())


def _compute_age_years(purchase_date: date | None) -> float | None:
    if purchase_date is None:
        return None
    delta = date.today() - purchase_date
    return round(delta.days / 365.25, 1)
