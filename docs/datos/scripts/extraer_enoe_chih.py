import json
import sys

estados = sys.argv[1]   # occ_por_estado.json (drilldown Occupation,State)
nacional = sys.argv[2]  # occ_geo_08000.json (drilldown Occupation, total nacional)
ids = {2231, 2241, 2242, 2252, 2253, 2271, 2272, 2513, 2522, 2641, 2643,
       2651, 2811, 2821, 7212, 8123, 2630}

with open(estados, encoding="utf-8") as f:
    est = json.load(f)["data"]
with open(nacional, encoding="utf-8") as f:
    nat = json.load(f)["data"]

nat_map = {r["Occupation ID"]: r for r in nat}
for r in est:
    if r.get("State") == "Chihuahua" and r["Occupation ID"] in ids:
        n = nat_map.get(r["Occupation ID"], {})
        print(
            r["Occupation ID"], "|", r["Occupation"], "| CHIH:",
            round(r["Monthly Wage"], 2), "| wf", r["Workforce"],
            "| NAL:", round(n.get("Monthly Wage", 0), 2), "| wf", n.get("Workforce"),
        )
