"""Offline checks. Run python -B market/test_build.py."""

import json
from pathlib import Path
import unittest

if __package__:
    from .build import BINS, STATES, aggregate
else:
    from build import BINS, STATES, aggregate


class Snapshot(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        data = json.loads(Path(__file__).with_name("data.json").read_bytes())
        cls.states = data["states"]
        cls.industries = data["industries"]

    def test_coverage(self):
        self.assertEqual(self.states, STATES)
        self.assertEqual(len(set(self.states)), 51)
        self.assertIn("DC", self.states)
        self.assertEqual(len(self.industries), 968)
        rows = missing = 0
        for code, (name, counts) in self.industries.items():
            self.assertRegex(code, r"^[0-9]{6}$")
            self.assertTrue(name.strip())
            self.assertEqual(len(counts), 51)
            for entry in counts:
                if entry is None:
                    continue
                rows += 1
                total, *bins = entry
                self.assertEqual(len(bins), 9)
                known = [count for count in bins if count is not None]
                missing += 9 - len(known)
                self.assertTrue(all(type(n) is int and n >= 0 for n in entry if n is not None))
                self.assertLessEqual(sum(known), total)
                if None not in bins:
                    self.assertEqual(sum(known), total)
        self.assertEqual((rows, missing), (38039, 218213))

    def test_accounting_offices(self):
        name, entries = self.industries["541211"]
        self.assertEqual(name, "Offices of Certified Public Accountants")
        for state, expected in {"CA": 358, "TX": 204, "FL": 202, "NY": 156}.items():
            entry = entries[self.states.index(state)]
            self.assertEqual(entry[4] + entry[5], expected)
        self.assertEqual(entries[self.states.index("CA")],
                         [7542, 5189, 1321, 585, 256, 102, 62, 12, 8, 7])

    def test_missing_state_and_bin(self):
        _, entries = self.industries["113110"]
        self.assertIsNone(entries[self.states.index("AK")])
        self.assertEqual(entries[self.states.index("AL")],
                         [49, 32, 9, 6, None, None, None, None, None, None])


class Build(unittest.TestCase):
    names = {"541211": "CPA"}
    row = dict.fromkeys(BINS, "N") | {
        "fipstate": "06", "lfo": "-", "naics": "541211", "est": "10",
        "n<5": "0", "n5_9": "8",
    }

    def test_rollups_and_missing_cells(self):
        rows = [self.row, self.row | {"lfo": "C"}, self.row | {"naics": "54121/"}]
        data = aggregate(rows, self.names)
        by_state = data["industries"]["541211"][1]
        self.assertEqual(by_state[STATES.index("CA")][:4], [10, 0, 8, None])

    def test_invalid_or_duplicate(self):
        for rows in ([self.row] * 2, [self.row | {"est": "7"}],
                     [self.row | {"n5_9": "?"}], [self.row | {"n5_9": "-1"}]):
            with self.assertRaises(ValueError):
                aggregate(rows, self.names)


if __name__ == "__main__":
    unittest.main()
