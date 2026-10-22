#ifndef MQ7_SENSOR_H
#define MQ7_SENSOR_H

#include <Arduino.h>

class MQ7Sensor {
private:
    uint8_t pin;
    bool ready;
    float calibrationR0;

public:
    MQ7Sensor(uint8_t analogPin);
    void begin();
    float readRaw();
    float readPPM();
    bool isReady();
    const char* getSensorName();
};

#endif // MQ7_SENSOR_H
