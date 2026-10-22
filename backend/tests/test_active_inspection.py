from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from backend.app.core.database import Base, get_db
from backend.app.main import app
from backend.app.models.domain import Device, Inspection, Vehicle


@pytest.fixture()
def active_inspection_test_context():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    testing_session = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=engine,
    )
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = testing_session()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    try:
        yield TestClient(app), testing_session
    finally:
        app.dependency_overrides.pop(get_db, None)
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


def add_inspection(
    testing_session,
    inspection_id,
    *,
    device_id="SEIK-ACTIVE-TEST",
    status="READY",
    mode="REAL",
    created_at=None,
):
    created_at = created_at or datetime.now()

    with testing_session() as db:
        device = db.query(Device).filter_by(device_id=device_id).first()
        if device is None:
            device = Device(device_id=device_id)
            db.add(device)

        vehicle = Vehicle(
            registration_number=f"REG-{inspection_id}",
            model="Active Lookup Test Vehicle",
            fuel_type="Petrol",
        )
        db.add(vehicle)
        db.flush()

        db.add(
            Inspection(
                inspection_id=inspection_id,
                vehicle_id=vehicle.id,
                device_id=device_id,
                location="Active Lookup Test Bay",
                status=status,
                mode=mode,
                created_at=created_at,
            )
        )
        db.commit()


def get_active(client, device_id="SEIK-ACTIVE-TEST"):
    response = client.get(
        f"/api/device/{device_id}/inspection/active"
    )
    assert response.status_code == 200
    return response.json()


def test_active_lookup_returns_null_without_ready_inspection(
    active_inspection_test_context,
):
    client, _ = active_inspection_test_context

    assert get_active(client) == {
        "success": True,
        "inspection": None,
    }


def test_active_lookup_returns_fresh_ready_real_inspection(
    active_inspection_test_context,
):
    client, testing_session = active_inspection_test_context
    add_inspection(testing_session, "INS-FRESH")

    inspection = get_active(client)["inspection"]

    assert inspection["inspection_id"] == "INS-FRESH"
    assert inspection["device_id"] == "SEIK-ACTIVE-TEST"
    assert inspection["status"] == "READY"
    assert inspection["mode"] == "REAL"


def test_active_lookup_ignores_ready_inspection_older_than_15_minutes(
    active_inspection_test_context,
):
    client, testing_session = active_inspection_test_context
    add_inspection(
        testing_session,
        "INS-STALE",
        created_at=datetime.now() - timedelta(minutes=15),
    )

    assert get_active(client)["inspection"] is None

    with testing_session() as db:
        stale = db.query(Inspection).filter_by(
            inspection_id="INS-STALE"
        ).one()
        assert stale.status == "READY"


def test_active_lookup_returns_newest_fresh_ready_inspection(
    active_inspection_test_context,
):
    client, testing_session = active_inspection_test_context
    now = datetime.now()
    add_inspection(
        testing_session,
        "INS-OLDER-FRESH",
        created_at=now - timedelta(minutes=5),
    )
    add_inspection(
        testing_session,
        "INS-NEWEST-FRESH",
        created_at=now - timedelta(minutes=1),
    )
    add_inspection(
        testing_session,
        "INS-NEWEST-STALE",
        created_at=now - timedelta(minutes=15),
    )

    inspection = get_active(client)["inspection"]

    assert inspection["inspection_id"] == "INS-NEWEST-FRESH"


@pytest.mark.parametrize(
    ("inspection_id", "status", "mode"),
    [
        ("INS-DEMO", "READY", "DEMO"),
        ("INS-COMPLETED", "COMPLETED", "REAL"),
        ("INS-REPORT", "REPORT_GENERATED", "REAL"),
        ("INS-RUNNING", "RUNNING", "REAL"),
    ],
)
def test_active_lookup_ignores_ineligible_inspections(
    active_inspection_test_context,
    inspection_id,
    status,
    mode,
):
    client, testing_session = active_inspection_test_context
    add_inspection(
        testing_session,
        inspection_id,
        status=status,
        mode=mode,
    )

    assert get_active(client)["inspection"] is None
