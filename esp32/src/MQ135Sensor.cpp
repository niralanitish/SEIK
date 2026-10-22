#include "MQ135Sensor.h"

MQ135Sensor::MQ135Sensor(uint8_t analogPin) : pin(analogPin), ready(false) {}

void MQ135Sensor::begin() {
    pinMode(pin, INPUT);
    ready = true;
}

float MQ135Sensor::readRaw() {
    return (float)analogRead(pin);
}

float MQ135Sensor::readAQI() {
    float raw = readRaw();
    // Convert 12-bit ESP32 ADC (0-4095) to approximate AQI index
    float aqi = (raw / 4095.0) * 300.0 + 50.0;
    return round(aqi * 10.0) / 10.0;
}

bool MQ135Sensor::isReady() {
    return ready;
}

const char* MQ135Sensor::getSensorName() {
    return "mq135";
}
