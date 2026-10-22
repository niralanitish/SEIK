
from flask import Flask, render_template, request, jsonify, send_file
from pathlib import Path
from datetime import datetime
import json
import uuid
import subprocess
import sys

from generate_report import generate_report

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
REPORT_DIR = BASE_DIR / "reports"
DATA_DIR.mkdir(exist_ok=True)
REPORT_DIR.mkdir(exist_ok=True)

INSPECTIONS_FILE = DATA_DIR / "inspections.json"


def load_inspections():
    if not INSPECTIONS_FILE.exists():
        return []
    try:
        return json.loads(INSPECTIONS_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def save_inspections(items):
    INSPECTIONS_FILE.write_text(
        json.dumps(items, indent=2, ensure_ascii=False),
        encoding="utf-8"
    )


def new_inspection_id():
    return "INS-" + datetime.now().strftime("%Y%m%d") + "-" + uuid.uuid4().hex[:5].upper()


@app.get("/")
def index():
    return render_template("index.html")


@app.post("/api/inspections")
def create_inspection():
    payload = request.get_json(silent=True) or {}

    required = ["vehicle_number", "vehicle_model", "fuel_type", "location"]
    missing = [x for x in required if not str(payload.get(x, "")).strip()]

    if missing:
        return jsonify({
            "success": False,
            "message": "Please fill all required fields.",
            "missing": missing
        }), 400

    inspection_id = new_inspection_id()
    now = datetime.now()

    record = {
        "inspection_id": inspection_id,
        "date_time": now.strftime("%d-%b-%Y %I:%M %p"),
        "customer_name": str(payload.get("customer_name", "")).strip(),
        "vehicle_number": str(payload["vehicle_number"]).strip().upper(),
        "vehicle_model": str(payload["vehicle_model"]).strip(),
        "fuel_type": str(payload["fuel_type"]).strip(),
        "location": str(payload["location"]).strip(),
        "operator_id": str(payload.get("operator_id", "")).strip() or "OPR-001",
        "device_id": "SEIK-001",
        "status": "READY_FOR_INSPECTION",
        "created_at": now.isoformat(timespec="seconds"),
    }

    items = load_inspections()
    items.append(record)
    save_inspections(items)

    return jsonify({
        "success": True,
        "inspection": record
    })


@app.get("/api/inspections/<inspection_id>")
def get_inspection(inspection_id):
    for item in load_inspections():
        if item["inspection_id"] == inspection_id:
            return jsonify({"success": True, "inspection": item})
    return jsonify({"success": False, "message": "Inspection not found"}), 404


@app.post("/api/inspections/<inspection_id>/demo-complete")
def demo_complete(inspection_id):
    """Temporary software-only endpoint.
    It simulates sensor readings until the ESP32 is available.
    Replace this with the real ESP32 sensor API later.
    """
    items = load_inspections()
    target = next((x for x in items if x["inspection_id"] == inspection_id), None)

    if not target:
        return jsonify({"success": False, "message": "Inspection not found"}), 404

    # Demo readings only — clearly marked as prototype data.
    readings = [
        3.1, 3.3, 3.6, 3.9, 4.1, 4.6, 4.2, 3.9, 3.7, 3.8,
        4.0, 4.3, 4.4, 4.1, 3.9, 3.8, 3.7, 3.6, 3.9, 4.0
    ]

    target.update({
        "status": "COMPLETED",
        "emission_score": 42,
        "result": "PROBABLE FAIL",
        "confidence": "87%",
        "inspection_duration": "3 min 42 sec",
        "sample_count": len(readings),
        "prototype_sensor_data": True,
        "sensors": [
            {
                "parameter": "CO (MQ-7)",
                "avg": 3.8,
                "min": 3.1,
                "max": 4.6,
                "unit": "%vol",
                "status": "High"
            },
            {
                "parameter": "Air Quality Index (MQ-135)",
                "avg": 210,
                "min": 180,
                "max": 245,
                "unit": "AQI",
                "status": "Elevated"
            }
        ],
        "sample_summary": {
            "total_samples": len(readings),
            "average": 3.8,
            "minimum": 3.1,
            "maximum": 4.6,
            "stability": "87%"
        },
        "readings_series": readings,
        "possible_causes": [
            {"cause": "Air Filter", "indication": 75},
            {"cause": "Fuel Injector", "indication": 60},
            {"cause": "Oxygen Sensor", "indication": 45}
        ],
        "recommendations": [
            "Inspect and clean/replace the air filter.",
            "Inspect the fuel injection system for irregular spray pattern.",
            "Repeat the emission test after servicing, if required.",
            "Perform detailed vehicle diagnostics if abnormal readings persist."
        ]
    })

    save_inspections(items)
    return jsonify({"success": True, "inspection": target})


@app.post("/api/inspections/<inspection_id>/report")
def generate_pdf(inspection_id):
    items = load_inspections()
    target = next((x for x in items if x["inspection_id"] == inspection_id), None)

    if not target:
        return jsonify({"success": False, "message": "Inspection not found"}), 404

    if target.get("status") != "COMPLETED":
        return jsonify({
            "success": False,
            "message": "Complete the inspection before generating the report."
        }), 400

    # Adapt the web form data to the PDF generator's schema.
    pdf_data = {
        "inspection_id": target["inspection_id"],
        "date_time": target["date_time"],
        "vehicle_number": target["vehicle_number"],
        "vehicle_model": target["vehicle_model"],
        "fuel_type": target["fuel_type"],
        "operator_id": target["operator_id"],
        "sample_count": target.get("sample_count", 0),
        "location": target["location"],
        "device_id": target["device_id"],
        "emission_score": target.get("emission_score", 0),
        "result": target.get("result", "RETEST REQUIRED"),
        "confidence": target.get("confidence", "--"),
        "inspection_duration": target.get("inspection_duration", "--"),
        "sensors": target.get("sensors", []),
        "sample_summary": target.get("sample_summary", {}),
        "readings_series": target.get("readings_series", []),
        "possible_causes": target.get("possible_causes", []),
        "recommendations": target.get("recommendations", [])
    }

    output = REPORT_DIR / f"{inspection_id}.pdf"
    generate_report(pdf_data, str(output))

    return jsonify({
        "success": True,
        "download_url": f"/reports/{inspection_id}.pdf"
    })


@app.get("/reports/<inspection_id>.pdf")
def report(inspection_id):
    path = REPORT_DIR / f"{inspection_id}.pdf"
    if not path.exists():
        return jsonify({"success": False, "message": "Report not generated yet."}), 404
    return send_file(path, as_attachment=True, download_name=f"{inspection_id}.pdf")


if __name__ == "__main__":
    print("SEIK Inspection App running at http://127.0.0.1:5000")
    app.run(host="0.0.0.0", port=5000, debug=True)
