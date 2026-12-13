"""Testy převodu a sanitizace pilotních materiálů zdenekmach/prijimacky-cermat."""

from __future__ import annotations

import importlib.util
import json
import re
import unittest
from pathlib import Path

KOREN = Path(__file__).resolve().parent.parent
SKRIPT = KOREN / "scripts" / "prevod-priprava-cermat.py"
OBSAH_DIR = KOREN / "content" / "priprava-cermat"


def _nacti_modul():
    spec = importlib.util.spec_from_file_location("prevod_priprava_cermat", SKRIPT)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


MOD = _nacti_modul()


class TestSanitizaceAPrevodu(unittest.TestCase):
    def test_odstrani_nebezpecne_tagy_a_inline_styly(self) -> None:
        vstup = (
            '<p onclick="alert(1)" style="color:red">Text</p>'
            "<script>alert(2)</script>"
            '<table style="width:85%;"><colgroup><col style="width:20%"/></colgroup>'
            '<thead><tr><th style="width:20%">Sloupec</th></tr></thead>'
            "<tbody><tr><td>Hodnota</td></tr></tbody></table>"
        )
        vystup = MOD.vycisti_html(vstup)
        self.assertNotIn("<script", vystup)
        self.assertNotIn("alert(", vystup)
        self.assertNotIn("onclick", vystup)
        self.assertNotIn("style=", vystup)
        self.assertNotIn("<colgroup", vystup)
        self.assertIn('<div class="cermat-table-wrap"><table>', vystup)
        self.assertIn("</table></div>", vystup)

    def test_mathml_zachova_a_blokove_obali(self) -> None:
        vstup = (
            '<p>Inline <math display="inline"><mfrac><mn>3</mn><mn>4</mn></mfrac></math></p>'
            '<p><math display="block"><msup><mi>c</mi><mn>2</mn></msup></math></p>'
        )
        vystup = MOD.vycisti_html(vstup)
        self.assertIn('<math display="inline"><mfrac><mn>3</mn><mn>4</mn></mfrac></math>', vystup)
        self.assertIn(
            '<div class="cermat-math-block"><math display="block"><msup><mi>c</mi><mn>2</mn></msup></math></div>',
            vystup,
        )

    def test_rozdeleni_sekci_a_posun_nadpisu(self) -> None:
        surove = (
            "<p>Úvodní odstavec.</p>"
            '<h1 id="a">První kapitola</h1>'
            "<h2>Podkapitola</h2><p>Obsah 1.</p>"
            '<h1 id="b">První kapitola</h1>'
            "<p>Obsah 2.</p>"
        )
        vycistene = MOD.vycisti_html(surove)
        uvod, sekce = MOD.rozdel_do_sekci(vycistene)
        self.assertEqual(uvod, "<p>Úvodní odstavec.</p>")
        self.assertEqual(len(sekce), 2)
        self.assertEqual(sekce[0]["id"], "prvni-kapitola")
        self.assertEqual(sekce[1]["id"], "prvni-kapitola-2")
        self.assertIn("<h3>Podkapitola</h3>", sekce[0]["html"])
        self.assertNotIn("<h1", sekce[0]["html"])

    def test_vygenerovane_json_soubory_jsou_ciste_a_uplne(self) -> None:
        index_path = OBSAH_DIR / "index.json"
        self.assertTrue(index_path.exists(), "Chybí content/priprava-cermat/index.json")
        index = json.loads(index_path.read_text(encoding="utf-8"))
        self.assertEqual(index["autor"], "zdenekmach")
        self.assertIn("creativecommons.org/licenses/by-nc/4.0", index["licenceUrl"])
        ocekavane_min_sekce = {
            "pasti-cestina": 12,
            "pasti-matematika": 12,
            "tahak-cestina": 10,
            "tahak-matematika": 10,
            "strategie-cestina": 10,
            "typove-ulohy-cestina": 7,
        }
        self.assertEqual(
            {d["slug"] for d in index["dokumenty"]},
            set(ocekavane_min_sekce.keys()),
        )

        for polozka in index["dokumenty"]:
            slug = polozka["slug"]
            dok_path = OBSAH_DIR / f"{slug}.json"
            self.assertTrue(dok_path.exists(), f"Chybí {dok_path}")
            dok = json.loads(dok_path.read_text(encoding="utf-8"))
            self.assertGreaterEqual(
                len(dok["sekce"]),
                ocekavane_min_sekce[slug],
                f"Dokument {slug} má méně kapitol než očekáváno",
            )
            vsechno_html = dok["uvodHtml"] + "\n" + "\n".join(s["html"] for s in dok["sekce"])
            self.assertIsNone(re.search(r"<h1\b", vsechno_html))
            self.assertIsNone(re.search(r"<script\b", vsechno_html))
            self.assertIsNone(re.search(r"<colgroup\b", vsechno_html))
            self.assertIsNone(re.search(r"\bstyle=", vsechno_html))
            if dok["predmet"] == "matematika":
                self.assertGreater(dok["pocetRovnic"], 100)


if __name__ == "__main__":
    unittest.main()
