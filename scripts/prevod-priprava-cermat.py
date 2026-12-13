#!/usr/bin/env python3
"""Převod vybraných DOCX materiálů ze zdroje zdenekmach/prijimacky-cermat do JSON.

Skript nevolá síť: čte lokálně stažené soubory DOCX, převádí je přes `pandoc`
do sémantického HTML5 s nativním MathML, čistí pevné šířky tabulek/sloupců,
balí tabulky a blokové rovnice do mobilních obalů a rozděluje text do sekcí
podle nadpisů první úrovně.

Použití:
    python3 scripts/prevod-priprava-cermat.py --zdroj /cesta/k/prijimacky-cermat
"""

from __future__ import annotations

import argparse
import html
import json
import re
import subprocess
import unicodedata
import xml.etree.ElementTree as ET
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

KOREN = Path(__file__).resolve().parent.parent
VYCHOZI_VYSTUP = KOREN / "content" / "priprava-cermat"

REPO_URL = "https://github.com/zdenekmach/prijimacky-cermat"
LICENCE_URL = "https://creativecommons.org/licenses/by-nc/4.0/deed.cs"
ZIP_URL = f"{REPO_URL}/releases/latest/download/prijimacky-cermat-cestina-matematika.zip"

PILOTNI_DOKUMENTY: list[dict[str, str]] = [
    {
        "slug": "pasti-cestina",
        "soubor": "05-pasti-cestina.docx",
        "pdfSoubor": "05-pasti-cestina.pdf",
        "predmet": "cestina",
        "predmetNazev": "Český jazyk",
        "typ": "pasti",
        "typNazev": "Pasti z ostrých testů",
        "kratkyPopis": "Opakující se chytáky v porozumění textu, zájmenech, pravopisu a čárkách doložené na datech z ostrých testů.",
    },
    {
        "slug": "pasti-matematika",
        "soubor": "06-pasti-matematika.docx",
        "pdfSoubor": "06-pasti-matematika.pdf",
        "predmet": "matematika",
        "predmetNazev": "Matematika",
        "typ": "pasti",
        "typNazev": "Pasti z ostrých testů",
        "kratkyPopis": "Dvanáct opakujících se pastí v procentech, rovnicích, geometrii a poslední úloze včetně strategie práce s časem.",
    },
    {
        "slug": "tahak-cestina",
        "soubor": "07-tahak-cestina.docx",
        "pdfSoubor": "07-tahak-cestina.pdf",
        "predmet": "cestina",
        "predmetNazev": "Český jazyk",
        "typ": "tahak",
        "typNazev": "Přehled k opakování",
        "kratkyPopis": "Stručný přehled dvanácti okruhů mluvnice, skladby, pravopisu a literární teorie pro rychlé opakování.",
    },
    {
        "slug": "tahak-matematika",
        "soubor": "08-tahak-matematika.docx",
        "pdfSoubor": "08-tahak-matematika.pdf",
        "predmet": "matematika",
        "predmetNazev": "Matematika",
        "typ": "tahak",
        "typNazev": "Přehled k opakování",
        "kratkyPopis": "Přehled dvanácti oblastí od zlomků a procent přes rovnice a tělesa po konstrukce a logické úlohy.",
    },
    {
        "slug": "strategie-cestina",
        "soubor": "01-strategie-cestina.docx",
        "pdfSoubor": "01-strategie-cestina.pdf",
        "predmet": "cestina",
        "predmetNazev": "Český jazyk",
        "typ": "strategie",
        "typNazev": "Zásobník strategií",
        "kratkyPopis": "Hlavní studijní materiál z češtiny: pravidla, postupy a řešené příklady ke každé oblasti jednotného testu.",
    },
    {
        "slug": "typove-ulohy-cestina",
        "soubor": "03-typove-ulohy-cestina.docx",
        "pdfSoubor": "03-typove-ulohy-cestina.pdf",
        "predmet": "cestina",
        "predmetNazev": "Český jazyk",
        "typ": "typove-ulohy",
        "typNazev": "Typové úlohy",
        "kratkyPopis": "Přehled typů úloh z češtiny tak, jak vypadají v testu, včetně postupu řešení, chytáků a bodování.",
    },
]

POVOLENE_HTML_TAGY = {
    "p", "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "li", "strong", "em", "b", "i",
    "blockquote", "table", "thead", "tbody", "tfoot", "tr", "th", "td",
    "code", "pre", "br", "sup", "sub", "span", "div", "hr",
}

POVOLENE_MATHML_TAGY = {
    "math", "semantics", "mrow", "mi", "mn", "mo", "mfrac", "msup", "msub",
    "msubsup", "msqrt", "mroot", "mtable", "mtr", "mtd", "mtext", "mspace",
    "mstyle", "mpadded", "munder", "mover", "munderover", "menclose",
    "mfenced", "annotation",
}

POVOLENE_TAGY = POVOLENE_HTML_TAGY | POVOLENE_MATHML_TAGY
PRESKOCIT_OBSAH_TAGY = {"script", "style", "colgroup", "iframe", "object", "embed"}
SAMOUZAVIRACI_TAGY = {"br", "hr", "mspace"}

POVOLENE_ATRIBUTY: dict[str, set[str]] = {
    "h1": {"id"},
    "h2": {"id"},
    "h3": {"id"},
    "h4": {"id"},
    "ol": {"type", "start"},
    "td": {"colspan", "rowspan"},
    "th": {"colspan", "rowspan", "scope"},
    "math": {"display", "xmlns"},
    "mo": {"form", "stretchy", "symmetric", "fence", "separator", "accent", "lspace", "rspace"},
    "mspace": {"width"},
    "mstyle": {"mathvariant", "displaystyle", "scriptlevel"},
    "mi": {"mathvariant"},
    "mtext": {"mathvariant"},
    "mfrac": {"linethickness"},
    "annotation": {"encoding"},
}

POSUN_NADPISU = {"h2": "h3", "h3": "h4", "h4": "h5", "h5": "h6"}


def vytvor_slug(text: str) -> str:
    """Převede nadpis na stabilní URL kotvu bez diakritiky."""
    rozlozeno = unicodedata.normalize("NFD", text.lower())
    bez_diakritiky = "".join(ch for ch in rozlozeno if unicodedata.category(ch) != "Mn")
    vycisteno = re.sub(r"[^a-z0-9]+", "-", bez_diakritiky).strip("-")
    return vycisteno or "sekce"


def bez_diakritiky_text(text: str) -> str:
    """Normalizovaný prostý text pro rychlé filtrování v prohlížeči."""
    bez_tagu = re.sub(r"<[^>]+>", " ", text)
    rozbaleno = html.unescape(bez_tagu)
    return re.sub(r"\s+", " ", rozbaleno).strip()


def _lokalni_tag(tag: str) -> str:
    """Vrátí místní název XML tagu bez jmenného prostoru."""
    return tag.rsplit("}", 1)[-1]


def precti_metadaty_docx(cesta_docx: Path) -> tuple[str, str]:
    """Vyčte hlavní titulek (`Title`) a podtitulek (`Subtitle`) z `word/document.xml`."""
    titulek = ""
    podtitulek = ""
    with zipfile.ZipFile(cesta_docx) as zf:
        root = ET.fromstring(zf.read("word/document.xml"))
    body = next((el for el in root if _lokalni_tag(el.tag) == "body"), None)
    if body is None:
        return titulek, podtitulek
    for p in body:
        if _lokalni_tag(p.tag) != "p":
            continue
        styl = ""
        for pr in p:
            if _lokalni_tag(pr.tag) == "pPr":
                for ps in pr:
                    if _lokalni_tag(ps.tag) == "pStyle":
                        for k, v in ps.attrib.items():
                            if _lokalni_tag(k) == "val":
                                styl = v
        text = "".join((t.text or "") for t in p.iter() if _lokalni_tag(t.tag) == "t").strip()
        if not text:
            continue
        if styl == "Title" and not titulek:
            titulek = text
        elif styl == "Subtitle" and not podtitulek:
            podtitulek = text
        if titulek and podtitulek:
            break
    return titulek, podtitulek


class _CisticHtml(HTMLParser):
    """Bezpečná sanitizace HTML5 + MathML z Pandocu s mobilními obaly."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=False)
        self.casti: list[str] = []
        self._preskocit_hloubka = 0
        self._math_block_stack: list[bool] = []

    def _povolene_atributy_tagu(self, tag: str, attrs: list[tuple[str, str | None]]) -> str:
        povolene = POVOLENE_ATRIBUTY.get(tag, set())
        vystup: list[str] = []
        for klic, hodnota in attrs:
            klic_l = klic.lower()
            if klic_l.startswith("on") or klic_l == "style":
                continue
            if klic_l not in povolene:
                continue
            if hodnota is None:
                vystup.append(klic_l)
            else:
                vystup.append(f'{klic_l}="{html.escape(hodnota, quote=True)}"')
        return (" " + " ".join(vystup)) if vystup else ""

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag_l = tag.lower()
        if tag_l in PRESKOCIT_OBSAH_TAGY:
            self._preskocit_hloubka += 1
            return
        if self._preskocit_hloubka > 0:
            return
        if tag_l not in POVOLENE_TAGY:
            return

        if tag_l == "table":
            self.casti.append('<div class="cermat-table-wrap">')

        if tag_l == "math":
            je_blok = any(k.lower() == "display" and (v or "").lower() == "block" for k, v in attrs)
            self._math_block_stack.append(je_blok)
            if je_blok:
                self.casti.append('<div class="cermat-math-block">')

        cilovy_tag = POSUN_NADPISU.get(tag_l, tag_l)
        atributy_str = self._povolene_atributy_tagu(tag_l, attrs)
        self.casti.append(f"<{cilovy_tag}{atributy_str}>")

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag_l = tag.lower()
        if self._preskocit_hloubka > 0 or tag_l in PRESKOCIT_OBSAH_TAGY:
            return
        if tag_l not in POVOLENE_TAGY:
            return
        cilovy_tag = POSUN_NADPISU.get(tag_l, tag_l)
        atributy_str = self._povolene_atributy_tagu(tag_l, attrs)
        if cilovy_tag in SAMOUZAVIRACI_TAGY:
            self.casti.append(f"<{cilovy_tag}{atributy_str} />")
        else:
            self.casti.append(f"<{cilovy_tag}{atributy_str}></{cilovy_tag}>")

    def handle_endtag(self, tag: str) -> None:
        tag_l = tag.lower()
        if tag_l in PRESKOCIT_OBSAH_TAGY:
            if self._preskocit_hloubka > 0:
                self._preskocit_hloubka -= 1
            return
        if self._preskocit_hloubka > 0:
            return
        if tag_l not in POVOLENE_TAGY or tag_l in SAMOUZAVIRACI_TAGY:
            return

        cilovy_tag = POSUN_NADPISU.get(tag_l, tag_l)
        self.casti.append(f"</{cilovy_tag}>")

        if tag_l == "table":
            self.casti.append("</div>")

        if tag_l == "math" and self._math_block_stack:
            je_blok = self._math_block_stack.pop()
            if je_blok:
                self.casti.append("</div>")

    def handle_data(self, data: str) -> None:
        if self._preskocit_hloubka > 0:
            return
        self.casti.append(html.escape(data, quote=False))

    def handle_entityref(self, name: str) -> None:
        if self._preskocit_hloubka > 0:
            return
        self.casti.append(f"&{name};")

    def handle_charref(self, name: str) -> None:
        if self._preskocit_hloubka > 0:
            return
        self.casti.append(f"&#{name};")


def vycisti_html(surove_html: str) -> str:
    """Sanitizuje HTML z Pandocu a doplní responzivní obaly tabulek a rovnic."""
    cistic = _CisticHtml()
    cistic.feed(surove_html)
    cistic.close()
    return "".join(cistic.casti).strip()


def rozdel_do_sekci(vycistene_html: str) -> tuple[str, list[dict[str, str]]]:
    """Rozdělí vyčištěné HTML podle tagů `<h1>` na úvod a seznam kapitol."""
    vzorec = re.compile(r"<h1(?:\s+id=\"([^\"]+)\")?>(.*?)</h1>", re.DOTALL)
    shody = list(vzorec.finditer(vycistene_html))
    if not shody:
        return vycistene_html.strip(), []

    uvod_html = vycistene_html[: shody[0].start()].strip()
    pouzita_id: set[str] = set()
    sekce: list[dict[str, str]] = []

    for idx, shoda in enumerate(shody):
        nadpis_surovy = shoda.group(2)
        nadpis = bez_diakritiky_text(nadpis_surovy)
        konec = shody[idx + 1].start() if idx + 1 < len(shody) else len(vycistene_html)
        obsah_html = vycistene_html[shoda.end() : konec].strip()

        zaklad_id = vytvor_slug(nadpis)
        kotva = zaklad_id
        poradi = 2
        while kotva in pouzita_id:
            kotva = f"{zaklad_id}-{poradi}"
            poradi += 1
        pouzita_id.add(kotva)

        sekce.append(
            {
                "id": kotva,
                "nadpis": nadpis,
                "html": obsah_html,
                "plainText": f"{nadpis} {bez_diakritiky_text(obsah_html)}".strip(),
            }
        )

    return uvod_html, sekce


def preved_docx_pres_pandoc(cesta_docx: Path) -> str:
    """Převede DOCX přes lokální `pandoc` na HTML5 + MathML."""
    vysledek = subprocess.run(
        ["pandoc", str(cesta_docx), "--from=docx", "--to=html5", "--mathml", "--wrap=none"],
        capture_output=True,
        text=True,
        check=True,
    )
    return vysledek.stdout


def zjisti_commit_zdroje(zdroj_dir: Path) -> str:
    """Vrátí zkrácený SHA zdrojového repozitáře, pokud je v adresáři `.git`."""
    try:
        res = subprocess.run(
            ["git", "-C", str(zdroj_dir), "rev-parse", "--short", "HEAD"],
            capture_output=True,
            text=True,
            check=True,
        )
        return res.stdout.strip()
    except (subprocess.SubprocessError, OSError):
        return "neznamy"


def preved_dokument(zdroj_dir: Path, definice: dict[str, str], commit_zdroje: str) -> dict[str, Any]:
    """Převede jeden pilotní dokument do strukturovaného slovníku pro JSON."""
    cesta_docx = zdroj_dir / "DOCX" / definice["soubor"]
    if not cesta_docx.exists():
        raise FileNotFoundError(f"Chybí zdrojový soubor: {cesta_docx}")

    titulek, podtitulek = precti_metadaty_docx(cesta_docx)
    surove_html = preved_docx_pres_pandoc(cesta_docx)
    vycistene = vycisti_html(surove_html)
    uvod_html, sekce = rozdel_do_sekci(vycistene)

    pocet_rovnic = len(re.findall(r"<math\b", vycistene))
    pocet_tabulek = len(re.findall(r"<table\b", vycistene))

    return {
        "slug": definice["slug"],
        "titulek": titulek or definice["slug"],
        "podtitulek": podtitulek,
        "predmet": definice["predmet"],
        "predmetNazev": definice["predmetNazev"],
        "typ": definice["typ"],
        "typNazev": definice["typNazev"],
        "kratkyPopis": definice["kratkyPopis"],
        "zdrojSoubor": f"DOCX/{definice['soubor']}",
        "pdfUrl": f"{REPO_URL}/raw/main/PDF/{definice['pdfSoubor']}",
        "docxUrl": f"{REPO_URL}/raw/main/DOCX/{definice['soubor']}",
        "commitZdroje": commit_zdroje,
        "pocetSekci": len(sekce),
        "pocetRovnic": pocet_rovnic,
        "pocetTabulek": pocet_tabulek,
        "uvodHtml": uvod_html,
        "sekce": sekce,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Převod vybraných DOCX materiálů do content/priprava-cermat/.")
    parser.add_argument("--zdroj", type=Path, required=True, help="Cesta k lokálnímu klonu zdenekmach/prijimacky-cermat")
    parser.add_argument("--vystup", type=Path, default=VYCHOZI_VYSTUP, help="Cílová složka pro JSON výstupy")
    args = parser.parse_args()

    args.vystup.mkdir(parents=True, exist_ok=True)
    commit_zdroje = zjisti_commit_zdroje(args.zdroj)

    polozky_indexu: list[dict[str, Any]] = []
    polozky_podle_slugu: dict[str, dict[str, Any]] = {}

    def zpracuj_seznam(seznam: list[dict[str, str]]) -> list[dict[str, Any]]:
        vysledek: list[dict[str, Any]] = []
        for definice in seznam:
            dok = preved_dokument(args.zdroj, definice, commit_zdroje)
            cil = args.vystup / f"{dok['slug']}.json"
            cil.write_text(json.dumps(dok, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            polozka = {
                "slug": dok["slug"],
                "titulek": dok["titulek"],
                "podtitulek": dok["podtitulek"],
                "predmet": dok["predmet"],
                "predmetNazev": dok["predmetNazev"],
                "typ": dok["typ"],
                "typNazev": dok["typNazev"],
                "kratkyPopis": dok["kratkyPopis"],
                "pdfUrl": dok["pdfUrl"],
                "docxUrl": dok["docxUrl"],
                "pocetSekci": dok["pocetSekci"],
                "pocetRovnic": dok["pocetRovnic"],
                "pocetTabulek": dok["pocetTabulek"],
            }
            vysledek.append(polozka)
            polozky_podle_slugu[dok["slug"]] = polozka
            print(
                f"OK {dok['slug']}: {dok['pocetSekci']} sekcí, "
                f"{dok['pocetRovnic']} rovnic, {dok['pocetTabulek']} tabulek -> {cil}"
            )
        return vysledek

    polozky_indexu = zpracuj_seznam(PILOTNI_DOKUMENTY)

    spolecna_meta = {
        "autor": "zdenekmach",
        "repoUrl": REPO_URL,
        "zipUrl": ZIP_URL,
        "licenceNazev": "CC BY-NC 4.0",
        "licenceUrl": LICENCE_URL,
        "commitZdroje": commit_zdroje,
        "poznamkaUpravy": (
            "Převedeno z formátu DOCX do webové podoby (HTML5 + MathML) se zachováním odborného textu; "
            "rozvržení nadpisů a tabulek bylo upraveno pro čtení na mobilu a doplněno o vyhledávání."
        ),
    }

    index_data = {**spolecna_meta, "dokumenty": polozky_indexu}
    (args.vystup / "index.json").write_text(
        json.dumps(index_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"OK index.json -> {args.vystup / 'index.json'}")


if __name__ == "__main__":
    main()
