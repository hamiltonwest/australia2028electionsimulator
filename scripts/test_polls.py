import copy
from io import BytesIO
from unittest.mock import Mock
from urllib.error import HTTPError
from datetime import date
from pathlib import Path
import runpy
import unittest

ROOT = Path(__file__).parent
api = runpy.run_path(str(ROOT / "update-polls.py"))
fixture = (ROOT / "fixtures/national-polls.html").read_text()


class PollImport(unittest.TestCase):
    def parse(self, html=fixture):
        return api["collect"](html, date(2027, 1, 3))

    def test_actual_layout(self):
        data = self.parse()
        self.assertEqual(data["polls"][0]["fieldwork"], "24 Nov–1 Dec 2026")
        self.assertEqual(data["polls"][0]["tpp"], [50, 50])
        self.assertEqual(data["polls"][0]["v"][1:3], [23, None])
        self.assertEqual(data["polls"][1]["v"][1:3], [22.5, 4])
        self.assertAlmostEqual(sum(data["weights"]), 1)
        self.assertAlmostEqual(sum(data["average"]), 100, places=2)

    def test_year_and_missing_sample(self):
        data = self.parse(fixture.replace("24 Nov–1 Dec", "28 Dec 2026–2 Jan 2027").replace("1,500", "—"))
        self.assertEqual(data["cutoff"], "2 January 2027")
        self.assertIsNone(data["polls"][0]["n"])

    def test_correction_and_partial_source(self):
        old = self.parse()
        new = self.parse(fixture.replace("24%", "24.5%", 1))
        api["record"](new, old)
        self.assertIn("Corrected YouGov", str(new["history"][-1]["changes"]))
        short = copy.deepcopy(new)
        short["polls"] = short["polls"][:1]
        with self.assertRaises(ValueError):
            api["record"](short, new)

    def test_skipped_poll_warnings(self):
        today = date(2027, 1, 3)
        for fieldwork, expected in [("5 Oct", True), ("4 Oct", False), ("Late December", True),
                                    ("Late July", False), ("2 Jan 2028", False)]:
            with self.subTest(fieldwork=fieldwork):
                row = f"<tr><td>{fieldwork}</td><td>Example firm</td><td>Online</td></tr>"
                warnings = []
                data = api["collect"](fixture.replace("</tbody>", row + "</tbody>"), today, warnings.append)
                self.assertEqual(len(warnings), int(expected))
                if warnings:
                    self.assertIn("Example firm", warnings[0])
                    self.assertIn(fieldwork, warnings[0])
                self.assertEqual(data["average"], self.parse()["average"])

    def test_bad_recent_primary_total(self):
        warnings = []
        data = api["collect"](fixture.replace("24%", "80%", 1), date(2027, 1, 3), warnings.append)
        self.assertEqual(len(warnings), 1)
        self.assertIn("YouGov", warnings[0])
        self.assertIn("invalid primary total", warnings[0])
        self.assertTrue(data["rejected"])

    def test_disappearing_contributor(self):
        old = self.parse()
        new = copy.deepcopy(old)
        missing = new["polls"].pop(1)
        warnings = []
        api["record"](new, old, warnings.append)
        self.assertEqual(len(warnings), 1)
        self.assertIn(missing["p"], warnings[0])
        self.assertIn("contributed to the previous average", warnings[0])

    def test_unchanged_publication_and_age_out(self):
        old = self.parse()
        api["record"](old, self.parse())
        next_day = api["collect"](fixture, date(2027, 1, 4))
        api["record"](next_day, old)
        self.assertEqual(api["published_values"](old), api["published_values"](next_day))
        later = api["collect"](fixture, date(2027, 2, 19))
        api["record"](later, old)
        self.assertNotEqual(api["published_values"](old), api["published_values"](later))
        self.assertTrue(any("Aged out" in change for change in later["history"][-1]["changes"]))

    def test_transient_retries(self):
        limited = HTTPError("https://example.org", 429, "", {"Retry-After": "7"}, None)
        fetch = Mock(side_effect=[limited, TimeoutError(), BytesIO(b"polls")])
        sleep = Mock()
        self.assertEqual(api["fetch_page"](fetch, sleep), b"polls")
        self.assertEqual([call.args[0] for call in sleep.call_args_list], [7, 4])
        fetch = Mock(side_effect=TimeoutError())
        with self.assertRaises(TimeoutError):
            api["fetch_page"](fetch, sleep)
        self.assertEqual(fetch.call_count, 3)
        fetch = Mock(side_effect=HTTPError("", 404, "", {}, None))
        with self.assertRaises(HTTPError):
            api["fetch_page"](fetch, sleep)
        self.assertEqual(fetch.call_count, 1)

    def test_campaign_half_life(self):
        half = api["half_life"]
        self.assertEqual(half(date(2027, 1, 3)), 28)
        self.assertEqual(half(date(2028, 4, 1), "2028-05-20"), 28)
        self.assertEqual(half(date(2028, 4, 20), "2028-05-20"), 7)
        self.assertEqual(half(date(2028, 5, 21), "2028-05-20"), 28)
        self.assertEqual(self.parse()["half"], 28)

if __name__ == "__main__":
    unittest.main()
