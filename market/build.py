"""Rebuild data.json from the 2023 Census County Business Patterns release.

Run python -B market/build.py from the repository root. No packages or keys
required. See the State File and the linked industry references and layout at
https://www.census.gov/data/datasets/2023/econ/cbp/2023-cbp.html
"""

import csv
import hashlib
import io
import json
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile


ROOT = "https://www2.census.gov/programs-surveys/cbp/"
STATE = "datasets/2023/cbp23st.zip"
LABELS = "technical-documentation/reference/naics-descriptions/naics2017.txt"
HASHES = {
    STATE: "9fc306ecc4f9633092e2432c2db2acdf53798da0480e6f6beeb953d583b41ede",
    LABELS: "959b8801c56df74a330bf02f853f7d389b1710d619fa5dd63577a36f783b7483",
}

# State FIPS codes for the 50 states and DC. Territories use a separate file.
USPS = dict(pair.split(":") for pair in """
01:AL 02:AK 04:AZ 05:AR 06:CA 08:CO 09:CT 10:DE 11:DC 12:FL 13:GA
15:HI 16:ID 17:IL 18:IN 19:IA 20:KS 21:KY 22:LA 23:ME 24:MD 25:MA
26:MI 27:MN 28:MS 29:MO 30:MT 31:NE 32:NV 33:NH 34:NJ 35:NM 36:NY
37:NC 38:ND 39:OH 40:OK 41:OR 42:PA 44:RI 45:SC 46:SD 47:TN 48:TX
49:UT 50:VT 51:VA 53:WA 54:WV 55:WI 56:WY
""".split())
STATES = sorted(USPS.values())
BINS = ("n<5", "n5_9", "n10_19", "n20_49", "n50_99", "n100_249",
        "n250_499", "n500_999", "n1000")


def download(path):
    with urlopen(ROOT + path, timeout=60) as response:
        content = response.read(16 * 1024 * 1024)
    if hashlib.sha256(content).hexdigest() != HASHES[path]:
        raise ValueError(f"Unexpected Census file, review before updating: {path}")
    return content


def aggregate(rows, names):
    industries = {}
    for row in rows:
        code = row["naics"]
        # Exclude higher-level rollups and breakdowns by legal organization.
        if row["lfo"] != "-" or len(code) != 6 or not code.isdigit():
            continue
        if code not in industries:
            industries[code] = [names[code], [None] * len(STATES)]
        by_state = industries[code][1]
        index = STATES.index(USPS[row["fipstate"]])
        if by_state[index] is not None:
            raise ValueError(f"Duplicate row for {code} in {STATES[index]}")
        total = int(row["est"])
        # N means unavailable or not comparable. Never reconstruct missing cells.
        bins = [None if row[key] == "N" else int(row[key]) for key in BINS]
        known = [count for count in bins if count is not None]
        if any(n < 0 for n in known) or sum(known) > total:
            raise ValueError(f"Inconsistent counts for {code} in {STATES[index]}")
        by_state[index] = [total, *bins]
    return {"states": STATES, "industries": industries}


def main():
    labels = csv.DictReader(io.StringIO(download(LABELS).decode("cp1252")))
    names = {row["NAICS"]: row["DESCRIPTION"].strip() for row in labels}
    with ZipFile(io.BytesIO(download(STATE))) as archive:
        with archive.open("cbp23st.txt") as stream:
            data = aggregate(csv.DictReader(io.TextIOWrapper(stream, "ascii")), names)
    output = json.dumps(data, sort_keys=True, separators=(",", ":")) + "\n"
    Path(__file__).with_name("data.json").write_bytes(output.encode("ascii"))


if __name__ == "__main__":
    main()
