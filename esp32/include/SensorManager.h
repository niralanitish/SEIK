#ifndef SENSOR_MANAGER_H
#define SENSOR_MANAGER_H

#include "MQ7Sensor.h"
#include "MQ135Sensor.h"

class SensorManager {
private:
    MQ7Sensor mq7;
    MQ135Sensor mq135;

public:
    SensorManager(uint8_t mq7Pin, uint8_t mq135Pin);
    void begin();
    float getMQ7Reading();
    float getMQ135Reading();
    bool isWarmupComplete(unsigned long startTimeMs, unsigned long warmupDurationMs);
};

#endif // SENSOR_MANAGER_H
