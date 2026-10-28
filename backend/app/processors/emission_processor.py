import math
import json
from typing import List, Dict, Any

MQ7_RELATIVE_HIGH = 2.5
MQ135_RELATIVE_HIGH = 3.0


class EmissionProcessor:
    def __init__(self, thresholds_path: str = None):
        self.pass_threshold = 70.0
        self.retest_threshold = 40.0

    def process(
        self,
        readings: List[Dict[str, Any]],
        mq7_baseline: float | None = None,
        mq135_baseline: float | None = None,
        use_baseline_normalization: bool = False,
    ) -> Dict[str, Any]:
        """
        readings: List of dicts, each with 'sensor_name', 'raw_value', 'processed_value', 'sample_number'
        """
        if not readings:
            return {
                "emission_score": 0,
                "result": "RETEST REQUIRED",
                "confidence": "0%",
                "inspection_duration": "0 min",
                "sensors": [],
                "sample_summary": {
                    "total_samples": 0,
                    "average": 0.0,
                    "minimum": 0.0,
                    "maximum": 0.0,
                    "stability": "0%",
                },
                "readings_series": [],
                "possible_causes": [],
                "recommendations": ["No sensor data collected."]
            }

        # Group by sensor_name
        by_sensor: Dict[str, List[float]] = {}
        sample_numbers = set()
        mq7_series: List[float] = []

        for r in readings:
            name = r["sensor_name"].lower()
            val = float(r["processed_value"])
            by_sensor.setdefault(name, []).append(val)
            sample_numbers.add(r["sample_number"])
            if name == "mq7":
                mq7_series.append(val)

        total_samples = len(sample_numbers)
        sensors_summary = []

        # MQ-7 processing
        mq7_vals = by_sensor.get("mq7", [])
        if mq7_vals:
            mq7_avg = round(sum(mq7_vals) / len(mq7_vals), 1)
            mq7_min = round(min(mq7_vals), 1)
            mq7_max = round(max(mq7_vals), 1)
            status = (
                "Baseline-relative raw ADC"
                if use_baseline_normalization
                else "Normal" if mq7_avg <= 2.5 else "Elevated" if mq7_avg <= 3.5 else "High"
            )
            sensors_summary.append({
                "parameter": "MQ-7 CO Sensor" if use_baseline_normalization else "CO (MQ-7)",
                "avg": mq7_avg,
                "min": mq7_min,
                "max": mq7_max,
                "unit": "Raw ADC" if use_baseline_normalization else "%vol",
                "status": status
            })

        # MQ-135 processing
        mq135_vals = by_sensor.get("mq135", [])
        if mq135_vals:
            mq135_avg = round(sum(mq135_vals) / len(mq135_vals), 1)
            mq135_min = round(min(mq135_vals), 1)
            mq135_max = round(max(mq135_vals), 1)
            status = (
                "Baseline-relative raw ADC"
                if use_baseline_normalization
                else "Normal" if mq135_avg <= 150 else "Elevated" if mq135_avg <= 220 else "High"
            )
            sensors_summary.append({
                "parameter": (
                    "MQ-135 Air Quality Sensor"
                    if use_baseline_normalization
                    else "Air Quality Index (MQ-135)"
                ),
                "avg": mq135_avg,
                "min": mq135_min,
                "max": mq135_max,
                "unit": "Raw ADC" if use_baseline_normalization else "AQI",
                "status": status
            })

        # Calculate stability / confidence
        primary_vals = mq7_vals if mq7_vals else (mq135_vals if mq135_vals else [1.0])
        mean_val = sum(primary_vals) / len(primary_vals)
        variance = sum((x - mean_val) ** 2 for x in primary_vals) / len(primary_vals)
        std_dev = math.sqrt(variance)

        cv = (std_dev / mean_val) if mean_val > 0 else 0
        stability_score = max(50.0, min(98.0, 100.0 - (cv * 100)))
        confidence_str = f"{int(stability_score)}%"

        # REAL inspections use raw-ADC change relative to the clean-air session
        # baseline. This is a prototype comparison model, not ppm/%vol/AQI.
        if use_baseline_normalization:
            if (
                mq7_baseline is None
                or mq135_baseline is None
                or not math.isfinite(mq7_baseline)
                or not math.isfinite(mq135_baseline)
                or mq7_baseline <= 0
                or mq135_baseline <= 0
            ):
                raise ValueError(
                    "Baseline-relative scoring requires finite, positive MQ-7 and MQ-135 baselines"
                )
            if not mq7_vals or not mq135_vals:
                raise ValueError(
                    "Baseline-relative scoring requires both MQ-7 and MQ-135 readings"
                )

            mq7_relative = max(0.0, (mq7_avg - mq7_baseline) / mq7_baseline)
            mq135_relative = max(0.0, (mq135_avg - mq135_baseline) / mq135_baseline)
            mq7_norm = min(1.0, max(0.0, mq7_relative / MQ7_RELATIVE_HIGH))
            mq135_norm = min(1.0, max(0.0, mq135_relative / MQ135_RELATIVE_HIGH))
        else:
            # Preserve the existing calibrated-value prototype for DEMO mode.
            mq7_relative = None
            mq135_relative = None
            mq7_norm = min(1.0, max(0.0, (mq7_avg - 0.5) / 4.5)) if mq7_vals else 0.5
            mq135_norm = min(1.0, max(0.0, (mq135_avg - 50.0) / 250.0)) if mq135_vals else 0.5

        pollution_index = (mq7_norm * 0.6) + (mq135_norm * 0.4)
        emission_score = int(round(max(0.0, min(100.0, (1.0 - pollution_index) * 100))))

        if emission_score >= self.pass_threshold:
            result = "PROBABLE PASS"
        elif emission_score >= self.retest_threshold:
            result = "RETEST REQUIRED"
        else:
            result = "PROBABLE FAIL"

        # Multi-sample series for chart
        series = mq7_vals if mq7_vals else (mq135_vals if mq135_vals else [])
        if not series:
            series = [0.0]

        summary_avg = round(sum(series) / len(series), 1)
        summary_min = round(min(series), 1)
        summary_max = round(max(series), 1)

        # Model-based possible cause areas
        causes = [
            {"cause": "Air Filter", "indication": int(min(90, max(20, pollution_index * 85 + 10)))},
            {"cause": "Fuel Injector", "indication": int(min(90, max(15, mq7_norm * 80 + 10)))},
            {"cause": "Oxygen Sensor", "indication": int(min(85, max(10, mq135_norm * 70 + 15)))},
        ]

        # Dynamic recommendations
        recommendations = []
        if result == "PROBABLE FAIL":
            recommendations.append("Inspect and clean or replace the vehicle air filter.")
            recommendations.append("Inspect fuel injection system for irregular spray patterns.")
            recommendations.append("Repeat the emission inspection after vehicle servicing.")
            recommendations.append("Perform detailed electronic engine diagnostics if elevated levels persist.")
        elif result == "RETEST REQUIRED":
            recommendations.append("Inspect intake air filter element and exhaust manifold connection.")
            recommendations.append("Allow engine to reach full operating temperature and repeat measurement.")
            recommendations.append("Check engine spark plugs and fuel filter.")
        else:
            recommendations.append("Sensors indicate normal emission profile. No immediate maintenance indicated.")
            recommendations.append("Maintain routine scheduled vehicle maintenance.")

        duration = f"{total_samples * 10 // 60} min {total_samples * 10 % 60} sec" if total_samples > 0 else "1 min 0 sec"

        return {
            "emission_score": emission_score,
            "result": result,
            "confidence": confidence_str,
            "inspection_duration": duration,
            "sensors": sensors_summary,
            "sample_summary": {
                "total_samples": total_samples,
                "average": summary_avg,
                "minimum": summary_min,
                "maximum": summary_max,
                "stability": confidence_str,
            },
            "readings_series": series,
            "possible_causes": causes,
            "recommendations": recommendations,
            "normalization": {
                "model": "baseline-relative-raw-adc" if use_baseline_normalization else "demo-prototype",
                "mq7_relative": mq7_relative,
                "mq135_relative": mq135_relative,
                "mq7_norm": mq7_norm,
                "mq135_norm": mq135_norm,
                "pollution_index": pollution_index,
            },
        }
