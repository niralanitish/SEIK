#include "MQ7Sensor.h"

MQ7Sensor::MQ7Sensor(uint8_t analogPin) : pin(analogPin), ready(false), calibrationR0(10.0) {}

void MQ7Sensor::begin() {
    pinMode(pin, INPUT);
    ready = true;
}

float MQ7Sensor::readRaw() {
    return (float)analogRead(pin);
}

float MQ7Sensor::readPPM() {
    float raw = readRaw();
    // Convert 12-bit ESP32 ADC (0-4095) to approximate %vol estimation
    float voltage = (raw / 4095.0) * 3.3;
    float approx_vol = (voltage / 3.3) * 5.0; // Scaled prototype estimate
    return round(approx_vol * 10.0) / 10.0;
}

bool MQ7Sensor::isReady() {
    return ready;
}

const char* MQ7Sensor::getSensorName() {
    return "mq7";
}
