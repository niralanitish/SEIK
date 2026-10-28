from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Index, Text
from sqlalchemy.orm import relationship
from backend.app.core.database import Base


class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, index=True)
    registration_number = Column(String(50), unique=True, index=True, nullable=False)
    owner_name = Column(String(100), nullable=True)
    model = Column(String(100), nullable=False)
    fuel_type = Column(String(50), nullable=False)
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)

    inspections = relationship("Inspection", back_populates="vehicle")


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String(50), unique=True, index=True, nullable=False)
    device_name = Column(String(100), nullable=False, default="SEIK Exhaust Sensor Suite")
    firmware_version = Column(String(50), nullable=False, default="1.0.0")
    status = Column(String(20), nullable=False, default="ONLINE")  # ONLINE, OFFLINE, BUSY, ERROR
    last_seen = Column(DateTime, default=datetime.now)
    ip_address = Column(String(45), nullable=True)
    created_at = Column(DateTime, default=datetime.now)

    inspections = relationship("Inspection", back_populates="device")


class Inspection(Base):
    __tablename__ = "inspections"

    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(String(50), unique=True, index=True, nullable=False)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False)
    device_id = Column(String(50), ForeignKey("devices.device_id"), nullable=False)
    operator_id = Column(String(50), nullable=False, default="OPR-001")
    location = Column(String(200), nullable=False)
    status = Column(String(30), nullable=False, default="DRAFT")  # DRAFT, READY, RUNNING, COLLECTING, PROCESSING, COMPLETED, REPORT_GENERATED, FAILED, CANCELLED
    mode = Column(String(20), nullable=False, default="DEMO")  # DEMO or REAL
    sample_count = Column(Integer, default=20)
    emission_score = Column(Float, nullable=True)
    result = Column(String(30), nullable=True)  # PROBABLE PASS, RETEST REQUIRED, PROBABLE FAIL
    confidence = Column(String(20), nullable=True)
    inspection_duration = Column(String(50), nullable=True)
    started_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.now, index=True)

    vehicle = relationship("Vehicle", back_populates="inspections")
    device = relationship("Device", back_populates="inspections")
    readings = relationship("SensorReading", back_populates="inspection", cascade="all, delete-orphan")
    baseline = relationship("InspectionBaseline", back_populates="inspection", uselist=False, cascade="all, delete-orphan")
    inspection_result = relationship("InspectionResult", back_populates="inspection", uselist=False, cascade="all, delete-orphan")
    report = relationship("Report", back_populates="inspection", uselist=False, cascade="all, delete-orphan")


class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(String(50), ForeignKey("inspections.inspection_id"), index=True, nullable=False)
    device_id = Column(String(50), nullable=False)
    sample_number = Column(Integer, nullable=False)
    timestamp = Column(DateTime, default=datetime.now)
    sensor_name = Column(String(50), nullable=False)  # mq7, mq135
    raw_value = Column(Float, nullable=False)
    processed_value = Column(Float, nullable=False)
    unit = Column(String(20), nullable=False)

    inspection = relationship("Inspection", back_populates="readings")


class InspectionBaseline(Base):
    __tablename__ = "inspection_baselines"

    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(String(50), ForeignKey("inspections.inspection_id"), unique=True, index=True, nullable=False)
    mq7_baseline = Column(Float, nullable=False)
    mq135_baseline = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.now)

    inspection = relationship("Inspection", back_populates="baseline")


class InspectionResult(Base):
    __tablename__ = "inspection_results"

    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(String(50), ForeignKey("inspections.inspection_id"), index=True, nullable=False)
    score = Column(Float, nullable=False)
    result = Column(String(30), nullable=False)
    confidence = Column(String(20), nullable=False)
    model_version = Column(String(50), nullable=False, default="prototype-v1")
    possible_causes_json = Column(Text, nullable=True)
    recommendations_json = Column(Text, nullable=True)
    sensors_summary_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.now)

    inspection = relationship("Inspection", back_populates="inspection_result")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    inspection_id = Column(String(50), ForeignKey("inspections.inspection_id"), index=True, nullable=False)
    file_path = Column(String(255), nullable=False)
    generated_at = Column(DateTime, default=datetime.now)
    report_version = Column(String(50), nullable=False, default="SEIK Report v1.0")

    inspection = relationship("Inspection", back_populates="report")
