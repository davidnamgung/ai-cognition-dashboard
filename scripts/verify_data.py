"""Sanity checks for data/study_results.json.

Checks that every demographic breakdown adds up to the sample size, that the
derived totals equal the sum of the published paths, and that each indirect
path is close to the product of its two legs. Optionally compares the numbers
against a text copy of the paper:

    python scripts/verify_data.py
    python scripts/verify_data.py --paper paper.txt   # pdftotext -layout paper.pdf paper.txt
"""
import argparse, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
d = json.loads((ROOT / "data" / "study_results.json").read_text(encoding="utf-8"))
problems = []

n = d["source"]["valid_n"]
for key, counts in d["demographics"].items():
    total = sum(counts.values())
    if total != n:
        problems.append(f"demographics.{key} sums to {total}, expected {n}")

paths = {p["id"]: p for p in d["structural"]["paths"]}
tot = d["derived_by_us"]["total_effect_on_CD"]
for k, direct, indirect in [("DL", "H1", "H6"), ("AC", "H2", "H7")]:
    s = round(paths[direct]["beta"] + paths[indirect]["beta"], 2)
    if abs(s - tot[k]) > 1e-9:
        problems.append(f"derived total for {k} is {tot[k]}, but {direct}+{indirect} = {s}")
for ind, a, b in [("H6", "H3", "H5"), ("H7", "H4", "H5")]:
    prod = paths[a]["beta"] * paths[b]["beta"]
    if abs(prod - paths[ind]["beta"]) > 0.01:
        problems.append(f"{ind} = {paths[ind]['beta']} but {a} x {b} = {prod:.3f}")
for p in paths.values():
    lo, hi = p["ci90"]
    if not lo <= p["beta"] <= hi:
        problems.append(f"{p['id']} beta {p['beta']} is outside its range {lo} to {hi}")

ap = argparse.ArgumentParser(); ap.add_argument("--paper"); args = ap.parse_args()
if args.paper:
    txt = Path(args.paper).read_text(encoding="utf-8", errors="ignore")
    for it in d["measurement"]["items"]:
        m = re.search(r"^\s*" + it["item"] + r"\s+([0-9.]+)", txt, re.M)
        if not m or float(m.group(1)) != it["loading"]:
            problems.append(f"loading {it['item']}: paper {m and m.group(1)}, data {it['loading']}")
    rows = re.findall(r"^\s*(H\d)\.\s+[A-Z →]+?\s+([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)\s+[0-9.]+\s+([0-9.]+)\s+([0-9.]+)", txt, re.M)
    for hid, b_, sd, t, lo, hi in rows:
        p = paths[hid]
        if (float(b_), float(sd), float(t), float(lo), float(hi)) != (p["beta"], p["sd"], p["t"], *p["ci90"]):
            problems.append(f"{hid} differs from the paper's Table 6")
    print(f"Compared {len(d['measurement']['items'])} loadings and {len(rows)} hypothesis rows against the paper.")

if problems:
    print("Problems found:"); [print(" -", p) for p in problems]; sys.exit(1)
print("All checks passed.")
