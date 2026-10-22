# Smart Vehicle Emission Inspection Kit (SEIK)

## Overview

**Smart Vehicle Emission Inspection Kit (SEIK)** is a prototype vehicle emission inspection system that uses ESP32-based gas sensors to collect emission-related sensor readings and sends the data to a FastAPI backend for validation, storage, processing, result classification, and report generation.

### System Components

- ESP32 DevKit
- MQ-7 Gas Sensor
- MQ-135 Gas Sensor
- SSD1306 OLED Display
- Wi-Fi Communication
- FastAPI Backend
- Database
- React + Vite Frontend
- PDF Report Generation
- Prototype QR Code
- 20-Sample Inspection Workflow

---

## Project Structure

```text
SEIK_Inspection_App_Step1/
│
├── backend/
│   └── app/
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
├── .venv/
│
└── README.md
```

---

# Requirements

Make sure the following are installed:

- Python 3.x
- Node.js
- npm
- ESP32 Arduino IDE environment
- PostgreSQL / configured database

---

# Backend Setup

## 1. Open the Project Directory

```cmd
cd "C:\Users\nnira\OneDrive\Desktop\major project\SEIK_Inspection_App_Step1"
```

## 2. Create Virtual Environment

```cmd
python -m venv .venv
```

## 3. Activate Virtual Environment

### Windows PowerShell

```powershell
.\.venv\Scripts\Activate.ps1
```

### Windows Command Prompt

```cmd
.venv\Scripts\activate
```

## 4. Install Backend Dependencies

```cmd
pip install -r requirements.txt
```

## 5. Start Backend Server

```cmd
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```

Backend API documentation:

```text
http://<YOUR-PC-IP>:8000/docs
```

Example:

```text
http://192.168.1.9:8000/docs
```

---

# Frontend Setup

Open a **second terminal**.

## 1. Navigate to Frontend

```cmd
cd "C:\Users\nnira\OneDrive\Desktop\major project\SEIK_Inspection_App_Step1\frontend"
```

## 2. Install Dependencies

```cmd
npm install
```

## 3. Start Frontend

```cmd
npm run dev
```

Frontend:

```text
http://localhost:3000
```

---

# Frontend API Configuration

The frontend communicates with the FastAPI backend using the computer's local IPv4 address.

File:

```text
frontend/src/services/api.ts
```

Set:

```typescript
export const API_BASE_URL = 'http://<YOUR-PC-IP>:8000';
```

Example:

```typescript
export const API_BASE_URL = 'http://192.168.1.9:8000';
```

> **Important:** The local IPv4 address may change when switching between Wi-Fi networks or mobile hotspots.

---

# Find the Current PC IP

Run:

```cmd
ipconfig
```

Find:

```text
Wireless LAN adapter Wi-Fi
```

Then find:

```text
IPv4 Address
```

Example:

```text
IPv4 Address. . . . . . . . . . . : 192.168.1.9
```

Use this address wherever `<YOUR-PC-IP>` is required.

---

# ESP32 Configuration

The ESP32 communicates with the FastAPI backend using the computer's local IP address.

Backend URL in the ESP32 firmware:

```text
http://<YOUR-PC-IP>:8000
```

Example:

```text
http://192.168.1.9:8000
```

The ESP32 and the computer running the backend must be connected to the **same local network** during testing.

---

# Complete System Startup

## Terminal 1 — Backend

```cmd
cd "C:\Users\nnira\OneDrive\Desktop\major project\SEIK_Inspection_App_Step1"
.venv\Scripts\activate
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```

## Terminal 2 — Frontend

```cmd
cd "C:\Users\nnira\OneDrive\Desktop\major project\SEIK_Inspection_App_Step1\frontend"
npm run dev
```

## Browser

```text
http://localhost:3000
```

## Backend Documentation

```text
http://<YOUR-PC-IP>:8000/docs
```

---

# Inspection Workflow

```text
Operator
   |
   v
React Frontend
   |
   | Create Inspection
   v
FastAPI Backend
   |
   | Generate Inspection ID
   v
ESP32
   |
   | Fetch Active Inspection
   v
Start Inspection
   |
   v
MQ-7 + MQ-135
   |
   | Collect 20 Samples
   v
FastAPI Backend
   |
   | Validate + Store Samples
   v
Statistical Processing
   |
   | Average
   | Minimum
   | Maximum
   | Range
   | Stability / Confidence
   v
Result Classification
   |
   +----> OLED PASS / FAIL
   |
   +----> Frontend Result
   |
   +----> PDF Inspection Report
```

---

# Main Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Get dashboard statistics |
| POST | `/api/inspections` | Create a new inspection |
| GET | `/api/inspections` | List inspections |
| GET | `/api/inspections/{inspection_id}` | Get inspection details |
| POST | `/api/inspections/{inspection_id}/demo-run` | Run demo inspection |
| POST | `/api/inspections/{inspection_id}/report` | Generate inspection report |
| GET | `/api/inspections/{inspection_id}/report/download` | Download inspection report |
| GET | `/api/device/{device_id}/inspection/active` | Get active device inspection |
| POST | `/api/device/{device_id}/heartbeat` | Send device heartbeat |
| POST | `/api/device/inspection/{inspection_id}/start` | Start inspection |
| POST | `/api/device/inspection/{inspection_id}/sample` | Submit sensor sample |
| POST | `/api/device/inspection/{inspection_id}/complete` | Complete inspection |

---

# Network Configuration

SEIK currently operates over a local network.

```text
                 Local Network
                      |
          +-----------+-----------+
          |                       |
          v                       v
   +--------------+        +--------------+
   |   Computer   |        |    ESP32     |
   |              |        |              |
   | FastAPI      |<------>| MQ-7         |
   | React        |        | MQ-135       |
   | Database     |        | OLED         |
   +--------------+        +--------------+
```

## When Changing Networks

For example:

```text
Home Wi-Fi
```

to:

```text
Mobile Hotspot
```

the computer may receive a different IPv4 address.

After changing networks:

1. Run:

```cmd
ipconfig
```

2. Find the new **IPv4 Address**.
3. Update the IP in:

```text
frontend/src/services/api.ts
```

4. Update the backend IP in the ESP32 firmware.
5. Restart the required services.

---

# Quick Start

Once all dependencies are installed:

### Backend

```cmd
cd "C:\Users\nnira\OneDrive\Desktop\major project\SEIK_Inspection_App_Step1"
.venv\Scripts\activate
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```

### Frontend

```cmd
cd "C:\Users\nnira\OneDrive\Desktop\major project\SEIK_Inspection_App_Step1\frontend"
npm run dev
```

### Frontend URL

```text
http://localhost:3000
```

### Backend Documentation

```text
http://<YOUR-PC-IP>:8000/docs
```

---

# Important Notes

- The backend must be running before starting an inspection.
- The frontend must use the current PC IPv4 address for the backend API.
- The ESP32 and PC must be connected to the same network during local testing.
- If the network changes, check the new IP using `ipconfig`.
- Update the IP address in both the frontend API configuration and ESP32 firmware when required.
- The ESP32 inspection workflow collects **20 sensor samples** before completing the inspection.
- MQ-series sensor readings are treated as prototype/raw sensor measurements unless proper calibration is performed.
- The backend generates inspection results and PDF reports after inspection completion.

---

# Prototype Disclaimer

SEIK is a **prototype vehicle emission inspection and monitoring system**.

The MQ-series sensors are used for prototype-level emission-related sensing and are not assumed to provide regulatory-grade measurements without appropriate calibration, validation, and certification.

The system should therefore **not be represented as an officially certified Pollution Under Control (PUC) replacement** without the required regulatory validation and approval.
