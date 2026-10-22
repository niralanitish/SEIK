#ifndef CONFIG_H
#define CONFIG_H

// Wi-Fi Credentials
#define WIFI_SSID "SEIK_Inspection_WiFi"
#define WIFI_PASSWORD "SEIK2026Pass"

// Backend Server API URL
#define BACKEND_BASE_URL "http://192.168.1.100:8000"

// Hardware Pin Definitions
#define MQ7_ANALOG_PIN 34
#define MQ135_ANALOG_PIN 35

// Sampling Parameters
#define DEVICE_ID "SEIK-001"
#define TOTAL_SAMPLES 20
#define SAMPLE_INTERVAL_MS 1000
#define SENSOR_WARMUP_MS 60000

#endif // CONFIG_H
