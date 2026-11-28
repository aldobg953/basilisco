import json
import re
import sys

path = sys.argv[1]
with open(path, encoding="utf-8") as f:
    data = json.load(f)["data"]

pat = re.compile(
    r"electronic|mechanical engineer|electrical engineer|industrial engineer|"
    r"welder|cnc|machine (tool|operator)|nurs|software|programmer|computer|"
    r"agronom|agricultur|customs|aeronaut|aerospace|aircraft|logistic|"
    r"mechatron|quality|laborat|technician",
    re.I,
)
for r in data:
    occ = r.get("Occupation", "")
    if pat.search(occ):
        print(r.get("Occupation ID"), "|", occ, "|", round(r.get("Monthly Wage") or 0, 2), "|", r.get("Workforce"))
