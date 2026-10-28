import math
from typing import Dict, List, Optional
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict, field_validator


class VehicleCreate(BaseModel):
    registration_number: str = Field(..., json_schema_extra={"example": "TS09AB1234"})
    owner_name: Optional[str] = Field(None, json_schema_extra={"example": "John Doe"})
    model: str = Field(..., json_schema_extra={"example": "Maruti Suzuki Swift (2018)"})
    fuel_type: str = Field(..., json_schema_extra={"example": "Petrol"})
    location: str = Field(..., max_length=200)
    operator_id: Optional[str] = Field("OPR-001")

    @field_validator("location")
    @classmethod
    def validate_location(cls, value: str) -> str:
        location = value.strip()
        if not location:
            raise ValueError("Location is required.")
        return location


class InspectionCreate(VehicleCreate):
    device_id: Optional[str] = Field("SEIK-001")


class SamplePayload(BaseModel):
    device_id: str = Field(..., json_schema_extra={"example": "SEIK-001"})
    sample_number: int = Field(..., gt=0, json_schema_extra={"example": 1})
    timestamp: Optional[str] = Field(None)
    readings: Dict[str, float] = Field(..., json_schema_extra={"example": {"mq7": 3.4, "mq135": 192}})


class HeartbeatPayload(BaseModel):
    firmware_version: str = Field("1.0.0")
    ip_address: Optional[str] = Field("192.168.1.10")


class StartInspectionRequest(BaseModel):
    device_id: str = Field("SEIK-001")
    mq7_baseline: Optional[float] = Field(None)
    mq135_baseline: Optional[float] = Field(None)

    @field_validator("mq7_baseline", "mq135_baseline")
    @classmethod
    def validate_baseline(cls, value: Optional[float]) -> Optional[float]:
        if value is not None and (not math.isfinite(value) or value <= 0):
            raise ValueError("Sensor baseline must be a finite value greater than zero.")
        return value


class InspectionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    inspection_id: str
    date_time: str
    customer_name: Optional[str]
    vehicle_number: str
    vehicle_model: str
    fuel_type: str
    location: str
    operator_id: str
    device_id: str
    status: str
    mode: str
    sample_count: int
    emission_score: Optional[float] = None
    result: Optional[str] = None
    confidence: Optional[str] = None
    inspection_duration: Optional[str] = None
    created_at: str


class DashboardStats(BaseModel):
    total_inspections: int
    today_inspections: int
    probable_pass: int
    probable_fail: int
    retest_required: int
    connected_devices: int
