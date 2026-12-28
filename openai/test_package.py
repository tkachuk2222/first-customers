"""Offline packaging checks. Run with python -B openai/test_package.py."""

import io
import json
import struct
import unittest
import zipfile

import package

URL = "https://planner.example.org/mcp"


class PackageTests(unittest.TestCase):
    def setUp(self):
        self.payload = package.build(URL)
        self.zip = zipfile.ZipFile(io.BytesIO(self.payload))
        self.addCleanup(self.zip.close)
        self.manifest = json.loads(self.zip.read(".codex-plugin/plugin.json"))

    def test_only_reviewed_inputs(self):
        self.assertEqual(self.payload, package.build(URL))
        self.assertIsNone(self.zip.testzip())
        skills = {"find-first-customers", "define-icp", "write-cold-email",
                  "cold-email-audit", "find-buying-signals"}
        expected = {"LICENSE", ".codex-plugin/plugin.json", ".mcp.json",
                    "assets/icon.png", "assets/logo.png"}
        for name in skills:
            path = f"skills/{name}/SKILL.md"
            expected.add(path)
            text = self.zip.read(path).decode()
            self.assertTrue(text.startswith(f"---\nname: {name}\ndescription: "))
            self.assertIn(package.GUARD, text)
            self.assertNotIn("https://", text)
        self.assertCountEqual(self.zip.namelist(), expected)
        planner = self.zip.read("skills/find-first-customers/SKILL.md").decode()
        for term in ("browse_us_industries", "compare_us_markets", "under-20",
                     "20-99", "100-499", "500+", "suppressed", "explicitly ask"):
            self.assertIn(term, planner)

    def test_remote(self):
        config = json.loads(self.zip.read(self.manifest["mcpServers"].removeprefix("./")))
        self.assertEqual(config, {"mcpServers": {"first-customers": {
            "url": URL, "extensions": {"com.openai": {"auth": {"type": "none"}}}
        }}})
        for bad in ("http://example.org/mcp", "https://localhost/mcp",
                    "https://user@example.org/mcp", URL + "?key=x", URL + "#fragment",
                    "https://example.org/", "https://127.0.0.1/mcp", URL + "\n"):
            with self.assertRaises(ValueError):
                package.build(bad)
        with self.assertRaises(ValueError):
            package.save(URL, package.ROOT / "unwanted.zip")

    def test_listing(self):
        self.assertEqual(self.manifest["name"], "first-customers")
        self.assertEqual(self.manifest["version"], "1.1.0")
        ui = self.manifest["interface"]
        for key, limit in {"displayName": 30, "shortDescription": 30,
                           "longDescription": 4000, "developerName": 80}.items():
            self.assertTrue(0 < len(ui[key]) <= limit)
        self.assertTrue(0 < len(set(ui["defaultPrompt"])) == len(ui["defaultPrompt"]) <= 3)
        for prompt in ui["defaultPrompt"]:
            self.assertTrue(0 < len(prompt) <= 128 and "@" not in prompt)
        for key in ("websiteURL", "supportURL", "termsOfServiceURL", "privacyPolicyURL"):
            url = ui[key]
            self.assertTrue(url.startswith("https://github.com/tkachuk2222/first-customers"))
            if "/blob/main/" in url:
                self.assertTrue((package.ROOT / url.split("/blob/main/")[1]).is_file())
        for key in ("logo", "composerIcon"):
            png = self.zip.read(ui[key].removeprefix("./"))
            self.assertTrue(png.startswith(b"\x89PNG\r\n\x1a\n"))
            width, height = struct.unpack(">II", png[16:24])
            self.assertTrue(48 <= width == height <= 4096 and len(png) <= 5 * 1024**2)

    def test_review(self):
        metadata = self.manifest["extensions"]["com.openai"]
        self.assertTrue(metadata["publication"]["release_notes"])
        cases = metadata["review"]["test_cases"]
        self.assertEqual(len(cases["positive"]), 5)
        self.assertEqual(len(cases["negative"]), 3)
        prompts = set()
        for case in cases["positive"] + cases["negative"]:
            self.assertTrue(case["description"] and case["prompt"])
            prompts.add(case["prompt"])
        self.assertEqual(len(prompts), 8)
        for case in cases["positive"]:
            self.assertTrue(case["expected_behavior"] and case["tools_triggered"])
            for name in case["tools_triggered"].split(", "):
                self.assertIn(name, {"browse_us_industries", "compare_us_markets"})


if __name__ == "__main__":
    unittest.main()
