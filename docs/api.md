# API Specification — Smart Vehicle Emission Inspection Kit (SEIK)

## Base URL

`http://localhost:8000/api`

---

## 1. Device Endpoints

### Start Inspection Session
- **POST** `/device/inspection/{inspection_id}/start`
- **Body**:
  ```json
  { "device_id": "SEIK-001" }
  ```

### Submit Sensor Sample
- **POST** `/device/inspection/{inspection_id}/sample`
- **Body**:
  ```json
  {
    "device_id": "SEIK-001",
    "sample_number": 1,
    "readings": {
      "mq7": 3.4,
      "mq135": 192
    }
  }
  ```

### Complete Inspection Session
- **POST** `/device/inspection/{inspection_id}/complete`

### Device Heartbeat
- **POST** `/device/{device_id}/heartbeat`
- **Body**:
  ```json
  {
    "firmware_version": "1.0.0",
    "ip_address": "192.168.1.10"
  }
  ```

### Get Device Information
- **GET** `/device/{device_id}`

---

## 2. Inspection Endpoints

### Create Inspection
- **POST** `/inspections`
- **Body**:
  ```json
  {
    "registration_number": "TS09AB1234",
    "owner_name": "Rajesh Kumar",
    "model": "Maruti Suzuki Swift (2018)",
    "fuel_type": "Petrol",
    "location": "Secunderabad Test Centre",
    "operator_id": "OPR-001",
    "mode": "DEMO"
  }
  ```

### Get Inspection List (History)
- **GET** `/inspections?reg_number=TS09&result=PROBABLE%20PASS`

### Get Inspection Details
- **GET** `/inspections/{inspection_id}`

### Run Demo Inspection Simulation
- **POST** `/inspections/{inspection_id}/demo-run`

### Generate PDF Report
- **POST** `/inspections/{inspection_id}/report`

### Download PDF Report
- **GET** `/inspections/{inspection_id}/report/download`

---

## 3. Dashboard Endpoints

### Get Dashboard Statistics
- **GET** `/dashboard/stats`
