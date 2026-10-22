import math
import random
from typing import List, Dict, Any

class DemoSensorGenerator:
    @staticmethod
    def generate_samples(sample_count: int = 20) -> List[Dict[str, Any]]:
        """
        Generates realistic simulated sensor reading sequence for DEMO MODE.
        """
        base_mq7 = 3.8
        base_mq135 = 210.0
        samples = []

        for i in range(1, sample_count + 1):
            # Smooth variation wave + small random jitter
            wave = math.sin(i / 2.5) * 0.5
            jitter_mq7 = random.uniform(-0.15, 0.15)
            mq7_val = round(max(2.5, min(5.0, base_mq7 + wave + jitter_mq7)), 1)

            jitter_mq135 = random.uniform(-5.0, 5.0)
            mq135_val = round(max(150.0, min(280.0, base_mq135 + wave * 25 + jitter_mq135)), 1)

            samples.append({
                "sample_number": i,
                "readings": {
                    "mq7": mq7_val,
                    "mq135": mq135_val
                }
            })

        return samples
