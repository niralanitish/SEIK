#include <WiFi.h>
#include <WebServer.h>
#include <DNSServer.h>
#include <Preferences.h>
#include <HTTPClient.h>
#include <qrcode.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// ==================================================
// OLED
// ==================================================

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64

#define OLED_RESET -1
#define OLED_ADDR 0x3C

Adafruit_SSD1306 display(
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  &Wire,
  OLED_RESET
);

// ==================================================
// WIFI
// ==================================================

const char* SETUP_AP_SSID = "SEIK-Setup";
const char* SETUP_PORTAL_URL = "http://192.168.4.1";
const char* WIFI_PREF_NAMESPACE = "seik-wifi";
const unsigned long WIFI_CONNECT_TIMEOUT = 20000;
const unsigned long WIFI_RETRY_DELAY = 2500;
const int SAVED_WIFI_ATTEMPTS = 2;

WebServer setupServer(80);
DNSServer setupDnsServer;
Preferences wifiPreferences;

bool credentialsSaved = false;
bool setupRoutesConfigured = false;

// ==================================================
// BACKEND
// ==================================================

const char* SERVER_URL = "https://seik-backend.onrender.com";
const char* DEVICE_ID = "SEIK-001";

// ==================================================
// INSPECTION ID
// ==================================================

String inspectionId = "";

// ==================================================
// SENSORS
// ==================================================

#define MQ7_PIN 34
#define MQ135_PIN 35
#define BOOT_BUTTON_PIN 0

const int TOTAL_SAMPLES = 20;

const unsigned long SAMPLE_INTERVAL = 1000;
const unsigned long RESULT_DISPLAY_TIME_MS = 12000;

// Clean-air reference and recovery settings. These values are ADC references,
// not ppm or sensor R0 calibration values.
const int BASELINE_SAMPLE_COUNT = 20;
const unsigned long BASELINE_SAMPLE_INTERVAL = 1000;
const float BASELINE_TOLERANCE_PERCENT = 15.0;
const int BASELINE_STABLE_COUNT = 10;
const unsigned long BOOT_BUTTON_DEBOUNCE_MS = 50;

int mq7Baseline = 0;
int mq135Baseline = 0;

// ==================================================
// FUNCTION DECLARATIONS
// ==================================================

void showOLED(
  String line1,
  String line2 = "",
  String line3 = "",
  String line4 = ""
);

bool connectWiFi();

void captureCleanAirBaseline();

void waitForBaselineButton();

void waitForSensorRecovery();

void runInspectionCycle();

bool readingsAreStable(
  const int readings[],
  int count
);

bool readingIsNearBaseline(
  int reading,
  int baseline
);

void printSensorReference(
  int mq7Raw,
  int mq135Raw
);

void startProvisioningPortal();

String buildProvisioningPage();

String escapeHtml(const String &value);

void showSetupQrCode();

void drawQrCodeOnOLED(
  esp_qrcode_handle_t qrcode
);

bool fetchActiveInspection();

bool startInspection();

bool sendSampleToBackend(
  int sampleNumber,
  int mq7Raw,
  int mq135Raw
);

bool completeInspection(
  String &result
);

int sendCompleteRequest(
  String &result
);

bool verifyInspectionState(
  String &status,
  String &result
);

String extractJsonString(
  const String &response,
  const String &field
);

// ==================================================
// SETUP
// ==================================================

void setup() {

  // ------------------------------------------------
  // SERIAL
  // ------------------------------------------------

  Serial.begin(115200);

  delay(1000);

  Serial.println();
  Serial.println("================================");
  Serial.println(" SEIK EMISSION INSPECTION");
  Serial.println(" ESP32 REAL SAMPLE TEST");
  Serial.println(" MQ-7 + MQ-135");
  Serial.println(" AUTOMATIC INSPECTION ID");
  Serial.println("================================");

  Serial.print("Device ID: ");
  Serial.println(DEVICE_ID);

  Serial.println("Inspection ID: AUTO");

  Serial.println();


  // ------------------------------------------------
  // OLED
  // ------------------------------------------------

  Wire.begin(21, 22);

  if (!display.begin(
        SSD1306_SWITCHCAPVCC,
        OLED_ADDR
      )) {

    Serial.println("OLED NOT FOUND!");

    while (true) {
      delay(1000);
    }
  }

  Serial.println("OLED FOUND!");


  showOLED(
    "SEIK",
    "Initializing...",
    "MQ7 + MQ135"
  );

  delay(1000);


  // ------------------------------------------------
  // WIFI
  // ------------------------------------------------

  if (!connectWiFi()) {

    showOLED(
      "WiFi ERROR",
      "Check connection"
    );

    Serial.println();
    Serial.println("WiFi connection failed.");
    Serial.println("Stopping.");

    return;
  }

  // GPIO0 is the onboard BOOT button. It is read only after normal startup and
  // Wi-Fi connection, so normal ESP32 boot/flashing behavior is unchanged.
  pinMode(BOOT_BUTTON_PIN, INPUT_PULLUP);
  waitForBaselineButton();

  // Capture one clean-air reference for this powered session after the manual
  // warm-up confirmation. It remains in RAM and is not recalculated later.
  captureCleanAirBaseline();
}


// ==================================================
// ONE COMPLETE INSPECTION CYCLE
// ==================================================

void runInspectionCycle() {


  // ------------------------------------------------
  // FETCH ACTIVE INSPECTION
  // ------------------------------------------------

  Serial.println();
  Serial.println("================================");
  Serial.println(" FETCHING ACTIVE INSPECTION");
  Serial.println("================================");
  Serial.println("Searching for READY inspection...");

  showOLED(
    "INSPECTION",
    "Searching...",
    "Please wait"
  );

  delay(500);


  if (!fetchActiveInspection()) {

    Serial.println();
    Serial.println("No READY inspection available.");
    Serial.println("Inspection cannot start.");

    showOLED(
      "NO INSPECTION",
      "READY",
      "Create inspection"
    );

    return;
  }


  // ------------------------------------------------
  // DISPLAY FETCHED INSPECTION ID
  // ------------------------------------------------

  Serial.println();
  Serial.println("================================");
  Serial.println(" ACTIVE INSPECTION FOUND");
  Serial.println("================================");

  Serial.print("Inspection ID: ");
  Serial.println(inspectionId);

  showOLED(
    "INSPECTION READY",
    inspectionId
  );

  delay(1500);


  // ------------------------------------------------
  // START INSPECTION
  // ------------------------------------------------

  Serial.println();
  Serial.println("================================");
  Serial.println(" STARTING INSPECTION");
  Serial.println("================================");

  if (!startInspection()) {

    Serial.println();
    Serial.println("Inspection start failed.");

    showOLED(
      "START FAILED",
      "Check server"
    );

    return;
  }


  // ------------------------------------------------
  // INSPECTION RUNNING
  // ------------------------------------------------

  showOLED(
    "INSPECTION",
    "RUNNING",
    "MQ7 + MQ135"
  );

  Serial.println();
  Serial.println("Inspection is RUNNING.");

  delay(1000);


  // ------------------------------------------------
  // SEND 20 SAMPLES
  // ------------------------------------------------

  Serial.println();
  Serial.println("================================");
  Serial.println(" STARTING SAMPLE COLLECTION");
  Serial.println("================================");


  int successfulSamples = 0;


  for (
    int sampleNumber = 1;
    sampleNumber <= TOTAL_SAMPLES;
    sampleNumber++
  ) {

    // ----------------------------------------------
    // CHECK WIFI
    // ----------------------------------------------

    if (WiFi.status() != WL_CONNECTED) {

      Serial.println();
      Serial.println("WiFi disconnected!");
      Serial.println("Attempting reconnect...");

      if (!connectWiFi()) {

        Serial.println(
          "WiFi reconnect failed."
        );

        break;
      }
    }


    // ----------------------------------------------
    // READ MQ-7
    // ----------------------------------------------

    int mq7Raw = analogRead(MQ7_PIN);


    // ----------------------------------------------
    // READ MQ-135
    // ----------------------------------------------

    int mq135Raw = analogRead(MQ135_PIN);


    // ----------------------------------------------
    // SERIAL
    // ----------------------------------------------

    Serial.println();
    Serial.println("--------------------------------");

    Serial.print("Sample ");
    Serial.print(sampleNumber);
    Serial.print("/");
    Serial.println(TOTAL_SAMPLES);

    Serial.print("MQ-7 Raw ADC: ");
    Serial.println(mq7Raw);

    Serial.print("MQ-135 Raw ADC: ");
    Serial.println(mq135Raw);


    // ----------------------------------------------
    // OLED - SAMPLE
    // ----------------------------------------------

    display.clearDisplay();

    display.setTextColor(
      SSD1306_WHITE
    );

    display.setTextSize(1);


    display.setCursor(0, 0);

    display.println(
      "INSPECTION RUNNING"
    );


    display.setCursor(0, 12);

    display.print("Sample ");

    display.print(sampleNumber);

    display.print("/");

    display.println(TOTAL_SAMPLES);


    // MQ-7

    display.setCursor(0, 25);

    display.print("MQ7: ");

    display.println(mq7Raw);


    // MQ-135

    display.setCursor(0, 37);

    display.print("MQ135: ");

    display.println(mq135Raw);


    display.setCursor(0, 52);

    display.println(
      "Sending..."
    );


    display.display();


    // ----------------------------------------------
    // SEND SAMPLE
    // ----------------------------------------------

    bool sent =
      sendSampleToBackend(
        sampleNumber,
        mq7Raw,
        mq135Raw
      );


    // ----------------------------------------------
    // UPDATE SERVER STATUS
    // ----------------------------------------------

    display.fillRect(
      0,
      52,
      128,
      12,
      SSD1306_BLACK
    );

    display.setTextSize(1);

    display.setCursor(0, 52);


    if (sent) {

      display.println(
        "Server: OK"
      );

      successfulSamples++;

    } else {

      display.println(
        "Server: ERROR"
      );
    }


    display.display();


    // ----------------------------------------------
    // WAIT
    // ----------------------------------------------

    delay(
      SAMPLE_INTERVAL
    );
  }


  // ------------------------------------------------
  // SAMPLE COLLECTION COMPLETE
  // ------------------------------------------------

  Serial.println();
  Serial.println("================================");
  Serial.println(" SAMPLE COLLECTION FINISHED");
  Serial.println("================================");

  Serial.print("Successful samples: ");
  Serial.print(successfulSamples);
  Serial.print("/");
  Serial.println(TOTAL_SAMPLES);


  // ------------------------------------------------
  // COMPLETE INSPECTION
  // ------------------------------------------------

  if (
    successfulSamples ==
    TOTAL_SAMPLES
  ) {

    Serial.println();
    Serial.println("All 20 samples successful.");
    Serial.println("Completing inspection...");


    // ----------------------------------------------
    // OLED ANALYZING
    // ----------------------------------------------

    showOLED(
      "ANALYZING...",
      "20/20 SAMPLES",
      "Please wait"
    );


    String result = "";


    bool completed =
      completeInspection(
        result
      );


    if (completed) {

      Serial.println();
      Serial.println("================================");
      Serial.println(" INSPECTION COMPLETED");
      Serial.println("================================");

      Serial.print("Inspection ID: ");
      Serial.println(inspectionId);

      Serial.print("Backend Result: ");
      Serial.println(result);

      Serial.print("Inspection result: ");
      Serial.println(result);
      Serial.println("Displaying result for 12 seconds...");

      // Display the backend-provided result exactly as received. The ESP32
      // does not calculate or alter the inspection result.
      showOLED(
        "INSPECTION RESULT",
        "",
        result
      );

      delay(RESULT_DISPLAY_TIME_MS);
      Serial.println("Starting sensor recovery...");


    } else {

      Serial.println();
      Serial.println(
        "Completion genuinely failed."
      );


      showOLED(
        "COMPLETE",
        "FAILED",
        "Check server"
      );


      delay(3000);
    }


  } else {

    Serial.println();
    Serial.println(
      "Not all samples were successful."
    );

    Serial.println(
      "Inspection was NOT completed."
    );


    showOLED(
      "SAMPLING",
      "INCOMPLETE",
      "Check server"
    );


    delay(3000);
  }
}


// ==================================================
// LOOP
// ==================================================

void loop() {
  // The baseline is captured only once in setup(). Every inspection, including
  // the first, must pass recovery before the existing API sequence can begin.
  waitForSensorRecovery();
  runInspectionCycle();
}


// ==================================================
// CLEAN-AIR BASELINE AND SENSOR RECOVERY
// ==================================================

bool readingsAreStable(
  const int readings[],
  int count
) {
  if (count <= 0) {
    return false;
  }

  long sum = 0;
  int minimum = readings[0];
  int maximum = readings[0];

  for (int index = 0; index < count; index++) {
    sum += readings[index];
    minimum = min(minimum, readings[index]);
    maximum = max(maximum, readings[index]);
  }

  float average = (float)sum / count;
  if (average <= 0.0) {
    return maximum == minimum;
  }

  float variationPercent =
    ((float)(maximum - minimum) * 100.0) / average;

  return variationPercent <= BASELINE_TOLERANCE_PERCENT;
}


bool readingIsNearBaseline(
  int reading,
  int baseline
) {
  if (baseline <= 0) {
    return reading == baseline;
  }

  float deltaPercent =
    (abs(reading - baseline) * 100.0) / baseline;

  return deltaPercent <= BASELINE_TOLERANCE_PERCENT;
}


void printSensorReference(
  int mq7Raw,
  int mq135Raw
) {
  Serial.print("MQ7 Raw: ");
  Serial.print(mq7Raw);
  Serial.print(" | Baseline: ");
  Serial.print(mq7Baseline);
  Serial.print(" | Delta: ");
  Serial.println(mq7Raw - mq7Baseline);

  Serial.print("MQ135 Raw: ");
  Serial.print(mq135Raw);
  Serial.print(" | Baseline: ");
  Serial.print(mq135Baseline);
  Serial.print(" | Delta: ");
  Serial.println(mq135Raw - mq135Baseline);
}


void waitForBaselineButton() {
  unsigned long lastWarmupDisplay = 0;
  bool warmupDisplayReady = false;

  Serial.println();
  Serial.println("Waiting for BOOT button to start baseline...");

  while (true) {
    if (digitalRead(BOOT_BUTTON_PIN) == LOW) {
      delay(BOOT_BUTTON_DEBOUNCE_MS);

      if (digitalRead(BOOT_BUTTON_PIN) == LOW) {
        // Wait for the short press to be released before sensor sampling.
        while (digitalRead(BOOT_BUTTON_PIN) == LOW) {
          delay(10);
        }

        delay(BOOT_BUTTON_DEBOUNCE_MS);
        Serial.println("BOOT pressed. Starting baseline capture.");
        return;
      }
    }

    if (
      !warmupDisplayReady ||
      millis() - lastWarmupDisplay >= 1000
    ) {
      int mq7Raw = analogRead(MQ7_PIN);
      int mq135Raw = analogRead(MQ135_PIN);

      showOLED(
        "SENSOR WARM-UP",
        "MQ7: " + String(mq7Raw),
        "MQ135: " + String(mq135Raw),
        "Press BOOT"
      );

      lastWarmupDisplay = millis();
      warmupDisplayReady = true;
    }

    delay(10);
  }
}


void captureCleanAirBaseline() {
  int mq7Samples[BASELINE_SAMPLE_COUNT];
  int mq135Samples[BASELINE_SAMPLE_COUNT];
  int collected = 0;

  showOLED(
    "SENSOR BASELINE",
    "Keep in clean air",
    "Please wait"
  );

  Serial.println();
  Serial.println("Capturing clean-air sensor baseline...");

  while (true) {
    int mq7Raw = analogRead(MQ7_PIN);
    int mq135Raw = analogRead(MQ135_PIN);

    if (collected < BASELINE_SAMPLE_COUNT) {
      mq7Samples[collected] = mq7Raw;
      mq135Samples[collected] = mq135Raw;
      collected++;
    } else {
      for (int index = 1; index < BASELINE_SAMPLE_COUNT; index++) {
        mq7Samples[index - 1] = mq7Samples[index];
        mq135Samples[index - 1] = mq135Samples[index];
      }
      mq7Samples[BASELINE_SAMPLE_COUNT - 1] = mq7Raw;
      mq135Samples[BASELINE_SAMPLE_COUNT - 1] = mq135Raw;
    }

    showOLED(
      "BASELINE",
      "Sample: " + String(min(collected, BASELINE_SAMPLE_COUNT)) +
        "/" + String(BASELINE_SAMPLE_COUNT),
      "MQ7: " + String(mq7Raw),
      "MQ135: " + String(mq135Raw)
    );

    Serial.print("Baseline sample ");
    Serial.print(min(collected, BASELINE_SAMPLE_COUNT));
    Serial.print("/");
    Serial.print(BASELINE_SAMPLE_COUNT);
    Serial.print(" | MQ7 Raw: ");
    Serial.print(mq7Raw);
    Serial.print(" | MQ135 Raw: ");
    Serial.println(mq135Raw);

    if (collected == BASELINE_SAMPLE_COUNT) {
      int stableStart =
        BASELINE_SAMPLE_COUNT - BASELINE_STABLE_COUNT;

      bool mq7Stable = readingsAreStable(
        mq7Samples + stableStart,
        BASELINE_STABLE_COUNT
      );
      bool mq135Stable = readingsAreStable(
        mq135Samples + stableStart,
        BASELINE_STABLE_COUNT
      );

      if (mq7Stable && mq135Stable) {
        long mq7Sum = 0;
        long mq135Sum = 0;

        for (int index = 0; index < BASELINE_SAMPLE_COUNT; index++) {
          mq7Sum += mq7Samples[index];
          mq135Sum += mq135Samples[index];
        }

        mq7Baseline =
          (int)(mq7Sum / BASELINE_SAMPLE_COUNT);
        mq135Baseline =
          (int)(mq135Sum / BASELINE_SAMPLE_COUNT);
        break;
      }

      Serial.println(
        "Baseline readings not stable; continuing in clean air."
      );
    }

    delay(BASELINE_SAMPLE_INTERVAL);
  }

  Serial.print("MQ7 Baseline: ");
  Serial.println(mq7Baseline);
  Serial.print("MQ135 Baseline: ");
  Serial.println(mq135Baseline);
  Serial.println("Baseline ready.");

  showOLED(
    "BASELINE READY",
    "MQ7: " + String(mq7Baseline),
    "MQ135: " + String(mq135Baseline)
  );
  delay(2000);
}


void waitForSensorRecovery() {
  int mq7Recent[BASELINE_STABLE_COUNT];
  int mq135Recent[BASELINE_STABLE_COUNT];
  int stableReadings = 0;

  showOLED(
    "WAIT CLEAN AIR",
    "Sensor recovery"
  );

  Serial.println();
  Serial.println("Waiting for sensors to recover near startup baseline...");

  while (stableReadings < BASELINE_STABLE_COUNT) {
    int mq7Raw = analogRead(MQ7_PIN);
    int mq135Raw = analogRead(MQ135_PIN);
    printSensorReference(mq7Raw, mq135Raw);

    bool bothNearBaseline =
      readingIsNearBaseline(mq7Raw, mq7Baseline) &&
      readingIsNearBaseline(mq135Raw, mq135Baseline);

    if (bothNearBaseline) {
      mq7Recent[stableReadings] = mq7Raw;
      mq135Recent[stableReadings] = mq135Raw;
      stableReadings++;
    } else {
      stableReadings = 0;
    }

    if (stableReadings == BASELINE_STABLE_COUNT) {
      bool bothStable =
        readingsAreStable(mq7Recent, BASELINE_STABLE_COUNT) &&
        readingsAreStable(mq135Recent, BASELINE_STABLE_COUNT);

      if (!bothStable) {
        Serial.println(
          "Sensors are in range but not stable; recovery check restarted."
        );
        stableReadings = 0;
      }
    }

    if (stableReadings < BASELINE_STABLE_COUNT) {
      delay(BASELINE_SAMPLE_INTERVAL);
    }
  }

  Serial.println("Sensor recovery complete. Ready for inspection.");
  showOLED(
    "READY FOR TEST",
    "Sensors recovered"
  );
  delay(2000);
}


// ==================================================
// OLED FUNCTION
// ==================================================

void showOLED(
  String line1,
  String line2,
  String line3,
  String line4
) {

  display.clearDisplay();

  display.setTextColor(
    SSD1306_WHITE
  );

  display.setTextSize(1);


  display.setCursor(0, 0);

  display.println(
    line1
  );


  display.setCursor(0, 16);

  display.println(
    line2
  );


  display.setCursor(0, 32);

  display.println(
    line3
  );


  display.setCursor(0, 48);

  display.println(
    line4
  );


  display.display();
}


// ==================================================
// WIFI FUNCTION
// ==================================================

bool connectWiFi() {

  while (true) {

    wifiPreferences.begin(
      WIFI_PREF_NAMESPACE,
      true
    );

    String savedSsid =
      wifiPreferences.getString(
        "ssid",
        ""
      );

    String savedPassword =
      wifiPreferences.getString(
        "password",
        ""
      );

    wifiPreferences.end();


    if (savedSsid.length() > 0) {

      Serial.println();
      Serial.print("Connecting to saved WiFi: ");
      Serial.println(savedSsid);

      for (int attempt = 1; attempt <= SAVED_WIFI_ATTEMPTS; attempt++) {

        Serial.print("Saved WiFi attempt ");
        Serial.print(attempt);
        Serial.print("/");
        Serial.println(SAVED_WIFI_ATTEMPTS);

        showOLED(
          "WiFi",
          "Attempt " + String(attempt) + "/" + String(SAVED_WIFI_ATTEMPTS),
          savedSsid
        );

        WiFi.mode(WIFI_STA);
        // Stop pending connections and restart STA without erasing NVS.
        // Disable automatic reconnect only while deliberately resetting STA.
        WiFi.setAutoReconnect(false);
        WiFi.disconnect(true, false);
        delay(attempt == 1 ? 500 : WIFI_RETRY_DELAY);
        WiFi.mode(WIFI_STA);
        WiFi.setAutoReconnect(true);
        WiFi.begin(
          savedSsid.c_str(),
          savedPassword.c_str()
        );

        unsigned long connectStarted = millis();

        while (
          WiFi.status() != WL_CONNECTED &&
          millis() - connectStarted <
            WIFI_CONNECT_TIMEOUT
        ) {
          delay(500);
          Serial.print(".");
        }

        Serial.println();

        if (WiFi.status() == WL_CONNECTED) {

          Serial.println("WiFi CONNECTED");
          Serial.print("ESP32 IP: ");
          Serial.println(WiFi.localIP());
          Serial.print("Signal RSSI: ");
          Serial.println(WiFi.RSSI());

          showOLED(
            "WiFi Connected",
            "ESP32 Online",
            WiFi.localIP().toString()
          );

          delay(1000);
          return true;
        }

        Serial.print("Saved WiFi attempt timed out. Status: ");
        Serial.println(WiFi.status());
      }

      // Stop background retries before the user scans/selects in the portal.
      // The Preferences SSID/password remain available on the next boot.
      WiFi.setAutoReconnect(false);
      WiFi.disconnect(false, false);
      Serial.println("Saved WiFi unavailable after retries. Starting SEIK-Setup.");

    } else {

      Serial.println();
      Serial.println("No saved WiFi credentials.");
    }

    startProvisioningPortal();
  }
}


// ==================================================
// WIFI PROVISIONING PORTAL
// ==================================================

void startProvisioningPortal() {

  credentialsSaved = false;

  WiFi.mode(WIFI_AP_STA);
  WiFi.softAP(SETUP_AP_SSID);

  IPAddress setupIp = WiFi.softAPIP();

  setupDnsServer.start(
    53,
    "*",
    setupIp
  );

  if (!setupRoutesConfigured) {

  setupServer.on(
    "/",
    HTTP_GET,
    []() {
      setupServer.send(
        200,
        "text/html",
        buildProvisioningPage()
      );
    }
  );

  setupServer.on(
    "/save",
    HTTP_POST,
    []() {
      String ssid = setupServer.arg("ssid");
      String password = setupServer.arg("password");
      ssid.trim();

      if (ssid.length() == 0) {
        setupServer.send(
          400,
          "text/plain",
          "Please select a Wi-Fi network."
        );
        return;
      }

      wifiPreferences.begin(
        WIFI_PREF_NAMESPACE,
        false
      );
      wifiPreferences.putString("ssid", ssid);
      wifiPreferences.putString(
        "password",
        password
      );
      wifiPreferences.end();

      Serial.print("Saved WiFi network: ");
      Serial.println(ssid);
      Serial.println("WiFi credentials saved in NVS.");

      setupServer.send(
        200,
        "text/html",
        "<html><body><h2>Wi-Fi saved</h2>"
        "<p>SEIK is connecting now. You may close this page.</p>"
        "</body></html>"
      );

      credentialsSaved = true;
    }
  );

  setupServer.onNotFound(
    []() {
      setupServer.send(
        200,
        "text/html",
        buildProvisioningPage()
      );
    }
  );

  setupRoutesConfigured = true;
  }

  setupServer.begin();

  Serial.println();
  Serial.println("WiFi setup mode started.");
  Serial.print("Connect to AP: ");
  Serial.println(SETUP_AP_SSID);
  Serial.print("Setup portal: http://");
  Serial.println(setupIp);

  showOLED(
    "SEIK SETUP",
    "Connect:",
    SETUP_AP_SSID
  );

  delay(1500);

  showSetupQrCode();

  while (!credentialsSaved) {
    setupDnsServer.processNextRequest();
    setupServer.handleClient();
    delay(10);
  }

  delay(750);
  setupServer.stop();
  setupDnsServer.stop();
  WiFi.softAPdisconnect(true);
  WiFi.disconnect();
  delay(500);
}


void showSetupQrCode() {

  esp_qrcode_config_t qrConfig =
    ESP_QRCODE_CONFIG_DEFAULT();

  qrConfig.display_func =
    drawQrCodeOnOLED;

  esp_err_t qrResult =
    esp_qrcode_generate(
      &qrConfig,
      SETUP_PORTAL_URL
    );

  if (qrResult != ESP_OK) {
    showOLED(
      SETUP_AP_SSID,
      "192.168.4.1"
    );
  }
}


void drawQrCodeOnOLED(
  esp_qrcode_handle_t qrcode
) {

  const int quietZone = 2;
  int qrSize = esp_qrcode_get_size(qrcode);
  int totalModules = qrSize + (quietZone * 2);
  int scale = min(
    SCREEN_WIDTH / totalModules,
    SCREEN_HEIGHT / totalModules
  );

  if (scale < 1) {
    showOLED(
      SETUP_AP_SSID,
      "192.168.4.1"
    );
    return;
  }

  int renderedSize = totalModules * scale;
  int offsetX =
    (SCREEN_WIDTH - renderedSize) / 2;
  int offsetY =
    (SCREEN_HEIGHT - renderedSize) / 2;

  display.clearDisplay();
  display.fillScreen(SSD1306_WHITE);

  for (int y = 0; y < qrSize; y++) {
    for (int x = 0; x < qrSize; x++) {
      if (esp_qrcode_get_module(
            qrcode,
            x,
            y
          )) {
        display.fillRect(
          offsetX + ((x + quietZone) * scale),
          offsetY + ((y + quietZone) * scale),
          scale,
          scale,
          SSD1306_BLACK
        );
      }
    }
  }

  display.display();
}


String buildProvisioningPage() {

  int networkCount = WiFi.scanNetworks();

  String page =
    "<!doctype html><html><head>"
    "<meta name='viewport' content='width=device-width,initial-scale=1'>"
    "<title>SEIK Wi-Fi Setup</title>"
    "<style>body{font-family:Arial;max-width:480px;margin:30px auto;padding:16px;}"
    "label,select,input,button{display:block;width:100%;margin:10px 0;}"
    "select,input,button{box-sizing:border-box;padding:12px;}"
    "button{background:#1769aa;color:white;border:0;border-radius:4px;}</style>"
    "</head><body><h2>SEIK Wi-Fi Setup</h2>"
    "<p>Select a nearby Wi-Fi network and enter its password.</p>"
    "<form method='post' action='/save'>"
    "<label for='ssid'>Wi-Fi network</label>"
    "<select id='ssid' name='ssid' required>"
    "<option value=''>Select a network</option>";

  for (int index = 0; index < networkCount; index++) {
    String ssid = escapeHtml(WiFi.SSID(index));
    page += "<option value='" + ssid + "'>";
    page += ssid + " (" + String(WiFi.RSSI(index)) + " dBm)";
    page += "</option>";
  }

  WiFi.scanDelete();

  page +=
    "</select>"
    "<label for='password'>Wi-Fi password</label>"
    "<input id='password' name='password' type='password' autocomplete='current-password'>"
    "<button type='submit'>Save and connect</button>"
    "</form></body></html>";

  return page;
}


String escapeHtml(const String &value) {

  String escaped = value;
  escaped.replace("&", "&amp;");
  escaped.replace("<", "&lt;");
  escaped.replace(">", "&gt;");
  escaped.replace("\"", "&quot;");
  escaped.replace("'", "&#39;");
  return escaped;
}


// ==================================================
// FETCH ACTIVE INSPECTION
// ==================================================

bool fetchActiveInspection() {

  if (
    WiFi.status() !=
    WL_CONNECTED
  ) {

    Serial.println(
      "Cannot fetch inspection: WiFi disconnected."
    );

    return false;
  }


  HTTPClient http;


  String url =
    String(SERVER_URL) +
    "/api/device/" +
    String(DEVICE_ID) +
    "/inspection/active";


  Serial.print(
    "GET: "
  );

  Serial.println(
    url
  );


  http.setTimeout(
    5000
  );


  if (!http.begin(url)) {

    Serial.println(
      "HTTP begin failed."
    );

    return false;
  }


  http.addHeader(
    "Accept",
    "application/json"
  );


  int httpCode =
    http.GET();


  Serial.print(
    "HTTP Status: "
  );

  Serial.println(
    httpCode
  );


  if (httpCode <= 0) {

    Serial.print(
      "HTTP Error: "
    );

    Serial.println(
      http.errorToString(
        httpCode
      )
    );


    http.end();

    return false;
  }


  String response =
    http.getString();


  Serial.print(
    "Response: "
  );

  Serial.println(
    response
  );


  http.end();


  if (
    httpCode < 200 ||
    httpCode >= 300
  ) {

    Serial.println(
      "Backend rejected active inspection request."
    );

    return false;
  }


  // ------------------------------------------------
  // CHECK FOR NO ACTIVE INSPECTION
  // ------------------------------------------------

  if (
    response.indexOf(
      "\"inspection\":null"
    ) >= 0
  ) {

    Serial.println(
      "No READY inspection found."
    );

    return false;
  }


  // ------------------------------------------------
  // FIND inspection_id
  // ------------------------------------------------

  String key =
    "\"inspection_id\":\"";


  int start =
    response.indexOf(
      key
    );


  if (start < 0) {

    Serial.println(
      "Inspection ID not found in response."
    );

    return false;
  }


  start += key.length();


  int end =
    response.indexOf(
      "\"",
      start
    );


  if (end < 0) {

    Serial.println(
      "Invalid inspection ID response."
    );

    return false;
  }


  inspectionId =
    response.substring(
      start,
      end
    );


  inspectionId.trim();


  if (
    inspectionId.length() == 0
  ) {

    Serial.println(
      "Inspection ID is empty."
    );

    return false;
  }


  Serial.print(
    "Automatic Inspection ID: "
  );

  Serial.println(
    inspectionId
  );


  return true;
}


// ==================================================
// START INSPECTION
// ==================================================

bool startInspection() {

  if (
    WiFi.status() !=
    WL_CONNECTED
  ) {

    Serial.println(
      "Cannot start: WiFi disconnected."
    );

    return false;
  }


  if (
    inspectionId.length() == 0
  ) {

    Serial.println(
      "Cannot start: Inspection ID is empty."
    );

    return false;
  }


  HTTPClient http;


  String url =
    String(SERVER_URL) +
    "/api/device/inspection/" +
    inspectionId +
    "/start";


  Serial.print(
    "POST: "
  );

  Serial.println(
    url
  );


  http.setTimeout(
    5000
  );


  if (!http.begin(url)) {

    Serial.println(
      "HTTP begin failed."
    );

    return false;
  }


  http.addHeader(
    "Content-Type",
    "application/json"
  );


  String payload =
    "{\"device_id\":\"" +
    String(DEVICE_ID) +
    "\",\"mq7_baseline\":" +
    String(mq7Baseline) +
    ",\"mq135_baseline\":" +
    String(mq135Baseline) +
    "}";


  Serial.print(
    "Payload: "
  );

  Serial.println(
    payload
  );


  int httpCode =
    http.POST(
      payload
    );


  Serial.print(
    "HTTP Status: "
  );

  Serial.println(
    httpCode
  );


  if (httpCode > 0) {

    String response =
      http.getString();


    Serial.print(
      "Response: "
    );

    Serial.println(
      response
    );


    http.end();


    if (
      httpCode >= 200 &&
      httpCode < 300
    ) {

      Serial.println(
        "Inspection started successfully."
      );

      return true;
    }


    Serial.println(
      "Backend rejected inspection start."
    );

    return false;
  }


  Serial.print(
    "HTTP Error: "
  );

  Serial.println(
    http.errorToString(
      httpCode
    )
  );


  http.end();

  return false;
}


// ==================================================
// SEND SAMPLE TO BACKEND
// ==================================================

bool sendSampleToBackend(
  int sampleNumber,
  int mq7Raw,
  int mq135Raw
) {

  if (
    WiFi.status() !=
    WL_CONNECTED
  ) {

    Serial.println(
      "Cannot send sample: WiFi disconnected."
    );

    return false;
  }


  if (
    inspectionId.length() == 0
  ) {

    Serial.println(
      "Cannot send sample: Inspection ID missing."
    );

    return false;
  }


  HTTPClient http;


  String url =
    String(SERVER_URL) +
    "/api/device/inspection/" +
    inspectionId +
    "/sample";


  Serial.print(
    "POST: "
  );

  Serial.println(
    url
  );


  http.setTimeout(
    5000
  );


  if (!http.begin(url)) {

    Serial.println(
      "HTTP begin failed."
    );

    return false;
  }


  http.addHeader(
    "Content-Type",
    "application/json"
  );


  // ------------------------------------------------
  // BOTH SENSOR READINGS
  // ------------------------------------------------

  String payload =
    "{\"device_id\":\"" +
    String(DEVICE_ID) +
    "\",\"sample_number\":" +
    String(sampleNumber) +
    ",\"readings\":{\"mq7\":" +
    String(mq7Raw) +
    ",\"mq135\":" +
    String(mq135Raw) +
    "}}";


  Serial.print(
    "Payload: "
  );

  Serial.println(
    payload
  );


  int httpCode =
    http.POST(
      payload
    );


  Serial.print(
    "HTTP Status: "
  );

  Serial.println(
    httpCode
  );


  if (httpCode > 0) {

    String response =
      http.getString();


    Serial.print(
      "Response: "
    );

    Serial.println(
      response
    );


    http.end();


    if (
      httpCode >= 200 &&
      httpCode < 300
    ) {

      Serial.println(
        "Sample accepted by backend."
      );

      return true;
    }


    Serial.println(
      "Backend rejected sample."
    );

    return false;
  }


  Serial.print(
    "HTTP Error: "
  );

  Serial.println(
    http.errorToString(
      httpCode
    )
  );


  http.end();

  return false;
}


// ==================================================
// COMPLETE INSPECTION
// ==================================================

bool completeInspection(
  String &result
) {

  result = "";

  const int maximumAttempts = 2;

  for (
    int attempt = 1;
    attempt <= maximumAttempts;
    attempt++
  ) {

    int requestResult =
      sendCompleteRequest(result);

    if (requestResult == 1) {
      Serial.println(
        "Completion confirmed."
      );
      return true;
    }

    if (requestResult == 0) {
      return false;
    }

    Serial.println(
      "Completion response unavailable; verifying backend state in 3 seconds..."
    );
    delay(3000);

    String verifiedStatus = "";
    String verifiedResult = "";

    if (!verifyInspectionState(
          verifiedStatus,
          verifiedResult
        )) {
      Serial.println(
        "Could not verify inspection state."
      );
      return false;
    }

    if (verifiedStatus == "COMPLETED") {
      result = verifiedResult;
      if (requestResult == -11) {
        Serial.println(
          "Completion request timed out but backend already completed."
        );
      } else {
        Serial.println(
          "Completion request had a network error but backend already completed."
        );
      }
      Serial.println(
        "Completion confirmed."
      );
      return true;
    }

    if (
      attempt == 1 &&
      (
        verifiedStatus == "RUNNING" ||
        verifiedStatus == "COLLECTING"
      )
    ) {
      Serial.print(
        "Inspection is still "
      );
      Serial.print(verifiedStatus);
      Serial.println(
        "; retrying completion once."
      );
      continue;
    }

    Serial.print(
      "Inspection verification status: "
    );
    Serial.println(verifiedStatus);
    return false;
  }

  return false;
}


// ==================================================
// SEND COMPLETE REQUEST
// ==================================================

int sendCompleteRequest(
  String &result
) {


  if (
    WiFi.status() !=
    WL_CONNECTED
  ) {

    Serial.println(
      "Cannot complete: WiFi disconnected."
    );

    return -1;
  }


  if (
    inspectionId.length() == 0
  ) {

    Serial.println(
      "Cannot complete: Inspection ID missing."
    );

    return 0;
  }


  HTTPClient http;


  String url =
    String(SERVER_URL) +
    "/api/device/inspection/" +
    inspectionId +
    "/complete";


  Serial.println();
  Serial.print(
    "Completing inspection: "
  );

  Serial.println(
    url
  );


  http.setTimeout(
    60000
  );


  if (!http.begin(url)) {

    Serial.println(
      "HTTP begin failed."
    );

    return -1;
  }


  http.addHeader(
    "Content-Type",
    "application/json"
  );


  int httpCode =
    http.POST(
      ""
    );


  Serial.print(
    "Complete HTTP Status: "
  );

  Serial.println(
    httpCode
  );


  if (httpCode > 0) {

    String response =
      http.getString();


    Serial.print(
      "Complete Response: "
    );

    Serial.println(
      response
    );


    // ----------------------------------------------
    // EXTRACT BACKEND RESULT
    // ----------------------------------------------

    result = extractJsonString(
      response,
      "result"
    );


    http.end();


    if (
      httpCode >= 200 &&
      httpCode < 300
    ) {

      return 1;
    }


    return 0;
  }


  Serial.print(
    "Complete HTTP Error: "
  );

  Serial.println(
    http.errorToString(
      httpCode
    )
  );


  http.end();

  return httpCode;
}


// ==================================================
// VERIFY INSPECTION STATE
// ==================================================

bool verifyInspectionState(
  String &status,
  String &result
) {

  status = "";
  result = "";

  if (WiFi.status() != WL_CONNECTED) {
    Serial.println(
      "Cannot verify completion: WiFi disconnected."
    );
    return false;
  }

  HTTPClient http;

  String url =
    String(SERVER_URL) +
    "/api/inspections/" +
    inspectionId;

  Serial.print(
    "Verifying completion with GET: "
  );
  Serial.println(url);

  http.setTimeout(10000);

  if (!http.begin(url)) {
    Serial.println(
      "Verification HTTP begin failed."
    );
    return false;
  }

  http.addHeader(
    "Accept",
    "application/json"
  );

  int httpCode = http.GET();

  Serial.print(
    "Verification HTTP Status: "
  );
  Serial.println(httpCode);

  if (httpCode <= 0) {
    Serial.print(
      "Verification HTTP Error: "
    );
    Serial.println(
      http.errorToString(httpCode)
    );
    http.end();
    return false;
  }

  String response = http.getString();
  http.end();

  Serial.print(
    "Verification Response: "
  );
  Serial.println(response);

  if (
    httpCode < 200 ||
    httpCode >= 300
  ) {
    return false;
  }

  status = extractJsonString(
    response,
    "status"
  );
  result = extractJsonString(
    response,
    "result"
  );

  Serial.print(
    "Verified inspection status: "
  );
  Serial.println(status);

  return status.length() > 0;
}


String extractJsonString(
  const String &response,
  const String &field
) {

  String key =
    "\"" + field + "\":";

  int start = response.indexOf(key);

  if (start < 0) {
    return "";
  }

  start += key.length();

  while (
    start < response.length() &&
    (
      response.charAt(start) == ' ' ||
      response.charAt(start) == '\t' ||
      response.charAt(start) == '\r' ||
      response.charAt(start) == '\n'
    )
  ) {
    start++;
  }

  if (
    start >= response.length() ||
    response.charAt(start) != '\"'
  ) {
    return "";
  }

  start++;
  int end = response.indexOf('\"', start);

  if (end < 0) {
    return "";
  }

  String value = response.substring(start, end);
  value.trim();
  return value;
}
