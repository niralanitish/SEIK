#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "../config/config.h"
#include "SensorManager.h"

SensorManager sensors(MQ7_ANALOG_PIN, MQ135_ANALOG_PIN);

String currentInspectionId = "";
bool isInspectionActive = false;
int currentSampleNumber = 0;
unsigned long lastSampleTime = 0;
unsigned long heartbeatTimer = 0;

void connectWiFi() {
    Serial.print("Connecting to Wi-Fi: ");
    Serial.println(WIFI_SSID);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.println("\nWi-Fi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
}

void sendHeartbeat() {
    if (WiFi.status() != WL_CONNECTED) return;

    HTTPClient http;
    String url = String(BACKEND_BASE_URL) + "/api/device/" + String(DEVICE_ID) + "/heartbeat";
    http.begin(url);
    http.addHeader("Content-Type", "application/json");

    StaticJsonDocument<200> doc;
    doc["firmware_version"] = "1.0.0";
    doc["ip_address"] = WiFi.localIP().toString();

    String requestBody;
    serializeJson(doc, requestBody);

    int httpCode = http.POST(requestBody);
    if (httpCode > 0) {
        Serial.printf("[HEARTBEAT] OK code %d\n", httpCode);
    } else {
        Serial.printf("[HEARTBEAT] Failed: %s\n", http.errorToString(httpCode).c_str());
    }
    http.end();
}

void sendSample(int sampleNum, float mq7Val, float mq135Val) {
    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("[SAMPLE] Wi-Fi Disconnected! Skipping send...");
        return;
    }

    HTTPClient http;
    String url = String(BACKEND_BASE_URL) + "/api/device/inspection/" + currentInspectionId + "/sample";
    http.begin(url);
    http.addHeader("Content-Type", "application/json");

    StaticJsonDocument<300> doc;
    doc["device_id"] = DEVICE_ID;
    doc["sample_number"] = sampleNum;

    JsonObject readings = doc.createNestedObject("readings");
    readings["mq7"] = mq7Val;
    readings["mq135"] = mq135Val;

    String requestBody;
    serializeJson(doc, requestBody);

    int httpCode = http.POST(requestBody);
    Serial.printf("[SAMPLE %d/%d] POST code: %d\n", sampleNum, TOTAL_SAMPLES, httpCode);
    http.end();
}

void completeInspection() {
    if (WiFi.status() != WL_CONNECTED) return;

    HTTPClient http;
    String url = String(BACKEND_BASE_URL) + "/api/device/inspection/" + currentInspectionId + "/complete";
    http.begin(url);
    http.addHeader("Content-Type", "application/json");

    int httpCode = http.POST("{}");
    Serial.printf("[COMPLETE] Finished inspection %s (code %d)\n", currentInspectionId.c_str(), httpCode);
    http.end();

    isInspectionActive = false;
    currentInspectionId = "";
    currentSampleNumber = 0;
}

void setup() {
    Serial.begin(115200);
    delay(1000);
    Serial.println("==================================================");
    Serial.println("   SMART VEHICLE EMISSION INSPECTION KIT ESP32   ");
    Serial.println("==================================================");

    sensors.begin();
    connectWiFi();
    sendHeartbeat();
}

void loop() {
    // Send heartbeat every 30 seconds
    if (millis() - heartbeatTimer > 30000) {
        heartbeatTimer = millis();
        sendHeartbeat();
    }

    // Active inspection sampling loop
    if (isInspectionActive) {
        if (millis() - lastSampleTime >= SAMPLE_INTERVAL_MS) {
            lastSampleTime = millis();
            currentSampleNumber++;

            float mq7Val = sensors.getMQ7Reading();
            float mq135Val = sensors.getMQ135Reading();

            sendSample(currentSampleNumber, mq7Val, mq135Val);

            if (currentSampleNumber >= TOTAL_SAMPLES) {
                completeInspection();
            }
        }
    }
}
