"""Refresh the last validated national House polling snapshot."""
import json
import re
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from urllib.request import Request, urlopen

from bs4 import BeautifulSoup

URL = "https://en.wikipedia.org/wiki/Opinion_polling_for_the_next_Australian_federal_election"
OUT = Path("assets/js/national-polls.js")
PREFIX = "window.NATIONAL_POLLS = "


def collect(html):
    soup = BeautifulSoup(html, "html.parser")
    for note in soup.select("sup"):
        note.decompose()
    polls = {}
    for table in soup.select("table.wikitable"):
        rows = table.select("tr")
        header = rows[0].get_text(" ", strip=True)
        if "Polling firm" not in header or "Primary vote" not in header:
            continue
        year = table.find_previous(["h2", "h3", "h4"]).get_text(strip=True)
        if not year.isdigit() or int(year) < 2026:
            continue
        parties = [c.get_text(strip=True) for c in rows[1].find_all("th")]
        if parties[:5] != ["ALP", "L/NP", "Grn", "ONP", "Others"]:
            raise ValueError(f"Review changed national table headers for {year}: {parties}")
        for row in rows:
            cells = row.find_all(["td", "th"], recursive=False)
            if len(cells) < 10:
                continue
            values = [c.get_text(" ", strip=True) for c in cells]
            end = re.search(r"(\d{1,2}\s+[A-Za-z]{3})$", values[0])
            if not end:
                continue
            day = datetime.strptime(end[1] + " " + year, "%d %b %Y").replace(tzinfo=timezone.utc)
            if day.date() > date.today():
                continue
            combined = cells[6].get("colspan") == "2"
            shares = values[5:10 if combined else 11]
            if not all(re.fullmatch(r"\d+(?:\.\d+)?%", s) for s in shares):
                continue
            shares = [float(s[:-1]) for s in shares]
            if abs(sum(shares) - 100) > 2 or max(shares) > 100:
                continue
            firm = values[1]
            if not re.fullmatch(r"[\w .&/’'()-]{1,80}", firm):
                raise ValueError(f"Unexpected pollster name: {firm}")
            sample = values[4].replace(",", "")
            if not sample.isdigit():
                continue
            if combined:
                shares.insert(2, None)
            polls[(day, firm)] = dict(p=firm, d=day.strftime("%d %b %Y"), ts=int(day.timestamp()), n=int(sample), v=shares)
    if not polls:
        raise ValueError("No valid national polls")
    latest = max(day for day, _ in polls)
    recent = {}
    for (day, firm), poll in sorted(polls.items(), reverse=True):
        if latest - day <= timedelta(days=28):
            recent.setdefault(firm, poll)
    if len(recent) < 3:
        raise ValueError("Fewer than three recent polling firms")
    totals = [0.] * 5
    for poll in recent.values():
        alp, lib, nat, grn, on, other = poll["v"]
        groups = [alp, lib + (nat or 0), grn, on, other]
        for i, share in enumerate(groups):
            totals[i] += 100 * share / sum(groups)
    return dict(cutoff=latest.strftime("%d %B %Y").lstrip("0"), average=[round(x/len(recent), 4) for x in totals],
                firms=sorted(recent), polls=[polls[key] for key in sorted(polls, reverse=True)])


if __name__ == "__main__":
    request = Request(URL, headers={"User-Agent": "Australia2028ElectionSimulator/1.0 (https://electionsimulator2028.au)"})
    with urlopen(request, timeout=45) as response:
        snapshot = collect(response.read())
    if OUT.exists():
        previous = json.loads(OUT.read_text().removeprefix(PREFIX).rstrip(";\n"))
        if previous["polls"][0]["ts"] > snapshot["polls"][0]["ts"]:
            raise ValueError("Source is older than the saved snapshot")
    OUT.write_text(PREFIX + json.dumps(snapshot, ensure_ascii=True, indent=1) + ";\n")
    print(snapshot["cutoff"], snapshot["firms"], snapshot["average"])
