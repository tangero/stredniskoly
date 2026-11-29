#!/usr/bin/env python3
"""Kontrola 4: nová síťová volání (pravidlo 7 v `CLAUDE.md`).

Ve všech souborech kódu v `src/` a `scripts/` (`.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`,
`.mts`, `.py`, `.sh`, bez testů) najde domény v adresách `http(s)://…` a `ws(s)://…` mimo komentáře
a docstringy a porovná je se seznamem `scripts/pravidla/povolene-servery.json`. Každá doména
v seznamu má účel (volání, nebo jen odkaz) a odkaz na dokumentaci. Doména mimo seznam je nález:
nový zdroj patří do `docs/zdroje-dat.md` a nové volání se přidává jen podle zadání.

Prohledávají se všechny soubory, ne jen ty se zjevným voláním (`fetch`, `https.get`, `curl`…):
adresa uložená v konstantě jednoho modulu a volaná z jiného by jinak zůstala skrytá a volání se
dá zapsat příliš mnoha způsoby (načtení skriptu `<script src>`, `sendBeacon`, `WebSocket`).

Adresu složenou za běhu (proměnná prostředí, hodnota z dat) kontrola nevidí; tu hlídá review.

    python3 scripts/pravidla/sit.py           # kontrola, nenulový návrat při novém nálezu
    python3 scripts/pravidla/sit.py --obnov   # vědomé přepsání základu
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import spolecne  # noqa: E402
from spolecne import KOREN, Nalez  # noqa: E402

ZAKLAD = spolecne.SLOZKA / "sit-zaklad.json"
POVOLENE = spolecne.SLOZKA / "povolene-servery.json"
SLOZKY = ("src", "scripts")
PRIPONY = {".ts", ".tsx", ".mjs", ".js", ".jsx", ".cjs", ".mts", ".py", ".sh"}
PRESKOCIT = {"node_modules", ".next", "__pycache__"}

ADRESA = re.compile(r"(?:https?|wss?)://([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})")
# Smyšlené domény (RFC 2606 a obdoba pro .cz) nikam nevolají: doména sama nebo její poddomény.
SMYSLENE = ("example.cz", "example.com", "example.org", "test", "invalid", "example", "localhost")


def je_smyslena(domena: str) -> bool:
    """Vrátí, zda doména patří pod smyšlenou doménu (hranicí je tečka: `myexample.com` nepatří)."""
    return any(domena == d or domena.endswith("." + d) for d in SMYSLENE)


def nacti_povolene() -> set[str]:
    """Načte povolené domény (malými písmeny)."""
    if not POVOLENE.exists():
        return set()
    data = json.loads(POVOLENE.read_text(encoding="utf-8"))
    return {s["domena"].lower() for s in data.get("servery", [])}


def hledej() -> list[Nalez]:
    """Vrátí domény mimo seznam ve všech souborech kódu."""
    povolene = nacti_povolene()
    nalezy: list[Nalez] = []
    for slozka in SLOZKY:
        for soubor in sorted((KOREN / slozka).rglob("*")):
            if (soubor.suffix not in PRIPONY or not soubor.is_file() or ".test." in soubor.name
                    or PRESKOCIT & set(soubor.parts)):
                continue
            obsah = soubor.read_text(encoding="utf-8", errors="ignore")
            cesta = soubor.relative_to(KOREN).as_posix()
            for cislo, radek in spolecne.kod_bez_komentaru(
                    obsah, python=soubor.suffix == ".py", shell=soubor.suffix == ".sh"):
                for domena in {d.lower() for d in ADRESA.findall(radek)}:
                    if domena in povolene or je_smyslena(domena):
                        continue
                    nalezy.append(Nalez(
                        cesta, cislo, f"nové síťové volání nebo odkaz: doména {domena} není v seznamu povolených serverů",
                        "u volání zapiš zdroj do docs/zdroje-dat.md; doménu zapiš do scripts/pravidla/povolene-servery.json "
                        "s účelem (volání, nebo „Není volání“ u odkazu); nové volání jen podle zadání",
                        spolecne.otisk("sit", domena),
                    ))
    return nalezy


def main(argv: list[str] | None = None) -> int:
    return spolecne.spust(
        "kontrola nových síťových volání", ZAKLAD, hledej,
        "Zmrazený stav nálezů síťových volání (cesty a otisky domén). Dnešní domény jsou v povolene-servery.json, "
        "základ je proto prázdný; obnova jen přes --obnov s odůvodněním v commitu.",
        argv,
    )


if __name__ == "__main__":
    sys.exit(main())
