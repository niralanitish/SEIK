import json

from datetime import datetime, date, timedelta
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.core.config import settings

from backend.app.models.domain import (
    Vehicle,
    Device,
    Inspection,
    InspectionBaseline,
    SensorReading,
    InspectionResult,
    Report,
)

from backend.app.schemas.schemas import (
    VehicleCreate,
    InspectionCreate,
    SamplePayload,
    HeartbeatPayload,
    StartInspectionRequest,
    InspectionResponse,
    DashboardStats,
)

from backend.app.services.inspection_service import (
    InspectionService,
)

from backend.app.simulation.demo_generator import (
    DemoSensorGenerator,
)


router = APIRouter()

READY_INSPECTION_STALE_TIMEOUT = timedelta(minutes=10)


@router.get("/config")
def get_application_config():
    return {
        "demo_mode": settings.DEMO_MODE,
        "sample_count": settings.SAMPLE_COUNT,
    }


# =========================================================
# DASHBOARD ENDPOINTS
# =========================================================

@router.get(
    "/dashboard/stats",
    response_model=DashboardStats
)
def get_dashboard_stats(
    db: Session = Depends(get_db)
):

    total = (
        db.query(Inspection)
        .count()
    )

    today_start = datetime.combine(
        date.today(),
        datetime.min.time()
    )

    today_count = (
        db.query(Inspection)
        .filter(
            Inspection.created_at
            >= today_start
        )
        .count()
    )

    pass_count = (
        db.query(Inspection)
        .filter(
            Inspection.result
            == "PROBABLE PASS"
        )
        .count()
    )

    fail_count = (
        db.query(Inspection)
        .filter(
            Inspection.result
            == "PROBABLE FAIL"
        )
        .count()
    )

    retest_count = (
        db.query(Inspection)
        .filter(
            Inspection.result
            == "RETEST REQUIRED"
        )
        .count()
    )

    devices_count = (
        db.query(Device)
        .filter(
            Device.status == "ONLINE"
        )
        .count()
    )

    return DashboardStats(
        total_inspections=total,
        today_inspections=today_count,
        probable_pass=pass_count,
        probable_fail=fail_count,
        retest_required=retest_count,
        connected_devices=devices_count or 1,
    )


# =========================================================
# CREATE INSPECTION
# =========================================================

@router.post("/inspections")
def create_inspection(
    payload: InspectionCreate,
    db: Session = Depends(get_db)
):

    service = InspectionService(db)

    try:

        inspection = (
            service.create_inspection(
                payload.model_dump()
            )
        )

        vehicle = inspection.vehicle

        return {
            "success": True,

            "inspection": {

                "inspection_id":
                    inspection.inspection_id,

                "date_time":
                    inspection.created_at.strftime(
                        "%d-%b-%Y %I:%M %p"
                    ),

                "customer_name":
                    vehicle.owner_name or "",

                "vehicle_number":
                    vehicle.registration_number,

                "vehicle_model":
                    vehicle.model,

                "fuel_type":
                    vehicle.fuel_type,

                "location":
                    inspection.location,

                "operator_id":
                    inspection.operator_id,

                "device_id":
                    inspection.device_id,

                "status":
                    inspection.status,

                "mode":
                    inspection.mode,

                "sample_count": 0,

                "target_sample_count":
                    inspection.sample_count,

                "created_at":
                    inspection.created_at.isoformat()
                    if inspection.created_at
                    else None,

                "started_at":
                    inspection.started_at.isoformat()
                    if inspection.started_at
                    else None,

                "completed_at":
                    inspection.completed_at.isoformat()
                    if inspection.completed_at
                    else None,
            }
        }

    except ValueError as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


# =========================================================
# LIST INSPECTIONS
# =========================================================

@router.get("/inspections")
def list_inspections(
    reg_number: Optional[str] = None,
    result: Optional[str] = None,
    device_id: Optional[str] = None,
    db: Session = Depends(get_db),
):

    query = (
        db.query(Inspection)
        .join(Vehicle)
    )

    if reg_number:

        query = query.filter(
            Vehicle.registration_number.ilike(
                f"%{reg_number}%"
            )
        )

    if result:

        query = query.filter(
            Inspection.result == result
        )

    if device_id:

        query = query.filter(
            Inspection.device_id == device_id
        )

    inspections = (
        query
        .order_by(
            Inspection.created_at.desc()
        )
        .all()
    )

    results = []

    for item in inspections:

        vehicle = item.vehicle

        results.append({

            "inspection_id":
                item.inspection_id,

            "date_time":
                (
                    item.started_at
                    or item.created_at
                ).strftime(
                    "%d-%b-%Y %I:%M %p"
                ),

            "customer_name":
                vehicle.owner_name or "",

            "vehicle_number":
                vehicle.registration_number,

            "vehicle_model":
                vehicle.model,

            "fuel_type":
                vehicle.fuel_type,

            "location":
                item.location,

            "operator_id":
                item.operator_id,

            "device_id":
                item.device_id,

            "status":
                item.status,

            "mode":
                item.mode,

            "sample_count": len({
                reading.sample_number
                for reading in item.readings
            }),

            "target_sample_count":
                item.sample_count,

            "emission_score":
                item.emission_score,

            "result":
                item.result,

            "confidence":
                item.confidence,

            "inspection_duration":
                item.inspection_duration,

            "has_report":
                bool(item.report),

            "created_at":
                item.created_at.isoformat()
                if item.created_at
                else None,

            "started_at":
                item.started_at.isoformat()
                if item.started_at
                else None,

            "completed_at":
                item.completed_at.isoformat()
                if item.completed_at
                else None,
        })

    return {
        "success": True,
        "inspections": results,
    }


# =========================================================
# GET INSPECTION DETAILS
# =========================================================

@router.get(
    "/inspections/{inspection_id}"
)
def get_inspection_detail(
    inspection_id: str,
    db: Session = Depends(get_db)
):

    inspection = (
        db.query(Inspection)
        .filter(
            Inspection.inspection_id
            == inspection_id
        )
        .first()
    )

    if not inspection:

        raise HTTPException(
            status_code=404,
            detail="Inspection not found",
        )

    # -----------------------------------------------------
    # GET SENSOR READINGS DIRECTLY
    # -----------------------------------------------------

    readings = (
        db.query(SensorReading)
        .filter(
            SensorReading.inspection_id
            == inspection_id
        )
        .order_by(
            SensorReading.sample_number.asc()
        )
        .all()
    )

    # -----------------------------------------------------
    # ORGANIZE READINGS BY SAMPLE
    # -----------------------------------------------------

    sample_map = {}

    for reading in readings:

        sample_number = (
            reading.sample_number
        )

        if sample_number not in sample_map:

            sample_map[
                sample_number
            ] = {
                "sample_number":
                    sample_number,

                "readings": {},
            }

        sample_map[
            sample_number
        ][
            "readings"
        ][
            reading.sensor_name
        ] = reading.raw_value

    samples_list = [
        sample_map[key]
        for key in sorted(
            sample_map.keys()
        )
    ]

    # -----------------------------------------------------
    # INSPECTION RESULT
    # -----------------------------------------------------

    result_record = (
        db.query(InspectionResult)
        .filter(
            InspectionResult.inspection_id
            == inspection_id
        )
        .first()
    )

    # -----------------------------------------------------
    # RESULT JSON DATA
    # -----------------------------------------------------

    possible_causes = []
    recommendations = []
    sensors = []

    if result_record:

        try:

            possible_causes = json.loads(
                result_record
                .possible_causes_json
                or "[]"
            )

        except Exception:

            possible_causes = []

        try:

            recommendations = json.loads(
                result_record
                .recommendations_json
                or "[]"
            )

        except Exception:

            recommendations = []

        try:

            sensors = json.loads(
                result_record
                .sensors_summary_json
                or "[]"
            )

        except Exception:

            sensors = []

    # -----------------------------------------------------
    # REPORT
    # -----------------------------------------------------

    report = (
        db.query(Report)
        .filter(
            Report.inspection_id
            == inspection_id
        )
        .first()
    )

    has_report = False

    if report:

        try:

            has_report = (
                Path(
                    report.file_path
                ).exists()
            )

        except Exception:

            has_report = False

    # -----------------------------------------------------
    # DATE/TIME
    # -----------------------------------------------------
    #
    # For completed/running inspection:
    # actual inspection start time is preferred.
    #
    # If started_at is unavailable:
    # created_at is used as fallback.
    #

    inspection_datetime = (
        inspection.started_at
        or inspection.created_at
    )

    # -----------------------------------------------------
    # RESPONSE
    # -----------------------------------------------------

    return {

        "success": True,

        "inspection": {

            "inspection_id":
                inspection.inspection_id,

            "date_time":
                inspection_datetime.strftime(
                    "%d-%b-%Y %I:%M %p"
                )
                if inspection_datetime
                else None,

            "customer_name":
                inspection.vehicle.owner_name
                or "",

            "vehicle_number":
                inspection.vehicle
                .registration_number,

            "vehicle_model":
                inspection.vehicle.model,

            "owner_name":
                inspection.vehicle.owner_name
                or "",

            "fuel_type":
                inspection.vehicle.fuel_type,

            "location":
                inspection.location,

            "operator_id":
                inspection.operator_id,

            "device_id":
                inspection.device_id,

            "status":
                inspection.status,

            "mode":
                inspection.mode,

            "sample_count":
                len(samples_list),

            "target_sample_count":
                inspection.sample_count,

            "emission_score":
                inspection.emission_score,

            "result":
                inspection.result,

            "confidence":
                inspection.confidence,

            "inspection_duration":
                inspection.inspection_duration,

            "started_at":
                inspection.started_at.isoformat()
                if inspection.started_at
                else None,

            "completed_at":
                inspection.completed_at.isoformat()
                if inspection.completed_at
                else None,

            "created_at":
                inspection.created_at.isoformat()
                if inspection.created_at
                else None,

            "samples":
                samples_list,

            "readings":
                samples_list,

            "possible_causes":
                possible_causes,

            "recommendations":
                recommendations,

            "sensors":
                sensors,

            "has_report":
                has_report,
        }
    }


# =========================================================
# DEMO INSPECTION
# =========================================================

@router.post(
    "/inspections/{inspection_id}/demo-run"
)
def run_demo_inspection(
    inspection_id: str,
    db: Session = Depends(get_db)
):

    service = InspectionService(db)

    inspection = (
        db.query(Inspection)
        .filter(
            Inspection.inspection_id
            == inspection_id
        )
        .first()
    )

    if not inspection:

        raise HTTPException(
            status_code=404,
            detail="Inspection not found",
        )

    if not settings.DEMO_MODE or inspection.mode != "DEMO":
        raise HTTPException(
            status_code=403,
            detail="Demo generation is disabled by DEMO_MODE",
        )

    # -----------------------------------------------------
    # DEMO START TIME
    # -----------------------------------------------------

    inspection.status = "RUNNING"

    if not inspection.started_at:

        inspection.started_at = datetime.now()

    db.commit()

    # -----------------------------------------------------
    # GENERATE DEMO SAMPLES
    # -----------------------------------------------------

    demo_samples = (
        DemoSensorGenerator.generate_samples(
            sample_count=settings.SAMPLE_COUNT
        )
    )

    for sample in demo_samples:

        service.record_sample(

            inspection_id=
                inspection_id,

            device_id=
                inspection.device_id,

            sample_number=
                sample["sample_number"],

            readings=
                sample["readings"],
        )

    # -----------------------------------------------------
    # COMPLETE
    # -----------------------------------------------------

    completed_inspection = (
        service.complete_inspection(
            inspection_id
        )
    )

    return {

        "success": True,

        "message": (
            "Demo mode sample collection "
            "and processing complete."
        ),

        "inspection_id":
            completed_inspection.inspection_id,

        "result":
            completed_inspection.result,

        "score":
            completed_inspection.emission_score,

        "started_at":
            completed_inspection.started_at.isoformat()
            if completed_inspection.started_at
            else None,

        "completed_at":
            completed_inspection.completed_at.isoformat()
            if completed_inspection.completed_at
            else None,

        "inspection_duration":
            completed_inspection.inspection_duration,
    }


# =========================================================
# GENERATE PDF REPORT
# =========================================================

@router.post(
    "/inspections/{inspection_id}/report"
)
def generate_report_endpoint(
    inspection_id: str,
    db: Session = Depends(get_db)
):

    service = InspectionService(db)

    try:

        report = (
            service.generate_pdf_report(
                inspection_id
            )
        )

        return {

            "success": True,

            "message":
                "Report generated successfully.",

            "inspection_id":
                inspection_id,

            "report_path":
                report.file_path,

            "download_url": (
                f"/api/inspections/"
                f"{inspection_id}/"
                f"report/download"
            ),

            "generated_at":
                report.generated_at.isoformat()
                if report.generated_at
                else None,
        }

    except Exception as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


# =========================================================
# DOWNLOAD PDF REPORT
# =========================================================

@router.get(
    "/inspections/{inspection_id}/report/download"
)
def download_report_endpoint(
    inspection_id: str,
    db: Session = Depends(get_db)
):

    inspection = (
        db.query(Inspection)
        .filter(
            Inspection.inspection_id
            == inspection_id
        )
        .first()
    )

    if not inspection:

        raise HTTPException(
            status_code=404,
            detail="Inspection not found",
        )

    report = (
        db.query(Report)
        .filter(
            Report.inspection_id
            == inspection_id
        )
        .first()
    )

    if not report:

        raise HTTPException(
            status_code=404,
            detail=(
                "PDF report not found. "
                "Please generate it first."
            ),
        )

    file_path = Path(
        report.file_path
    )

    if not file_path.exists():
        # Render's filesystem is ephemeral. Reports are derived artifacts, so
        # rebuild a missing file from the persistent inspection data.
        try:
            report = InspectionService(db).generate_pdf_report(inspection_id)
            file_path = Path(report.file_path)
        except ValueError as exc:
            raise HTTPException(status_code=409, detail=str(exc)) from exc

    return FileResponse(
        path=str(file_path),
        filename=(
            f"{inspection_id}_Report.pdf"
        ),
        media_type="application/pdf",
    )


# =========================================================
# ESP32 DEVICE APIs
# =========================================================


# =========================================================
# GET ACTIVE READY INSPECTION
# =========================================================

@router.get(
    "/device/{device_id}/inspection/active"
)
def get_active_device_inspection(
    device_id: str,
    db: Session = Depends(get_db)
):

    fresh_ready_cutoff = (
        datetime.now()
        - READY_INSPECTION_STALE_TIMEOUT
    )

    inspection = (
        db.query(Inspection)
        .filter(
            Inspection.device_id
            == device_id,

            Inspection.status
            == "READY",

            Inspection.mode
            == "REAL",

            Inspection.created_at
            >= fresh_ready_cutoff,
        )
        .order_by(
            Inspection.created_at.desc()
        )
        .first()
    )

    if not inspection:

        return {

            "success": True,

            "inspection": None,
        }

    return {

        "success": True,

        "inspection": {

            "inspection_id":
                inspection.inspection_id,

            "device_id":
                inspection.device_id,

            "status":
                inspection.status,

            "mode":
                inspection.mode,

            "sample_count":
                inspection.sample_count,

            "vehicle_number": (
                inspection.vehicle
                .registration_number
                if inspection.vehicle
                else ""
            ),

            "created_at": (
                inspection.created_at.isoformat()
                if inspection.created_at
                else None
            ),
        },
    }


# =========================================================
# START ESP32 INSPECTION
# =========================================================

@router.post(
    "/device/inspection/{inspection_id}/start"
)
def device_start_inspection(
    inspection_id: str,
    req: StartInspectionRequest,
    db: Session = Depends(get_db)
):

    inspection = (
        db.query(Inspection)
        .filter(
            Inspection.inspection_id
            == inspection_id
        )
        .first()
    )

    # -----------------------------------------------------
    # INSPECTION EXISTS
    # -----------------------------------------------------

    if not inspection:

        raise HTTPException(
            status_code=404,
            detail="Inspection ID not found",
        )

    if inspection.mode != "REAL":
        raise HTTPException(
            status_code=400,
            detail="Demo inspections cannot be started by hardware",
        )

    # -----------------------------------------------------
    # DEVICE MATCH
    # -----------------------------------------------------

    if (
        req.device_id
        != inspection.device_id
    ):

        raise HTTPException(
            status_code=400,
            detail=(
                "Device ID mismatch "
                "for this inspection"
            ),
        )

    # -----------------------------------------------------
    # ALREADY COMPLETED
    # -----------------------------------------------------

    if inspection.status in (
        "COMPLETED",
        "REPORT_GENERATED",
    ):

        raise HTTPException(
            status_code=400,
            detail=(
                f"Inspection "
                f"{inspection_id} "
                f"is already completed"
            ),
        )

    # -----------------------------------------------------
    # ALREADY RUNNING
    # -----------------------------------------------------

    if inspection.status in (
        "RUNNING",
        "COLLECTING",
        "PROCESSING",
    ):

        raise HTTPException(
            status_code=400,
            detail=(
                f"Inspection "
                f"{inspection_id} "
                f"is already in progress"
            ),
        )

    # -----------------------------------------------------
    # ONLY READY CAN START
    # -----------------------------------------------------

    if inspection.status != "READY":

        raise HTTPException(
            status_code=400,
            detail=(
                f"Inspection "
                f"{inspection_id} "
                f"cannot be started "
                f"because its current "
                f"status is "
                f"{inspection.status}"
            ),
        )

    if req.mq7_baseline is None or req.mq135_baseline is None:
        raise HTTPException(
            status_code=400,
            detail="REAL inspections require valid MQ-7 and MQ-135 session baselines",
        )

    baseline = InspectionBaseline(
        inspection_id=inspection.inspection_id,
        mq7_baseline=req.mq7_baseline,
        mq135_baseline=req.mq135_baseline,
    )
    db.add(baseline)

    # -----------------------------------------------------
    # ACTUAL INSPECTION START
    # -----------------------------------------------------
    #
    # created_at:
    # when inspection record was created.
    #
    # started_at:
    # actual time ESP32 starts inspection.
    #
    # This timestamp is used later to calculate
    # the real inspection duration.
    #

    inspection.status = "RUNNING"

    inspection.started_at = datetime.now()

    db.commit()
    db.refresh(inspection)

    return {

        "success": True,

        "message": (
            f"Inspection "
            f"{inspection_id} "
            f"started on device "
            f"{req.device_id}"
        ),

        "inspection_id":
            inspection.inspection_id,

        "status":
            inspection.status,

        "started_at":
            inspection.started_at.isoformat()
            if inspection.started_at
            else None,

        "sample_count":
            inspection.sample_count,

        "mq7_baseline":
            baseline.mq7_baseline,

        "mq135_baseline":
            baseline.mq135_baseline,
    }


# =========================================================
# ESP32 SAMPLE
# =========================================================

@router.post(
    "/device/inspection/{inspection_id}/sample"
)
def device_submit_sample(
    inspection_id: str,
    payload: SamplePayload,
    db: Session = Depends(get_db)
):

    service = InspectionService(db)

    try:

        result = service.record_sample(

            inspection_id=
                inspection_id,

            device_id=
                payload.device_id,

            sample_number=
                payload.sample_number,

            readings=
                payload.readings,
        )

        return {

            "success": True,

            "message": (
                f"Sample "
                f"{payload.sample_number} "
                f"recorded"
            ),

            "inspection_id":
                inspection_id,

            "sample_number":
                payload.sample_number,
        }

    except Exception as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


# =========================================================
# ESP32 COMPLETE INSPECTION
# =========================================================

@router.post(
    "/device/inspection/{inspection_id}/complete"
)
def device_complete_inspection(
    inspection_id: str,
    db: Session = Depends(get_db)
):

    service = InspectionService(db)

    try:

        inspection = (
            service.complete_inspection(
                inspection_id
            )
        )

        return {

            "success": True,

            "message": (
                "Inspection completed "
                "successfully"
            ),

            "inspection_id":
                inspection_id,

            "status":
                inspection.status,

            "result":
                inspection.result,

            "score":
                inspection.emission_score,

            "confidence":
                inspection.confidence,

            "started_at":
                inspection.started_at.isoformat()
                if inspection.started_at
                else None,

            "completed_at":
                inspection.completed_at.isoformat()
                if inspection.completed_at
                else None,

            "inspection_duration":
                inspection.inspection_duration,

            "sample_count":
                inspection.sample_count,
        }

    except Exception as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


# =========================================================
# DEVICE HEARTBEAT
# =========================================================

@router.post(
    "/device/{device_id}/heartbeat"
)
def device_heartbeat(
    device_id: str,
    payload: HeartbeatPayload,
    db: Session = Depends(get_db)
):

    service = InspectionService(db)

    device = (
        service.ensure_device_exists(
            device_id
        )
    )

    device.firmware_version = (
        payload.firmware_version
    )

    if payload.ip_address:

        device.ip_address = (
            payload.ip_address
        )

    device.status = "ONLINE"

    device.last_seen = datetime.now()

    db.commit()
    db.refresh(device)

    return {

        "success": True,

        "device_id":
            device.device_id,

        "status":
            device.status,

        "last_seen":
            device.last_seen.isoformat(),

        "ip_address":
            device.ip_address,
    }


# =========================================================
# GET DEVICE INFO
# =========================================================

@router.get(
    "/device/{device_id}"
)
def get_device_info(
    device_id: str,
    db: Session = Depends(get_db)
):

    device = (
        db.query(Device)
        .filter(
            Device.device_id
            == device_id
        )
        .first()
    )

    if not device:

        raise HTTPException(
            status_code=404,
            detail="Device not found",
        )

    return {

        "success": True,

        "device": {

            "device_id":
                device.device_id,

            "device_name":
                device.device_name,

            "firmware_version":
                device.firmware_version,

            "status":
                device.status,

            "last_seen":
                (
                    device.last_seen.isoformat()
                    if device.last_seen
                    else None
                ),

            "ip_address":
                device.ip_address,
        }
    }


# =========================================================
# LIST DEVICES
# =========================================================

@router.get("/devices")
def list_devices(
    db: Session = Depends(get_db)
):

    devices = (
        db.query(Device)
        .all()
    )

    # -----------------------------------------------------
    # DEFAULT DEVICE
    # -----------------------------------------------------

    if not devices:

        service = InspectionService(db)

        device = (
            service.ensure_device_exists(
                "SEIK-001"
            )
        )

        devices = [device]

    return {

        "success": True,

        "devices": [

            {

                "device_id":
                    device.device_id,

                "device_name":
                    device.device_name,

                "firmware_version":
                    device.firmware_version,

                "status":
                    device.status,

                "last_seen":
                    (
                        device.last_seen.isoformat()
                        if device.last_seen
                        else None
                    ),

                "ip_address":
                    (
                        device.ip_address
                        or "192.168.1.10"
                    ),
            }

            for device in devices
        ],
    }
