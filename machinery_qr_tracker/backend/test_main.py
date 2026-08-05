import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import main as backend_main


class LiveLocationUrlTests(unittest.TestCase):
    def test_build_live_location_url_uses_machine_id(self):
        self.assertEqual(
            backend_main.build_live_location_url("CAT-101"),
            "http://localhost:8001/?machine=CAT-101",
        )

    def test_build_live_location_url_supports_custom_base_url(self):
        self.assertEqual(
            backend_main.build_live_location_url("CAT-205", "http://localhost:8002"),
            "http://localhost:8002/?machine=CAT-205",
        )


if __name__ == "__main__":
    unittest.main()
