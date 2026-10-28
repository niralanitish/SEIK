import json
import math
import uuid
from datetime import datetime
from typing import List, Dict, Any

from sqlalchemy.orm import Session

from backend.app.core.config import settings, REPORTS_DIR
from backend.app.models.domain import (
    Vehicle,
    Device,
    Inspection,
    InspectionBaseline,
    SensorReading,
    InspectionResult,
    Report,
)
from backend.app.processors.emission_processor import EmissionProcessor
from backend.app.pdf.generate_report import generate_report


class InspectionService:

    def __init__(self, db: Session):
        self.db = db
        self.processor = EmissionProcessor()

    # =========================================================
    # GENERATE INSPECTION ID
    # =========================================================

    def generate_inspection_id(self) -> str:

        date_str = datetime.now().strftime("%Y%m%d")
        rand_str = uuid.uuid4().hex[:5].upper()

        return f"INS-{date_str}-{rand_str}"

    # =========================================================
    # ENSURE DEVICE EXISTS
    # =========================================================

    def ensure_device_exists(
        self,
        device_id: str,
        device_name: str = "SEIK Exhaust Sensor Suite",
    ) -> Device:

        device = (
            self.db.query(Device)
            .filter(
                Device.device_id == device_id
            )
            .first()
        )

        if not device:

            device = Device(
                device_id=device_id,
                device_name=device_name,
                firmware_version="1.0.0",
                status="ONLINE",
                last_seen=datetime.now(),
            )

            self.db.add(device)

            self.db.commit()

            self.db.refresh(device)

        else:

            device.last_seen = datetime.now()
            device.status = "ONLINE"

            self.db.commit()

        return device

    # =========================================================
    # CREATE INSPECTION
    # =========================================================

    def create_inspection(
        self,
        payload: Dict[str, Any],
    ) -> Inspection:

        # -----------------------------------------------------
        # VEHICLE DETAILS
        # -----------------------------------------------------

        reg_num = (
            payload["registration_number"]
            .strip()
            .upper()
        )

        owner_str = (
            payload.get("owner_name") or ""
        ).strip()

        location_str = payload["location"]

        operator_str = (
            payload.get("operator_id")
            or "OPR-001"
        ).strip()

        if not operator_str:

            operator_str = "OPR-001"

        # -----------------------------------------------------
        # FIND OR CREATE VEHICLE
        # -----------------------------------------------------

        vehicle = (
            self.db.query(Vehicle)
            .filter(
                Vehicle.registration_number
                == reg_num
            )
            .first()
        )

        if not vehicle:

            vehicle = Vehicle(
                registration_number=reg_num,
                owner_name=(
                    owner_str
                    or None
                ),
                model=(
                    payload["model"]
                    .strip()
                ),
                fuel_type=(
                    payload["fuel_type"]
                    .strip()
                ),
            )

            self.db.add(vehicle)

            self.db.commit()

            self.db.refresh(vehicle)

        else:

            vehicle.model = (
                payload["model"]
                .strip()
            )

            vehicle.fuel_type = (
                payload["fuel_type"]
                .strip()
            )

            if owner_str:

                vehicle.owner_name = owner_str

            self.db.commit()

        # -----------------------------------------------------
        # DEVICE
        # -----------------------------------------------------

        device_id = (
            payload.get("device_id")
            or "SEIK-001"
        )

        self.ensure_device_exists(
            device_id
        )

        # -----------------------------------------------------
        # INSPECTION ID
        # -----------------------------------------------------

        inspection_id = (
            self.generate_inspection_id()
        )

        # -----------------------------------------------------
        # MODE
        # -----------------------------------------------------

        # Application mode is server configuration, never a client choice.
        mode = "DEMO" if settings.DEMO_MODE else "REAL"

        # -----------------------------------------------------
        # CREATE INSPECTION
        # -----------------------------------------------------
        #
        # IMPORTANT:
        #
        # Inspection is only CREATED here.
        #
        # Actual inspection starts when
        # ESP32 calls:
        #
        # POST /device/inspection/{id}/start
        #
        # Therefore started_at MUST remain None.
        #

        inspection = Inspection(

            inspection_id=inspection_id,

            vehicle_id=vehicle.id,

            device_id=device_id,

            operator_id=operator_str,

            location=location_str,

            status="READY",

            mode=mode,

            sample_count=settings.SAMPLE_COUNT,

            started_at=None,

            completed_at=None,

        )

        self.db.add(inspection)

        self.db.commit()

        self.db.refresh(inspection)

        return inspection

    # =========================================================
    # RECORD SAMPLE
    # =========================================================

    def record_sample(
        self,
        inspection_id: str,
        device_id: str,
        sample_number: int,
        readings: Dict[str, float],
    ) -> List[SensorReading]:

        inspection = (
            self.db.query(Inspection)
            .filter(
                Inspection.inspection_id
                == inspection_id
            )
            .first()
        )

        # -----------------------------------------------------
        # INSPECTION CHECK
        # -----------------------------------------------------

        if not inspection:

            raise ValueError(
                f"Inspection "
                f"{inspection_id} not found"
            )

        # -----------------------------------------------------
        # COMPLETED CHECK
        # -----------------------------------------------------

        if inspection.status in (
            "COMPLETED",
            "REPORT_GENERATED",
        ):

            raise ValueError(
                f"Cannot record sample: "
                f"Inspection {inspection_id} "
                f"is already completed"
            )

        # -----------------------------------------------------
        # DEVICE CHECK
        # -----------------------------------------------------

        if device_id != inspection.device_id:

            raise ValueError(
                f"Device ID mismatch: "
                f"{device_id} vs registered "
                f"{inspection.device_id}"
            )

        # -----------------------------------------------------
        # START TIME SAFETY
        # -----------------------------------------------------
        #
        # Normally /start sets started_at.
        #
        # This fallback protects the database if a sample
        # somehow reaches the service without a start time.
        #

        if inspection.started_at is None:

            inspection.started_at = datetime.now()

        # -----------------------------------------------------
        # DUPLICATE SAMPLE CHECK
        # -----------------------------------------------------

        existing = (
            self.db.query(SensorReading)
            .filter(
                SensorReading.inspection_id
                == inspection_id,

                SensorReading.sample_number
                == sample_number,
            )
            .first()
        )

        if existing:

            raise ValueError(
                f"Duplicate sample number "
                f"{sample_number} received "
                f"for inspection "
                f"{inspection_id}"
            )

        # -----------------------------------------------------
        # UPDATE STATUS
        # -----------------------------------------------------

        if inspection.status in (
            "READY",
            "RUNNING",
        ):

            inspection.status = (
                "COLLECTING"
            )

        # -----------------------------------------------------
        # SAMPLE TIMESTAMP
        # -----------------------------------------------------

        now = datetime.now()

        created_readings = []

        # -----------------------------------------------------
        # SENSOR READINGS
        # -----------------------------------------------------

        for sensor_name, raw_value in (
            readings.items()
        ):

            sensor_name_lower = (
                sensor_name.lower()
            )

            # -------------------------------------------------
            # SENSOR UNIT
            # -------------------------------------------------
            #
            # MQ-7 currently provides RAW ESP32 ADC.
            #
            # It is NOT calibrated to CO ppm or %vol.
            #
            # MQ-135 remains supported as a future sensor.
            #

            if sensor_name_lower == "mq7":

                unit = "Raw ADC"

            else:

                unit = "AQI"

            reading = SensorReading(

                inspection_id=inspection_id,

                device_id=device_id,

                sample_number=sample_number,

                timestamp=now,

                sensor_name=sensor_name_lower,

                raw_value=float(raw_value),

                processed_value=float(raw_value),

                unit=unit,
            )

            self.db.add(reading)

            created_readings.append(
                reading
            )

        self.db.commit()

        return created_readings

    # =========================================================
    # COMPLETE INSPECTION
    # =========================================================

    def complete_inspection(
        self,
        inspection_id: str,
    ) -> Inspection:

        inspection = (
            self.db.query(Inspection)
            .filter(
                Inspection.inspection_id
                == inspection_id
            )
            .first()
        )

        if not inspection:

            raise ValueError(
                f"Inspection "
                f"{inspection_id} not found"
            )

        # -----------------------------------------------------
        # DUPLICATE COMPLETE PROTECTION
        # -----------------------------------------------------

        if inspection.status in (
            "COMPLETED",
            "REPORT_GENERATED",
        ):

            raise ValueError(
                f"Inspection "
                f"{inspection_id} "
                f"is already completed"
            )

        # -----------------------------------------------------
        # FETCH SENSOR READINGS
        # -----------------------------------------------------

        readings_db = (
            self.db.query(SensorReading)
            .filter(
                SensorReading.inspection_id
                == inspection_id
            )
            .order_by(
                SensorReading.sample_number
            )
            .all()
        )

        actual_sample_count = len({
            row.sample_number
            for row in readings_db
        })

        if actual_sample_count != inspection.sample_count:
            raise ValueError(
                f"Inspection requires {inspection.sample_count} samples; "
                f"{actual_sample_count} stored"
            )

        baseline = None
        if inspection.mode == "REAL":
            baseline = (
                self.db.query(InspectionBaseline)
                .filter(InspectionBaseline.inspection_id == inspection_id)
                .first()
            )
            if (
                baseline is None
                or not math.isfinite(baseline.mq7_baseline)
                or not math.isfinite(baseline.mq135_baseline)
                or baseline.mq7_baseline <= 0
                or baseline.mq135_baseline <= 0
            ):
                raise ValueError(
                    "REAL inspection cannot be processed without valid session baselines"
                )

        # -----------------------------------------------------
        # PROCESSING
        # -----------------------------------------------------

        inspection.status = "PROCESSING"

        self.db.commit()

        # -----------------------------------------------------
        # ACTUAL COMPLETION TIME
        # -----------------------------------------------------

        completed_at = datetime.now()

        inspection.completed_at = (
            completed_at
        )

        readings_dict = [

            {
                "sensor_name":
                    r.sensor_name,

                "raw_value":
                    r.raw_value,

                "processed_value":
                    r.processed_value,

                "sample_number":
                    r.sample_number,
            }

            for r in readings_db
        ]

        # -----------------------------------------------------
        # PROCESS EMISSION DATA
        # -----------------------------------------------------

        processed = (
            self.processor.process(
                readings_dict,
                mq7_baseline=(baseline.mq7_baseline if baseline else None),
                mq135_baseline=(baseline.mq135_baseline if baseline else None),
                use_baseline_normalization=(inspection.mode == "REAL"),
            )
        )

        # -----------------------------------------------------
        # RESULT
        # -----------------------------------------------------

        inspection.emission_score = (
            processed["emission_score"]
        )

        inspection.result = (
            processed["result"]
        )

        inspection.confidence = (
            processed["confidence"]
        )

        # -----------------------------------------------------
        # ACTUAL INSPECTION DURATION
        # -----------------------------------------------------
        #
        # IMPORTANT:
        #
        # Duration is calculated from:
        #
        # completed_at - started_at
        #
        # NOT from processor's estimated duration.
        #

        if inspection.started_at is not None:

            duration_seconds = (
                completed_at
                - inspection.started_at
            ).total_seconds()

            # Safety protection
            if duration_seconds < 0:

                duration_seconds = 0

            total_seconds = int(
                round(duration_seconds)
            )

            minutes = (
                total_seconds // 60
            )

            seconds = (
                total_seconds % 60
            )

            inspection.inspection_duration = (
                f"{minutes} min "
                f"{seconds} sec"
            )

        else:

            # This should normally never happen
            # because /start sets started_at.

            inspection.inspection_duration = (
                processed[
                    "inspection_duration"
                ]
            )

        # -----------------------------------------------------
        # FINAL STATUS
        # -----------------------------------------------------

        inspection.status = "COMPLETED"

        # -----------------------------------------------------
        # INSPECTION RESULT RECORD
        # -----------------------------------------------------

        res_record = (
            self.db.query(
                InspectionResult
            )
            .filter(
                InspectionResult.inspection_id
                == inspection_id
            )
            .first()
        )

        if not res_record:

            res_record = InspectionResult(

                inspection_id=inspection_id,

                score=(
                    processed[
                        "emission_score"
                    ]
                ),

                result=(
                    processed["result"]
                ),

                confidence=(
                    processed["confidence"]
                ),

                model_version=(
                    settings
                    .EMISSION_MODEL_VERSION
                ),

                possible_causes_json=(
                    json.dumps(
                        processed[
                            "possible_causes"
                        ]
                    )
                ),

                recommendations_json=(
                    json.dumps(
                        processed[
                            "recommendations"
                        ]
                    )
                ),

                sensors_summary_json=(
                    json.dumps(
                        processed[
                            "sensors"
                        ]
                    )
                ),
            )

            self.db.add(
                res_record
            )

        else:

            res_record.score = (
                processed[
                    "emission_score"
                ]
            )

            res_record.result = (
                processed["result"]
            )

            res_record.confidence = (
                processed["confidence"]
            )

            res_record.possible_causes_json = (
                json.dumps(
                    processed[
                        "possible_causes"
                    ]
                )
            )

            res_record.recommendations_json = (
                json.dumps(
                    processed[
                        "recommendations"
                    ]
                )
            )

            res_record.sensors_summary_json = (
                json.dumps(
                    processed[
                        "sensors"
                    ]
                )
            )

        self.db.commit()

        self.db.refresh(
            inspection
        )

        return inspection

    # =========================================================
    # GENERATE PDF REPORT
    # =========================================================

    def generate_pdf_report(
        self,
        inspection_id: str,
    ) -> Report:

        inspection = (
            self.db.query(Inspection)
            .filter(
                Inspection.inspection_id
                == inspection_id
            )
            .first()
        )

        # -----------------------------------------------------
        # INSPECTION STATUS CHECK
        # -----------------------------------------------------

        if (
            not inspection
            or inspection.status
            not in (
                "COMPLETED",
                "REPORT_GENERATED",
            )
        ):

            raise ValueError(
                f"Inspection "
                f"{inspection_id} "
                f"must be COMPLETED "
                f"before generating report."
            )

        # -----------------------------------------------------
        # SENSOR READINGS
        # -----------------------------------------------------

        readings_db = (
            self.db.query(
                SensorReading
            )
            .filter(
                SensorReading.inspection_id
                == inspection_id
            )
            .order_by(
                SensorReading.sample_number
            )
            .all()
        )

        readings_dict = [

            {
                "sensor_name":
                    r.sensor_name,

                "raw_value":
                    r.raw_value,

                "processed_value":
                    r.processed_value,

                "sample_number":
                    r.sample_number,
            }

            for r in readings_db
        ]

        # -----------------------------------------------------
        # PROCESS DATA FOR PDF
        # -----------------------------------------------------

        baseline = None
        if inspection.mode == "REAL":
            baseline = (
                self.db.query(InspectionBaseline)
                .filter(InspectionBaseline.inspection_id == inspection_id)
                .first()
            )

        processed = (
            self.processor.process(
                readings_dict,
                mq7_baseline=(baseline.mq7_baseline if baseline else None),
                mq135_baseline=(baseline.mq135_baseline if baseline else None),
                use_baseline_normalization=(inspection.mode == "REAL"),
            )
        )

        # -----------------------------------------------------
        # VEHICLE
        # -----------------------------------------------------

        vehicle = inspection.vehicle

        # -----------------------------------------------------
        # INSPECTION TIMESTAMP
        # -----------------------------------------------------
        #
        # IMPORTANT:
        #
        # PDF should show actual inspection START time.
        #
        # created_at = record creation time
        #
        # started_at = actual inspection start time
        #

        inspection_timestamp = (

            inspection.started_at

            or inspection.created_at

            or datetime.now()
        )

        formatted_date = (
            inspection_timestamp.strftime(
                "%d-%b-%Y %I:%M %p"
            )
        )

        # -----------------------------------------------------
        # SAMPLE COUNT
        # -----------------------------------------------------

        unique_sample_numbers = set(
            r.sample_number
            for r in readings_db
        )

        actual_sample_count = (
            len(unique_sample_numbers)
        )

        if actual_sample_count == 0:

            actual_sample_count = (
                settings.SAMPLE_COUNT
            )

        # -----------------------------------------------------
        # PDF DATA
        # -----------------------------------------------------

        pdf_data = {

            "inspection_id":
                inspection.inspection_id,

            "date_time":
                formatted_date,

            "vehicle_number":
                vehicle.registration_number,

            "vehicle_model":
                vehicle.model,

            "fuel_type":
                vehicle.fuel_type,

            "operator_id":
                inspection.operator_id,

            "sample_count":
                actual_sample_count,

            "location":
                inspection.location,

            "device_id":
                inspection.device_id,

            "emission_score":
                inspection.emission_score,

            "result":
                inspection.result,

            "confidence":
                inspection.confidence,

            "inspection_duration":
                inspection.inspection_duration,

            "sensors":
                processed["sensors"],

            "sample_summary":
                processed["sample_summary"],

            "readings_series":
                processed["readings_series"],

            "possible_causes":
                processed["possible_causes"],

            "recommendations":
                processed["recommendations"],
        }

        # -----------------------------------------------------
        # PDF FILE
        # -----------------------------------------------------

        output_filename = (
            f"{inspection.inspection_id}"
            f"_Report.pdf"
        )

        output_path = (
            REPORTS_DIR
            / output_filename
        )

        # -----------------------------------------------------
        # GENERATE PDF
        # -----------------------------------------------------

        generate_report(
            pdf_data,
            str(output_path)
        )

        # -----------------------------------------------------
        # UPDATE STATUS
        # -----------------------------------------------------

        inspection.status = (
            "REPORT_GENERATED"
        )

        # -----------------------------------------------------
        # REPORT RECORD
        # -----------------------------------------------------

        report_record = (
            self.db.query(Report)
            .filter(
                Report.inspection_id
                == inspection_id
            )
            .first()
        )

        if not report_record:

            report_record = Report(

                inspection_id=
                    inspection_id,

                file_path=
                    str(output_path),

                generated_at=
                    datetime.now(),

                report_version=
                    settings.REPORT_VERSION,
            )

            self.db.add(
                report_record
            )

        else:

            report_record.generated_at = (
                datetime.now()
            )

            report_record.file_path = (
                str(output_path)
            )

        self.db.commit()

        self.db.refresh(
            report_record
        )

        return report_record
