# Database Schema — Smart Vehicle Emission Inspection Kit (SEIK)

## Relational Tables

### 1. `vehicles`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | Integer | PK, Auto | Primary Key |
| `registration_number` | String(50) | Unique, Indexed | Vehicle Registration Number |
| `owner_name` | String(100) | Nullable | Customer / Owner Name |
| `model` | String(100) | Not Null | Vehicle Model & Year |
| `fuel_type` | String(50) | Not Null | Fuel Type (Petrol, Diesel, CNG, etc.) |

### 2. `devices`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | Integer | PK, Auto | Primary Key |
| `device_id` | String(50) | Unique, Indexed | Device Hardware Identifier (e.g. SEIK-001) |
| `status` | String(20) | Not Null | Status (ONLINE, OFFLINE, BUSY, ERROR) |

### 3. `inspections`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | Integer | PK, Auto | Primary Key |
| `inspection_id` | String(50) | Unique, Indexed | Formatted ID (INS-20260808-XXXXX) |
| `vehicle_id` | Integer | FK -> vehicles.id | Foreign key to vehicle |
| `device_id` | String(50) | FK -> devices.device_id | Foreign key to device |
| `status` | String(30) | Not Null | Workflow status |
| `emission_score` | Float | Nullable | Calculated emission score (0-100) |
| `result` | String(30) | Nullable | PROBABLE PASS, RETEST REQUIRED, PROBABLE FAIL |

### 4. `sensor_readings`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | Integer | PK, Auto | Primary Key |
| `inspection_id` | String(50) | FK, Indexed | Foreign key to inspection |
| `sample_number` | Integer | Not Null | Sample index (1 to 20) |
| `sensor_name` | String(50) | Not Null | Sensor identifier (mq7, mq135) |
| `processed_value` | Float | Not Null | Sensor reading value |

### 5. `inspection_results` & `reports`
Stores JSON results, possible cause percentages, recommendations, and PDF file path linkages.
