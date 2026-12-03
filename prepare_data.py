#!/usr/bin/env python3
"""Compute every number the HW3 views need from data/quarterly.csv.

Python does the calculation; the web page (D3.js) only reads the CSV files
written here and draws them. Standard library only.

Outputs
  data/calculated.csv  one row per quarter: amounts and both ratios
  data/pairs.csv       every ordered pair of quarters (earlier -> later):
                       growth rates and ratio changes for the comparison view
"""

from __future__ import annotations

import csv
from itertools import combinations
from pathlib import Path

BASE = Path(__file__).resolve().parent
DATA = BASE / "data"
QUARTERS = ["2025Q1", "2025Q2", "2025Q3", "2025Q4", "2026Q1", "2026Q2", "2026Q3"]

CALC_FIELDS = ["quarter", "revenue_usd_millions", "compute_infrastructure_usd_millions",
               "expense_per_100_revenue", "revenue_per_1_expense"]
PAIR_FIELDS = ["from_quarter", "to_quarter", "revenue_growth_pct", "expense_growth_pct",
               "expense_per_100_revenue_from", "expense_per_100_revenue_to",
               "expense_per_100_revenue_diff", "revenue_per_1_expense_diff",
               "revenue_per_1_expense_factor", "revenue_per_1_expense_growth_pct"]


def read_data() -> list[dict]:
    """Read the source amounts, add both ratios, and validate them."""
    with (DATA / "quarterly.csv").open(encoding="utf-8", newline="") as stream:
        rows = list(csv.DictReader(stream))
    for row in rows:
        row["revenue_usd_millions"] = int(row["revenue_usd_millions"])
        row["compute_infrastructure_usd_millions"] = int(row["compute_infrastructure_usd_millions"])
        revenue = row["revenue_usd_millions"]
        expense = row["compute_infrastructure_usd_millions"]
        assert revenue > 0 and expense > 0, "Amounts must be positive."
        row["expense_per_100_revenue"] = expense / revenue * 100
        row["revenue_per_1_expense"] = revenue / expense
    assert [row["quarter"] for row in rows] == QUARTERS, \
        "The seven quarters must remain complete and chronological."
    for row in rows:
        assert abs(row["expense_per_100_revenue"] * row["revenue_per_1_expense"] - 100) < 1e-9
    assert round(rows[0]["expense_per_100_revenue"], 1) == 251.1
    q2, q3 = rows[-2:]
    assert round(q2["expense_per_100_revenue"], 1) == 48.1
    assert round(q3["expense_per_100_revenue"], 1) == 58.2
    return rows


def growth(before: float, after: float) -> float:
    return (after / before - 1) * 100


def compute_pairs(rows: list[dict]) -> list[dict]:
    pairs = []
    for a, b in combinations(rows, 2):
        pairs.append({
            "from_quarter": a["quarter"],
            "to_quarter": b["quarter"],
            "revenue_growth_pct": growth(a["revenue_usd_millions"], b["revenue_usd_millions"]),
            "expense_growth_pct": growth(a["compute_infrastructure_usd_millions"],
                                         b["compute_infrastructure_usd_millions"]),
            "expense_per_100_revenue_from": a["expense_per_100_revenue"],
            "expense_per_100_revenue_to": b["expense_per_100_revenue"],
            "expense_per_100_revenue_diff": b["expense_per_100_revenue"] - a["expense_per_100_revenue"],
            "revenue_per_1_expense_diff": b["revenue_per_1_expense"] - a["revenue_per_1_expense"],
            "revenue_per_1_expense_factor": b["revenue_per_1_expense"] / a["revenue_per_1_expense"],
            "revenue_per_1_expense_growth_pct": growth(a["revenue_per_1_expense"], b["revenue_per_1_expense"]),
        })
    assert len(pairs) == len(rows) * (len(rows) - 1) // 2
    latest = pairs[-1]
    assert (latest["from_quarter"], latest["to_quarter"]) == ("2026Q2", "2026Q3")
    assert round(latest["revenue_growth_pct"], 1) == 46.7
    assert round(latest["expense_growth_pct"], 1) == 77.5
    assert round(latest["expense_per_100_revenue_diff"], 1) == 10.1
    assert round(latest["revenue_per_1_expense_growth_pct"], 1) == -17.3
    first_last = next(p for p in pairs if p["from_quarter"] == QUARTERS[0] and p["to_quarter"] == QUARTERS[-1])
    assert round(first_last["revenue_per_1_expense_factor"], 1) == 4.3
    return pairs


def write_csv(path: Path, fields: list[str], records: list[dict]) -> None:
    with path.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(records)


def build() -> list[dict]:
    """Read, validate, and write both CSV files. Returns the quarter rows."""
    rows = read_data()
    pairs = compute_pairs(rows)
    write_csv(DATA / "calculated.csv", CALC_FIELDS, rows)
    write_csv(DATA / "pairs.csv", PAIR_FIELDS, pairs)
    return rows


def main() -> None:
    rows = build()
    print(f"Verified {len(rows)} quarters, reciprocal identities, latest change, and growth rates.")
    print("Created data/calculated.csv and data/pairs.csv.")


if __name__ == "__main__":
    main()
