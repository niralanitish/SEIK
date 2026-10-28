import pytest

from backend.app.processors.emission_processor import EmissionProcessor


def readings(mq7: float, mq135: float) -> list[dict]:
    return [
        {
            "sensor_name": sensor_name,
            "raw_value": value,
            "processed_value": value,
            "sample_number": sample_number,
        }
        for sample_number in range(1, 21)
        for sensor_name, value in (("mq7", mq7), ("mq135", mq135))
    ]


def process(mq7: float, mq135: float) -> dict:
    return EmissionProcessor().process(
        readings(mq7, mq135),
        mq7_baseline=400.0,
        mq135_baseline=400.0,
        use_baseline_normalization=True,
    )


def test_real_example_uses_baseline_relative_scoring():
    result = process(462.5, 522.4)
    normalization = result["normalization"]

    assert normalization["mq7_relative"] == pytest.approx(0.15625)
    assert normalization["mq135_relative"] == pytest.approx(0.306)
    assert normalization["mq7_norm"] == pytest.approx(0.0625)
    assert normalization["mq135_norm"] == pytest.approx(0.102)
    assert normalization["pollution_index"] == pytest.approx(0.0783)
    assert result["emission_score"] == 92
    assert result["result"] == "PROBABLE PASS"


def test_score_is_100_when_averages_equal_baselines():
    result = process(400.0, 400.0)

    assert result["emission_score"] == 100
    assert result["result"] == "PROBABLE PASS"


def test_score_decreases_progressively_as_readings_rise():
    baseline = process(400.0, 400.0)
    example = process(462.5, 522.4)
    elevated = process(800.0, 800.0)
    high = process(1400.0, 1600.0)

    assert [
        baseline["emission_score"],
        example["emission_score"],
        elevated["emission_score"],
        high["emission_score"],
    ] == [100, 92, 63, 0]


@pytest.mark.parametrize(
    ("mq7_baseline", "mq135_baseline"),
    [(None, 400.0), (400.0, None), (0.0, 400.0), (400.0, 0.0)],
)
def test_invalid_or_missing_baseline_never_uses_legacy_formula(
    mq7_baseline,
    mq135_baseline,
):
    with pytest.raises(ValueError, match="requires finite, positive"):
        EmissionProcessor().process(
            readings(462.5, 522.4),
            mq7_baseline=mq7_baseline,
            mq135_baseline=mq135_baseline,
            use_baseline_normalization=True,
        )
