# ESP32 Integration & Testing — SEIK

## Hardware Specification

- **Microcontroller**: ESP32 Dev Module
- **Sensors**:
  - MQ-7 (Carbon Monoxide) -> Analog Pin GPIO 34
  - MQ-135 (Air Quality Index) -> Analog Pin GPIO 35
- **Communication**: Wi-Fi 802.11 b/g/n, HTTP REST API (POST JSON)

## Calibration & Warm-Up Note

MQ-series gas sensors require a warm-up stabilization phase before gas measurement. The firmware includes a configurable `SENSOR_WARMUP_MS` delay and displays warm-up status to the operator before sample collection begins.

## Test Verification

Execute full system integration tests via pytest:

```bash
pytest backend/tests
```
