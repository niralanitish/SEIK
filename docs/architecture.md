# Architecture — Smart Vehicle Emission Inspection Kit (SEIK)

## Overview

The **Smart Vehicle Emission Inspection Kit (SEIK)** is a portable prototype system designed to assist with vehicle exhaust emission inspection using gas sensors (MQ-7 and MQ-135), IoT communication, FastAPI backend processing, and automated ReportLab PDF report generation.

## Unified Architecture Diagram

```
                       INSPECTOR / OPERATOR
                                 |
                                 v
                       REACT FRONTEND DASHBOARD
                                 |
                                 v
                         FASTAPI BACKEND
                                 |
             +-------------------+-------------------+
             |                                       |
             v                                       v
      SQLITE DATABASE                     ESP32 HARDWARE / DEMO SENSOR
  (Vehicles, Inspections,                            |
   Sensor Readings, Reports)                         v
                                               MQ-7 / MQ-135
                                                     |
                                                     v
                                              MULTIPLE SAMPLES (20x)
                                                     |
                                                     v
                                              BACKEND REST API
                                                     |
                                                     v
                                          EMISSION PROCESSOR ENGINE
                                                     |
                         +---------------------------+---------------------------+
                         |                                                       |
                         v                                                       v
                   EMISSION RESULT / SCORE                               SINGLE SOURCE PDF REPORT
                 (Pass / Retest / Fail)                                (generate_report.py)
```

## Key Architectural Principles

1. **One Unified Codebase**: Supports both **DEMO MODE** (software simulation) and **REAL ESP32 HARDWARE MODE** without separate repositories or duplicated logic.
2. **Same Processing Pipeline**: Demo mode simulated samples pass through the exact same backend ingestion, processing, database, and ReportLab PDF generator as real physical hardware requests.
3. **Single Source PDF Generator**: `backend/app/pdf/generate_report.py` is the single source of truth for PDF generation. Its visual design, fonts, colors, layout, and disclaimer text are strictly locked.
4. **Non-Statutory Disclaimer**: Clear disclaimers clarify that all values and emission scores are model-based prototype indications for assistance and do not constitute official statutory PUC certificates.
