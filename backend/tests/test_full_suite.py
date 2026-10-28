import os
import sys
import pytest
from pathlib import Path
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

root_path = Path(__file__).resolve().parent.parent.parent
if str(root_path) not in sys.path:
    sys.path.insert(0, str(root_path))

from backend.app.main import app
from backend.app.core.database import Base, engine, SessionLocal
from backend.app.models.domain import Vehicle, Device, Inspection, SensorReading, InspectionResult, Report
from backend.app.core.config import settings

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield


# ============================================================
# PHASE 1: BACKEND TESTING
# ============================================================

def test_phase1_health_check():
    res = client.get("/")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "online"
    assert "Smart Vehicle Emission Inspection Kit" in data["app"]


def test_phase1_vehicle_validation_missing_fields():
    # Missing required registration_number and model
    res = client.post("/api/inspections", json={
        "owner_name": "Test Owner",
        "fuel_type": "Petrol"
    })
    assert res.status_code == 422  # Pydantic validation error


@pytest.mark.parametrize(
    ("location_payload", "registration_number"),
    [
        ({}, "TS09LOCMISSING"),
        ({"location": ""}, "TS09LOCEMPTY"),
        ({"location": "   "}, "TS09LOCSPACE"),
    ],
)
def test_location_is_required(location_payload, registration_number):
    response = client.post("/api/inspections", json={
        "registration_number": registration_number,
        "model": "Location Validation Vehicle",
        "fuel_type": "Petrol",
        **location_payload,
    })

    assert response.status_code == 422
    assert any(
        "Location is required." in error.get("msg", "")
        or error.get("loc", [])[-1:] == ["location"]
        for error in response.json()["detail"]
    )


def test_valid_location_is_trimmed_stored_and_returned():
    response = client.post("/api/inspections", json={
        "registration_number": "TS09LOCVALID",
        "model": "Location Validation Vehicle",
        "fuel_type": "Petrol",
        "location": "  Secunderabad Test Centre  ",
    })

    assert response.status_code == 200
    inspection = response.json()["inspection"]
    assert inspection["location"] == "Secunderabad Test Centre"

    detail = client.get(
        f"/api/inspections/{inspection['inspection_id']}"
    )
    assert detail.status_code == 200
    assert (
        detail.json()["inspection"]["location"]
        == "Secunderabad Test Centre"
    )


def test_phase1_create_inspection_and_generate_id():
    res = client.post("/api/inspections", json={
        "registration_number": "TS09PHASE1",
        "owner_name": "Phase 1 Tester",
        "model": "Toyota Innova 2020",
        "fuel_type": "Diesel",
        "location": "VNR VJIET Bay 1",
        "operator_id": "OPR-101",
        "mode": "DEMO"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    inspection_id = data["inspection"]["inspection_id"]
    assert inspection_id.startswith("INS-")


def test_phase1_get_inspection_detail():
    # Create inspection first
    create_res = client.post("/api/inspections", json={
        "registration_number": "TS09GET01",
        "model": "Hyundai Verna",
        "fuel_type": "Petrol",
        "location": "Inspection Bay 1",
    })
    insp_id = create_res.json()["inspection"]["inspection_id"]

    get_res = client.get(f"/api/inspections/{insp_id}")
    assert get_res.status_code == 200
    data = get_res.json()["inspection"]
    assert data["vehicle_number"] == "TS09GET01"
    assert data["vehicle_model"] == "Hyundai Verna"


def test_phase1_device_registration_and_heartbeat():
    res = client.post("/api/device/SEIK-PH1-DEV/heartbeat", json={
        "firmware_version": "1.0.2",
        "ip_address": "192.168.1.88"
    })
    assert res.status_code == 200
    assert res.json()["status"] == "ONLINE"

    # Query device info
    dev_res = client.get("/api/device/SEIK-PH1-DEV")
    assert dev_res.status_code == 200
    assert dev_res.json()["device"]["ip_address"] == "192.168.1.88"


def test_phase1_dashboard_stats():
    res = client.get("/api/dashboard/stats")
    assert res.status_code == 200
    stats = res.json()
    assert "total_inspections" in stats
    assert "connected_devices" in stats


# ============================================================
# PHASE 2: DEMO MODE END-TO-END TEST
# ============================================================

def test_phase2_demo_mode_end_to_end(monkeypatch):
    monkeypatch.setattr(settings, "DEMO_MODE", True)
    # 1. Create inspection
    create_res = client.post("/api/inspections", json={
        "registration_number": "TS09DEMO20",
        "owner_name": "Demo User",
        "model": "Maruti Suzuki Swift",
        "fuel_type": "Petrol",
        "location": "Hyderabad Campus",
        "operator_id": "OPR-DEMO",
        "mode": "DEMO"
    })
    assert create_res.status_code == 200
    insp_id = create_res.json()["inspection"]["inspection_id"]

    # 2. Run DEMO simulation (Generates 20 samples -> DB -> Processing -> Results)
    demo_res = client.post(f"/api/inspections/{insp_id}/demo-run")
    assert demo_res.status_code == 200
    demo_data = demo_res.json()
    assert demo_data["success"] is True
    assert demo_data["result"] in ["PROBABLE PASS", "RETEST REQUIRED", "PROBABLE FAIL"]
    assert 0 <= demo_data["score"] <= 100

    # 3. Generate ReportLab PDF
    report_res = client.post(f"/api/inspections/{insp_id}/report")
    assert report_res.status_code == 200
    report_data = report_res.json()
    assert report_data["success"] is True

    # 4. Download PDF file
    download_res = client.get(f"/api/inspections/{insp_id}/report/download")
    assert download_res.status_code == 200
    assert download_res.headers["content-type"] == "application/pdf"
    assert len(download_res.content) > 5000


# ============================================================
# PHASE 3: DATABASE INTEGRITY TESTING
# ============================================================

def test_phase3_database_foreign_keys_and_relations(monkeypatch):
    monkeypatch.setattr(settings, "DEMO_MODE", True)
    db: Session = SessionLocal()
    try:
        # Create inspection via service
        create_res = client.post("/api/inspections", json={
            "registration_number": "TS09DBTEST",
            "owner_name": "Database User",
            "model": "Tata Nexon EV",
            "fuel_type": "Electric",
            "location": "Database Test Bay",
            "mode": "DEMO"
        })
        insp_id = create_res.json()["inspection"]["inspection_id"]
        client.post(f"/api/inspections/{insp_id}/demo-run")
        client.post(f"/api/inspections/{insp_id}/report")

        # Query database tables directly
        db_insp = db.query(Inspection).filter(Inspection.inspection_id == insp_id).first()
        assert db_insp is not None
        assert db_insp.vehicle.registration_number == "TS09DBTEST"
        assert db_insp.device.device_id == "SEIK-001"
        assert len(db_insp.readings) == 40  # 20 samples x 2 sensors (MQ-7 & MQ-135)
        assert db_insp.inspection_result is not None
        assert db_insp.report is not None
        assert os.path.exists(db_insp.report.file_path)
    finally:
        db.close()


# ============================================================
# PHASE 5: REAL ESP32 API SIMULATION (WITHOUT HARDWARE)
# ============================================================

def test_phase5_real_esp32_device_http_flow():
    device_id = "SEIK-ESP32-HARDWARE"

    # 1. Heartbeat
    hb = client.post(f"/api/device/{device_id}/heartbeat", json={
        "firmware_version": "1.0.0",
        "ip_address": "192.168.1.120"
    })
    assert hb.status_code == 200

    # 2. Create inspection assigned to this physical device
    create_res = client.post("/api/inspections", json={
        "registration_number": "TS09ESP32HARD",
        "owner_name": "ESP32 Operator",
        "model": "Honda City 2022",
        "fuel_type": "Petrol",
        "location": "Hardware Inspection Bay",
        "device_id": device_id,
        "mode": "REAL"
    })
    assert create_res.status_code == 200
    insp_id = create_res.json()["inspection"]["inspection_id"]

    # 3. Start inspection
    start_res = client.post(f"/api/device/inspection/{insp_id}/start", json={
        "device_id": device_id,
        "mq7_baseline": 2.0,
        "mq135_baseline": 150.0,
    })
    assert start_res.status_code == 200

    # 4. Stream 20 real HTTP samples from simulated ESP32 client
    for sample_num in range(1, 21):
        sample_payload = {
            "device_id": device_id,
            "sample_number": sample_num,
            "readings": {
                "mq7": round(2.0 + (sample_num * 0.1), 1),
                "mq135": round(150 + (sample_num * 3), 1)
            }
        }
        s_res = client.post(f"/api/device/inspection/{insp_id}/sample", json=sample_payload)
        assert s_res.status_code == 200

    # 5. Complete inspection
    complete_res = client.post(f"/api/device/inspection/{insp_id}/complete")
    assert complete_res.status_code == 200
    data = complete_res.json()
    assert data["success"] is True
    assert data["result"] in ["PROBABLE PASS", "RETEST REQUIRED", "PROBABLE FAIL"]


# ============================================================
# PHASE 6: INVALID DATA & EDGE CASE HANDLING
# ============================================================

def test_phase6_invalid_payloads_and_error_responses():
    # 1. Non-existent inspection ID
    res = client.get("/api/inspections/INS-NONEXISTENT-999")
    assert res.status_code == 404

    # Create a valid inspection for testing device errors
    create_res = client.post("/api/inspections", json={
        "registration_number": "TS09ERRORS",
        "model": "Mahindra Thar",
        "fuel_type": "Diesel",
        "location": "Error Test Bay",
        "device_id": "SEIK-ERR-01"
    })
    insp_id = create_res.json()["inspection"]["inspection_id"]

    # 2. Wrong device ID mismatch
    wrong_dev_res = client.post(f"/api/device/inspection/{insp_id}/start", json={"device_id": "SEIK-WRONG-DEV"})
    assert wrong_dev_res.status_code == 400

    # A REAL inspection must provide its clean-air session baselines.
    missing_baseline_res = client.post(
        f"/api/device/inspection/{insp_id}/start",
        json={"device_id": "SEIK-ERR-01"},
    )
    assert missing_baseline_res.status_code == 400
    assert "require valid MQ-7 and MQ-135" in missing_baseline_res.json()["detail"]

    valid_start_res = client.post(
        f"/api/device/inspection/{insp_id}/start",
        json={
            "device_id": "SEIK-ERR-01",
            "mq7_baseline": 2.0,
            "mq135_baseline": 140.0,
        },
    )
    assert valid_start_res.status_code == 200

    # 3. Duplicate sample number
    client.post(f"/api/device/inspection/{insp_id}/sample", json={
        "device_id": "SEIK-ERR-01",
        "sample_number": 1,
        "readings": {"mq7": 2.5, "mq135": 160}
    })
    dup_res = client.post(f"/api/device/inspection/{insp_id}/sample", json={
        "device_id": "SEIK-ERR-01",
        "sample_number": 1,
        "readings": {"mq7": 2.5, "mq135": 160}
    })
    assert dup_res.status_code == 400
    assert "Duplicate sample number" in dup_res.json()["detail"]

    # 4. Negative sample number (Pydantic validation gt=0)
    neg_res = client.post(f"/api/device/inspection/{insp_id}/sample", json={
        "device_id": "SEIK-ERR-01",
        "sample_number": -5,
        "readings": {"mq7": 2.5, "mq135": 160}
    })
    assert neg_res.status_code == 422

    # Supply the remaining required samples, then complete the inspection.
    for sample_num in range(2, 21):
        client.post(f"/api/device/inspection/{insp_id}/sample", json={
            "device_id": "SEIK-ERR-01",
            "sample_number": sample_num,
            "readings": {"mq7": 2.5, "mq135": 160}
        })

    # Complete the inspection
    client.post(f"/api/device/inspection/{insp_id}/complete")

    # 5. Sending sample to completed inspection
    after_comp_res = client.post(f"/api/device/inspection/{insp_id}/sample", json={
        "device_id": "SEIK-ERR-01",
        "sample_number": 99,
        "readings": {"mq7": 2.5, "mq135": 160}
    })
    assert after_comp_res.status_code == 400
    assert "already completed" in after_comp_res.json()["detail"]


# ============================================================
# PHASE 7 & 8: PDF REPORT ENGINE & EDGE CASE TESTING
# ============================================================

def test_phase7_and_8_pdf_generation_edge_cases(monkeypatch):
    monkeypatch.setattr(settings, "DEMO_MODE", True)
    # Long vehicle name, long location, long owner name
    create_res = client.post("/api/inspections", json={
        "registration_number": "TS09LONGNAME123",
        "owner_name": "Dr. Venkata Ramanathan Swaminathan Superintending Inspector",
        "model": "Mercedes-Benz E-Class E220d Long Wheel Base Special Edition (2024)",
        "fuel_type": "Diesel",
        "location": "VNR VJIET Advanced Automotive Research Laboratory & Exhaust Testing Facility, Bachupally, Hyderabad",
        "operator_id": "OPR-SUPER-USER-9999",
        "mode": "DEMO"
    })
    assert create_res.status_code == 200
    insp_id = create_res.json()["inspection"]["inspection_id"]

    # Run demo simulation
    client.post(f"/api/inspections/{insp_id}/demo-run")

    # Generate PDF report using single-source locked generator
    rep_res = client.post(f"/api/inspections/{insp_id}/report")
    assert rep_res.status_code == 200

    # Download PDF
    pdf_res = client.get(f"/api/inspections/{insp_id}/report/download")
    assert pdf_res.status_code == 200
    assert pdf_res.headers["content-type"] == "application/pdf"
    assert len(pdf_res.content) > 5000
