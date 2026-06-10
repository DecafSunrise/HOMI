from datetime import date, datetime

from sqlalchemy import Date, DateTime, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Appliance(Base):
    __tablename__ = "appliances"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slot_id: Mapped[int] = mapped_column(Integer, ForeignKey("appliance_slots.id", ondelete="CASCADE"), nullable=False)
    brand: Mapped[str | None] = mapped_column(String(255), nullable=True)
    model: Mapped[str | None] = mapped_column(String(255), nullable=True)
    serial_number: Mapped[str | None] = mapped_column(String(255), nullable=True)
    purchase_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    purchase_price: Mapped[float | None] = mapped_column(Float, nullable=True)
    expected_lifespan_years: Mapped[float | None] = mapped_column(Float, nullable=True)
    status: Mapped[str] = mapped_column(String(20), default="active")
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    installed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    removed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), onupdate=func.now())

    slot: Mapped["ApplianceSlot"] = relationship(back_populates="appliances")
    maintenance_tasks: Mapped[list["MaintenanceTask"]] = relationship(back_populates="appliance", cascade="all, delete-orphan")
    photos: Mapped[list["AppliancePhoto"]] = relationship(back_populates="appliance", cascade="all, delete-orphan")
    documents: Mapped[list["ApplianceDocument"]] = relationship(back_populates="appliance", cascade="all, delete-orphan")
    repairs: Mapped[list["Repair"]] = relationship(back_populates="appliance", cascade="all, delete-orphan")
