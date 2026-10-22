# ESP32 Firmware — Smart Vehicle Emission Inspection Kit (SEIK)

This directory contains the C++ firmware for the ESP32 microcontroller with MQ-7 and MQ-135 sensors.

## Architecture

- **`src/main.cpp`**: Entry point, Wi-Fi connectivity, HTTP REST API dispatcher, heartbeat loop.
- **`include/SensorManager.h` & `src/SensorManager.cpp`**: High-level sensor abstraction layer.
- **`include/MQ7Sensor.h` & `src/MQ7Sensor.cpp`**: MQ-7 Carbon Monoxide sensor module.
- **`include/MQ135Sensor.h` & `src/MQ135Sensor.cpp`**: MQ-135 Air Quality/Gas sensor module.
- **`config/config.h`**: Wi-Fi credentials, backend URL, pin numbers, and sampling parameters.

## Hardware Connections

| Sensor | ESP32 Pin | Power |
| :--- | :--- | :--- |
| MQ-7 (CO) Analog Output | GPIO 34 (ADC1_CH6) | 5V VCC, GND |
| MQ-135 (Air Quality) Analog Output | GPIO 35 (ADC1_CH7) | 5V VCC, GND |

## How to Build & Flash

1. Open this directory (`esp32/`) in **PlatformIO** (VS Code extension) or Arduino IDE.
2. Ensure required libraries are installed:
   - `WiFi` (Built-in)
   - `HTTPClient` (Built-in)
   - `ArduinoJson` (v6.x)
3. Edit `config/config.h` with your Wi-Fi SSID, Password, and Backend URL.
4. Flash to ESP32 board via USB.
