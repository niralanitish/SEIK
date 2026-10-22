#include "SensorManager.h"

SensorManager::SensorManager(uint8_t mq7Pin, uint8_t mq135Pin)
    : mq7(mq7Pin), mq135(mq135Pin) {}

void SensorManager::begin() {
    mq7.begin();
    mq135.begin();
}

float SensorManager::getMQ7Reading() {
    return mq7.readPPM();
}

float SensorManager::getMQ135Reading() {
    return mq135.readAQI();
}

bool SensorManager::isWarmupComplete(unsigned long startTimeMs, unsigned long warmupDurationMs) {
    return (millis() - startTimeMs) >= warmupDurationMs;
}
