"""Společný tvar kontrol pravidel projektu (issue #559).

Každá kontrola je skript v `scripts/pravidla/`, který:

- vypíše nálezy jako `soubor:řádek: co je špatně. Oprava: …`,
- hlásí jen **nové** nálezy proti zmrazenému základu (`<kontrola>-zaklad.json`),
- skončí nenulovým návratem při novém nálezu,
- základ přepíše jen s přepínačem `--obnov` (odůvodnění patří do commitu).

Základ obsahuje jen cesty a otisky nálezů, nikdy jejich text.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

KOREN = Path(__file__).resolve().parent.parent.parent
SLOZKA = Path(__file__).resolve().parent


@dataclass(frozen=True)
class Nalez:
    """Jedno porušení pravidla.

    Attributes:
        cesta: Cesta souboru vůči kořenu repozitáře.
        radek: Číslo řádku (od 1).
        popis: Co je špatně, bez opsání citlivého textu.
        oprava: Jak to opravit.
        otisk: Stabilní otisk nálezu pro základ (není na řádku ani na textu závislý).
    """

    cesta: str
    radek: int
    popis: str
    oprava: str
    otisk: str


def otisk(*casti: str) -> str:
    """Vrátí krátký otisk textu; z otisku nejde text obnovit rozumnou cestou.

    Args:
        casti: Části, které nález jednoznačně určují.

    Returns:
        Prvních 12 znaků SHA-256.
    """
    return hashlib.sha256("\x1f".join(casti).encode("utf-8")).hexdigest()[:12]


# Po těchto znacích (a klíčových slovech) začíná `/` regulární výraz, ne dělení.
# `<` a `>` mezi nimi nejsou: v JSX je `</div>` uzavírací značka, ne regulární výraz.
PRAZDNE_ZAVORKY = re.compile(r"\{\s*\}")
PRED_REGEXEM = set("(,=:[!&|?{};+-*%~^")
KLICOVA_PRED_REGEXEM = {"return", "typeof", "case", "in", "of", "new", "delete", "void", "throw", "yield", "await"}


def _js_bez_komentaru(obsah: str) -> str:
    """Nahradí komentáře JavaScriptu (`//`, `/* … */`) mezerami a ponechá konce řádků.

    Prochází text stavovým automatem přes řetězce (`'`, `"`, šablonové `` ` `` včetně `${…}`),
    regulární výrazy a komentáře, takže `//` nebo `/*` uvnitř řetězce komentář nezačíná
    a obsah řetězců (adresy, vzory cest `'src/**/*.ts'`) zůstane beze změny.

    Omezení: regulární výraz se pozná podle předchozího znaku nebo klíčového slova (jako v běžných
    zvýrazňovačích kódu); řetězec v `'`/`"` a regulární výraz končí nejpozději koncem řádku, takže
    apostrof v textu JSX (`<p>it's</p>`) ovlivní nejvýš zbytek svého řádku.
    """
    ven: list[str] = []
    i, n = 0, len(obsah)
    stav = "kod"
    sablony: list[int] = []  # hloubka složených závorek pro každé otevřené `${`
    hloubka = 0
    posledni = ""  # poslední významný znak kódu
    slovo = ""  # poslední identifikátor kódu
    v_tride = False
    while i < n:
        z = obsah[i]
        dalsi = obsah[i + 1] if i + 1 < n else ""
        if stav == "kod":
            if z == "/" and dalsi == "/":
                stav = "radkovy"
                ven.append("  ")
                i += 2
                continue
            if z == "/" and dalsi == "*":
                stav = "blokovy"
                ven.append("  ")
                i += 2
                continue
            if z == "/" and (posledni == "" or posledni in PRED_REGEXEM or slovo in KLICOVA_PRED_REGEXEM):
                stav, v_tride = "regex", False
            elif z in "'\"":
                stav = z
            elif z == "`":
                stav = "`"
            elif z == "{":
                hloubka += 1
            elif z == "}":
                if sablony and hloubka == sablony[-1]:
                    sablony.pop()
                    hloubka -= 1
                    stav = "`"
                else:
                    hloubka -= 1
            ven.append(z)
            if z.isalnum() or z in "_$":
                slovo = slovo + z if posledni and (posledni.isalnum() or posledni in "_$") else z
                posledni = z
            elif not z.isspace():
                posledni, slovo = z, ""
            i += 1
            continue
        if stav == "radkovy":
            if z == "\n":
                stav = "kod"
                ven.append(z)
            else:
                ven.append(" ")
            i += 1
            continue
        if stav == "blokovy":
            if z == "*" and dalsi == "/":
                stav = "kod"
                ven.append("  ")
                i += 2
                continue
            ven.append("\n" if z == "\n" else " ")
            i += 1
            continue
        # řetězce, šablony a regulární výrazy: obsah se ponechá
        if z == "\\" and i + 1 < n and dalsi != "\n":
            ven.append(z + dalsi)
            i += 2
            continue
        ven.append(z)
        i += 1
        if stav in ("'", '"'):
            if z == stav or z == "\n":
                stav, posledni, slovo = "kod", "a", ""
        elif stav == "`":
            if z == "`":
                stav, posledni, slovo = "kod", "a", ""
            elif z == "$" and dalsi == "{":
                ven.append("{")
                i += 1
                hloubka += 1
                sablony.append(hloubka)
                stav, posledni, slovo = "kod", "{", ""
        elif stav == "regex":
            if z == "\n":
                stav, posledni, slovo = "kod", "", ""
            elif z == "[":
                v_tride = True
            elif z == "]":
                v_tride = False
            elif z == "/" and not v_tride:
                stav, posledni, slovo = "kod", "a", ""
    return "".join(ven)


def _python_bez_komentaru(obsah: str) -> list[str]:
    """Vrátí řádky Pythonu bez komentářů `#` (i na konci řádku) a bez docstringů.

    Docstring je řetězec, který tvoří celý příkaz (modul, třída, funkce). Ten se nekontroluje:
    je to dokumentace, ne kód. Při chybě tokenizace (neúplný soubor) se vynechají jen celé řádky
    začínající `#`.
    """
    import io
    import tokenize

    radky = obsah.splitlines()
    try:
        tokeny = list(tokenize.generate_tokens(io.StringIO(obsah).readline))
    except (tokenize.TokenError, SyntaxError, IndentationError):
        return ["" if r.lstrip().startswith("#") else r for r in radky]
    oriznout: dict[int, int] = {}
    vymazat: list[tuple[tuple[int, int], tuple[int, int]]] = []
    predchozi = tokenize.NEWLINE
    for k, tok in enumerate(tokeny):
        if tok.type == tokenize.COMMENT:
            oriznout[tok.start[0]] = tok.start[1]
            continue
        if tok.type in (tokenize.NL,):
            continue
        if tok.type == tokenize.STRING and predchozi in (tokenize.NEWLINE, tokenize.INDENT, tokenize.DEDENT,
                                                           tokenize.ENCODING):
            nasl = next((t for t in tokeny[k + 1:] if t.type not in (tokenize.COMMENT, tokenize.NL)), None)
            if nasl is None or nasl.type in (tokenize.NEWLINE, tokenize.ENDMARKER):
                vymazat.append((tok.start, tok.end))
        predchozi = tok.type
    for (r1, s1), (r2, s2) in vymazat:
        for r in range(r1, r2 + 1):
            radek = radky[r - 1]
            od = s1 if r == r1 else 0
            do = s2 if r == r2 else len(radek)
            radky[r - 1] = radek[:od] + " " * (do - od) + radek[do:]
    for r, sloupec in oriznout.items():
        radky[r - 1] = radky[r - 1][:sloupec]
    return radky


def _shell_bez_komentaru(obsah: str) -> list[str]:
    """Vrátí řádky shellu bez komentářů `#` (na začátku slova mimo uvozovky)."""
    vysledek = []
    for radek in obsah.splitlines():
        uvozovka = ""
        for j, z in enumerate(radek):
            if uvozovka:
                if z == uvozovka:
                    uvozovka = ""
            elif z in "'\"":
                uvozovka = z
            elif z == "#" and (j == 0 or radek[j - 1].isspace()):
                radek = radek[:j]
                break
        vysledek.append(radek)
    return vysledek


def kod_bez_komentaru(obsah: str, python: bool = False, shell: bool = False):
    """Vrátí dvojice (číslo řádku, řádek kódu) bez komentářů; prázdné řádky vynechá.

    Args:
        obsah: Text zdrojového souboru.
        python: Python: bez komentářů `#` (i na konci řádku) a bez docstringů.
        shell: Shell: bez komentářů `#`.
        Jinak JavaScript, TypeScript a JSX: bez `//`, `/* … */` a `{/* … */}`, i přes víc řádků;
        obsah řetězců zůstane (viz `_js_bez_komentaru`).
    """
    if python:
        radky = _python_bez_komentaru(obsah)
    elif shell:
        radky = _shell_bez_komentaru(obsah)
    else:
        radky = _js_bez_komentaru(obsah).split("\n")
    for cislo, radek in enumerate(radky, 1):
        radek = radek.rstrip("\r")
        # Z JSX komentáře `{/* … */}` zbydou jen prázdné závorky.
        if PRAZDNE_ZAVORKY.sub("", radek).strip():
            yield cislo, radek


def nacti_zaklad(soubor: Path) -> Counter:
    """Načte zmrazený základ jako počty výskytů dvojic (cesta, otisk).

    Otisk zapsaný v souboru vícekrát znamená víc známých výskytů téhož nálezu v souboru.
    """
    if not soubor.exists():
        return Counter()
    data = json.loads(soubor.read_text(encoding="utf-8"))
    return Counter((cesta, o) for cesta, otisky in data.get("nalezy", {}).items() for o in otisky)


def zapis_zaklad(soubor: Path, nalezy: list[Nalez], popis: str) -> None:
    """Přepíše základ aktuálním stavem; opakovaný výskyt zapíše otisk opakovaně."""
    po_souborech: dict[str, list[str]] = {}
    for n in nalezy:
        po_souborech.setdefault(n.cesta, []).append(n.otisk)
    data = {"popis": popis, "nalezy": {c: sorted(o) for c, o in sorted(po_souborech.items())}}
    soubor.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def nove_nalezy(nalezy: list[Nalez], znamy: Counter) -> list[Nalez]:
    """Vrátí nálezy nad rámec základu.

    Základ zná u každé dvojice (cesta, otisk) počet výskytů. Když jich v souboru přibude,
    je novým nálezem každý výskyt nad tento počet (v pořadí řádků ty poslední).
    """
    zbyva = Counter(znamy)
    nove = []
    for n in nalezy:
        klic = (n.cesta, n.otisk)
        if zbyva[klic] > 0:
            zbyva[klic] -= 1
        else:
            nove.append(n)
    return nove


def spust(nazev: str, zaklad: Path, hledej, popis_zakladu: str, argv: list[str] | None = None) -> int:
    """Spustí kontrolu: porovná nálezy se základem a vypíše jen nové.

    Args:
        nazev: Název kontroly pro výpis.
        zaklad: Soubor se zmrazeným základem.
        hledej: Funkce bez argumentů, vrací seznam `Nalez`.
        popis_zakladu: Věta uložená do základu.
        argv: Argumenty příkazové řádky (výchozí `sys.argv`).

    Returns:
        0 bez nového nálezu, 1 s novým nálezem.
    """
    parser = argparse.ArgumentParser(description=nazev)
    parser.add_argument("--obnov", action="store_true", help="přepsat základ dnešním stavem (odůvodni v commitu)")
    args = parser.parse_args(argv)
    nalezy = hledej()
    if args.obnov:
        zapis_zaklad(zaklad, nalezy, popis_zakladu)
        print(f"{nazev}: základ přepsán ({len(nalezy)} nálezů).")
        return 0
    znamy = nacti_zaklad(zaklad)
    nove = nove_nalezy(nalezy, znamy)
    for n in nove:
        print(f"{n.cesta}:{n.radek}: {n.popis}. Oprava: {n.oprava}")
    if nove:
        print(f"{nazev}: {len(nove)} nových nálezů (ve zmrazeném základu je {sum(znamy.values())}).", file=sys.stderr)
        return 1
    print(f"{nazev}: bez nových nálezů (ve zmrazeném základu je {sum(znamy.values())}).")
    return 0
