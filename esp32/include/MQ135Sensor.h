#ifndef MQ135_SENSOR_H
#define MQ135_SENSOR_H

#include <Arduino.h>

class MQ135Sensor {
private:
    uint8_t pin;
    bool ready;

public:
    MQ135Sensor(uint8_t analogPin);
    void begin();
    float readRaw();
    float readAQI();
    bool isReady();
    const char* getSensorName();
};

#endif // MQ135_SENSOR_H
