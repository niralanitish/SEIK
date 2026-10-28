import os
import sys
import pytest
from pathlib import Path
from fastapi.testclient import TestClient

# Ensure root workspace is in sys.path
root_path = Path(__file__).resolve().parent.parent.parent
if str(root_path) not in sys.path:
    sys.path.insert(0, str(root_path))

from backend.app.main import app
from backend.app.core.database import Base, engine, SessionLocal
from backend.app.core.config import settings
from backend.app.models.domain import Report

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "Smart Vehicle Emission Inspection Kit" in data["app"]


def test_dashboard_stats():
    response = client.get("/api/dashboard/stats")
    assert response.status_code == 200
    data = response.json()
    assert "total_inspections" in data
    assert "connected_devices" in data


def test_create_and_run_demo_inspection(monkeypatch):
    monkeypatch.setattr(settings, "DEMO_MODE", True)
    # 1. Create inspection
    payload = {
        "registration_number": "TS09TEST01",
        "owner_name": "Test Owner",
        "model": "Honda City 2021",
        "fuel_type": "Petrol",
        "location": "VNR VJIET Test Bay",
        "operator_id": "OPR-TEST",
        "mode": "DEMO"
    }
    resp = client.post("/api/inspections", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is True
    inspection_id = data["inspection"]["inspection_id"]

    # 2. Run DEMO simulation
    demo_resp = client.post(f"/api/inspections/{inspection_id}/demo-run")
    assert demo_resp.status_code == 200
    demo_data = demo_resp.json()
    assert demo_data["success"] is True
    assert demo_data["result"] in ["PROBABLE PASS", "RETEST REQUIRED", "PROBABLE FAIL"]

    # 3. Generate PDF Report
    report_resp = client.post(f"/api/inspections/{inspection_id}/report")
    assert report_resp.status_code == 200
    report_data = report_resp.json()
    assert report_data["success"] is True
    assert "download_url" in report_data

    # Simulate Render discarding an ephemeral generated file. The API should
    # recreate it from the persistent inspection data on download.
    with SessionLocal() as db:
        report = db.query(Report).filter(Report.inspection_id == inspection_id).one()
        Path(report.file_path).unlink()

    # 4. Download regenerated PDF
    dl_resp = client.get(f"/api/inspections/{inspection_id}/report/download")
    assert dl_resp.status_code == 200
    assert dl_resp.headers["content-type"] == "application/pdf"
    assert len(dl_resp.content) > 1000


def test_esp32_device_flow():
    # 1. Heartbeat
    hb_resp = client.post("/api/device/SEIK-TEST-01/heartbeat", json={"firmware_version": "1.0.0", "ip_address": "192.168.1.50"})
    assert hb_resp.status_code == 200

    # 2. Create inspection for this device
    payload = {
        "registration_number": "TS09ESP32",
        "owner_name": "Hardware Test",
        "model": "Hyundai i20",
        "fuel_type": "Petrol",
        "location": "Hardware Test Bay",
        "device_id": "SEIK-TEST-01",
        "mode": "REAL"
    }
    insp_resp = client.post("/api/inspections", json=payload)
    assert insp_resp.status_code == 200
    inspection_id = insp_resp.json()["inspection"]["inspection_id"]

    # 3. Start inspection
    start_resp = client.post(f"/api/device/inspection/{inspection_id}/start", json={
        "device_id": "SEIK-TEST-01",
        "mq7_baseline": 2.0,
        "mq135_baseline": 140.0,
    })
    assert start_resp.status_code == 200

    # 4. Send 20 samples from device
    for s_num in range(1, 21):
        sample_payload = {
            "device_id": "SEIK-TEST-01",
            "sample_number": s_num,
            "readings": {"mq7": 2.1 + (s_num * 0.05), "mq135": 140 + (s_num * 2)}
        }
        s_resp = client.post(f"/api/device/inspection/{inspection_id}/sample", json=sample_payload)
        assert s_resp.status_code == 200

    # 5. Complete inspection
    comp_resp = client.post(f"/api/device/inspection/{inspection_id}/complete")
    assert comp_resp.status_code == 200
    assert comp_resp.json()["result"] is not None
