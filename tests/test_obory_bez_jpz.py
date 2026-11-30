"""Testy výstupu pro obory bez JPZ (fáze 2 / etapa 1, issue #244). Bez sítě, bez zdrojových xlsx.

    python3 -m unittest tests/test_obory_bez_jpz.py -v
"""
from __future__ import annotations

import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path

KOREN = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KOREN / "scripts"))

_spec = importlib.util.spec_from_file_location("bez_jpz", KOREN / "scripts" / "build-obory-bez-jpz.py")
bj = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(bj)

from import_cermat_results import is_valid_flat  # noqa: E402

VYSTUP = KOREN / "src/data/obory-bez-jpz-2026.json"


def radek(kkov="29-54-H/01", forma="den", zkracene="ne", jpz=2, **dalsi):
    r = {"KKOV": kkov, "FORMA VZDĚLÁVÁNÍ": forma, "ZKRÁCENÉ STUDIUM": zkracene, "POVINNOST JPZ": jpz}
    r.update(dalsi)
    return r


class Kohorty(unittest.TestCase):
    def test_skupina_kohorty(self):
        self.assertEqual(bj.skupina_kohorty({"kategorie": "H", "kkov": "23-51-H/01"}), "H_23")
        self.assertEqual(bj.skupina_kohorty({"kategorie": "M", "kkov": "82-41-M/01", "typ_skoly": "SOS", "delka": 4}), "SOS_4")
        for k in "CEJP":
            self.assertIsNone(bj.skupina_kohorty({"kategorie": k, "kkov": "x", "typ_skoly": "SOS", "delka": 2}))

    def test_rozdeleni_bez_prazdnych_hodnot(self):
        self.assertEqual(bj.rozdeleni_podilu([("H_23", 0.5), ("H_23", 0.1), (None, 0.3), ("H_65", None)]),
                         {"H_23": [0.1, 0.5]})


class VyberNabidek(unittest.TestCase):
    def test_denni_bez_jpz_a_nastavby(self):
        radky = [
            radek(),                                         # denní H bez JPZ: ano
            radek(jpz=1),                                    # denní se zkouškou: ne (už je na webu)
            radek(zkracene="ano"),                           # zkrácené: ne
            radek(forma="dal"),                              # nedenní H: ne
            radek("64-41-L/51", forma="den", jpz=1),         # denní nástavba se zkouškou: ne (už je v katalogu)
            radek("64-41-L/51", forma="dal", jpz=1),         # nedenní nástavba: ano jako pokračování
            radek("64-41-L/51", forma="komb", jpz=1, zkracene="ano"),  # zkrácená nástavba: ne
        ]
        denni, nastavby = bj.vybrat_nabidky(radky)
        self.assertEqual(len(denni), 1)
        self.assertEqual(len(nastavby), 1)

    def test_nedenni_mimo_nastavby(self):
        """Projekt #593, E1: všechny nedenní nabídky kromě nezkrácených nástaveb, které už jsou v `nastavby`."""
        radky = [
            radek(ID_SOF=1),                                             # denní: ne
            radek(forma="dal", ID_SOF=2),                                # dálková H: ano
            radek("75-31-M/01", forma="komb", jpz=1, ID_SOF=3),          # kombinovaná M: ano
            radek("63-41-M/02", forma="vec", zkracene="ano", ID_SOF=4),  # večerní zkrácená: ano
            radek("64-41-L/51", forma="dal", jpz=1, ID_SOF=5),           # nástavba: ne (je v nastavby)
            radek("64-41-L/51", forma="komb", jpz=1, zkracene="ano", ID_SOF=6),  # zkrácená nástavba: ano
        ]
        self.assertEqual([r["ID_SOF"] for r in bj.vybrat_nedenni(radky)], [2, 3, 4, 6])

    def test_zaznam_nedenni_bez_bodu(self):
        r = radek("75-31-M/01", forma="komb", jpz=1, zkracene="ano", ID_SOF=7, REDIZO=600000001,
                  **{"OBOR - NÁZEV": "Předškolní a mimoškolní pedagogika", "ZAMĚŘENÍ OBORU": None,
                     "DÉLKA STUDIA": 3.0, "JAZYK STUDIA": "čeština", "MATURITNÍ STATUS": "maturitní",
                     "KAPACITA": 30, "PŘIHLÁŠKY CELKEM": 41, "PŘIJATÍ": None})
        z = bj.zaznam_nedenni(r)
        self.assertEqual((z["forma"], z["delka"], z["zkracene"], z["jpz"], z["kategorie"]), ("komb", 3, True, True, "M"))
        self.assertEqual((z["kapacita"], z["prihlasky"], z["prijati"]), (30, 41, None))

    def test_stavajici_filtr_importu_obory_bez_jpz_dal_vyhazuje(self):
        self.assertFalse(is_valid_flat({"FORMA VZDĚLÁVÁNÍ": "den", "ZKRÁCENÉ STUDIUM": "ne", "POVINNOST JPZ": 2}))

    def test_chybejici_cislo_neni_nula(self):
        self.assertIsNone(bj.cislo(None))
        self.assertIsNone(bj.cislo(""))
        self.assertEqual(bj.cislo(0), 0)
        self.assertEqual(bj.cislo(3.0), 3)

    def test_kategorie(self):
        self.assertEqual(bj.kategorie("29-54-H/01"), "H")
        self.assertEqual(bj.kategorie("neco"), "?")


class Domovy(unittest.TestCase):
    def test_jen_nazev_druh_kapacita_a_obec(self):
        data = {"list": [{"redIzo": "600000001", "skolyAZarizeni": [
            {"druh": "H22", "izo": "1", "uplnyNazev": "Domov mládeže", "reditel": "Jméno",
             "kapacity": [{"nejvyssiPovolenyPocet": 40}, {"nejvyssiPovolenyPocet": 10}],
             "mistaVyuky": [{"adresa": {"obec": "Praha", "ulice": "X"}}]},
            {"druh": "C00", "izo": "2"},
            {"druh": "H21", "izo": "3", "uplnyNazev": "Internát", "kapacity": [], "mistaVyuky": []},
        ]}]}
        with tempfile.TemporaryDirectory() as t:
            cesta = Path(t) / "r.jsonld"
            cesta.write_text(json.dumps(data), encoding="utf-8")
            v = bj.domovy_mladeze(cesta)
        self.assertEqual(list(v), ["600000001"])
        self.assertEqual(v["600000001"][1], {"izo": "1", "druh": "H22", "nazev": "Domov mládeže",
                                              "kapacita": 50, "obec": "Praha"})
        self.assertIsNone(v["600000001"][0]["kapacita"])
        self.assertNotIn("reditel", json.dumps(v))


@unittest.skipUnless(VYSTUP.exists(), "chybí src/data/obory-bez-jpz-2026.json")
class Vystup(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.d = json.loads(VYSTUP.read_text(encoding="utf-8"))

    def test_pocty_z_navrhu(self):
        self.assertEqual(len(self.d["nabidky"]), 2902)
        self.assertEqual(self.d["souhrn"]["denni_podle_kategorie"],
                         {"C": 200, "E": 524, "H": 1777, "J": 8, "L": 31, "M": 216, "P": 146})
        self.assertEqual(len(self.d["nastavby"]), 72)
        self.assertTrue(all(n["pokracovani"] and n["forma"] != "den" for n in self.d["nastavby"]))
        self.assertFalse(any(n["pokracovani"] for n in self.d["nabidky"]))

    def test_parovani_a_druhe_kolo_z_mereni(self):
        s = self.d["souhrn"]
        self.assertEqual(sum(v for k, v in s["parovani_2025"].items() if k != "nove"), 2800)
        self.assertEqual(s["druhe_kolo"]["vypsano"], 1412)  # 1261 + 151 druhým průchodem bez zaměření (#282)
        self.assertEqual(s["druhe_kolo"]["vypsano_bez_zamereni"], 151)
        self.assertEqual(sum(1 for n in self.d["nabidky"] if n["kolo_2"]), 1412)

    def test_nedenni_pocty_z_navrhu(self):
        """Projekt #593, E1: 253 nedenních nabídek 1. kola = 72 nástaveb + 181 ostatních (návrh, oddíl 3.5);
        z 181 se vydají jen nabídky škol se stránkou na webu, vyřazené se jen spočítají."""
        s = self.d["souhrn"]["nedenni"]
        ned = self.d["nedenni"]
        self.assertEqual(len(ned), s["vydano"])
        self.assertEqual(s["vydano"] + s["vyrazeno_bez_stranky"]["nabidek"], 181)
        self.assertEqual(len(self.d["nastavby"]) + 181, 253)
        self.assertEqual(s["vyrazeno_bez_stranky"], {"nabidek": 5, "skol": 4})
        self.assertEqual(sum(s["podle_formy"].values()), s["vydano"])
        self.assertTrue(all(n["forma"] in ("dal", "komb", "dist", "vec") for n in ned))
        self.assertEqual(s["s_2_kolem"], sum(1 for n in ned if n["kolo_2"]))
        ids = [n["id_sof"] for n in ned] + [n["id_sof"] for n in self.d["nastavby"] + self.d["nabidky"]]
        self.assertEqual(len(ids), len(set(ids)))
        for n in ned:
            self.assertNotIn("index_poptavky", n)
            self.assertIsInstance(n["zkracene"], bool)

    def test_nedenni_jen_skoly_se_strankou(self):
        katalog = {str(r.get("redizo")) for r in json.loads((KOREN / "public/schools_data.json").read_text(encoding="utf-8"))["2026"]}
        se_strankou = katalog | {n["redizo"] for n in self.d["nabidky"] if n["redizo"] in self.d["skoly"]}
        self.assertTrue(all(n["redizo"] in se_strankou for n in self.d["nedenni"]))

    def test_zbyla_mista_jen_kdyz_jsou_oba_sloupce(self):
        bez = 0
        for n in self.d["nabidky"] + self.d["nastavby"]:
            if n["kapacita"] is None or n["prijati"] is None:
                self.assertIsNone(n["zbyla_mista"])
                bez += 1
            else:
                self.assertEqual(n["zbyla_mista"], n["kapacita"] - n["prijati"])
        self.assertGreater(bez, 0)

    def test_id_sof_jedinecne_a_zadne_body(self):
        ids = [n["id_sof"] for n in self.d["nabidky"] + self.d["nastavby"]]
        self.assertEqual(len(ids), len(set(ids)))
        ids_web = [n["id"] for n in self.d["nastavby"]]
        self.assertEqual(len(ids_web), len(set(ids_web)))
        text = json.dumps(self.d, ensure_ascii=False)
        for zakazano in ("percentil", "skor", "reditel", "email"):
            self.assertNotIn(zakazano, text.lower())

    def test_kohorta_jen_h_a_umelecke_ve_skupinach(self):
        """Etapa 6: kohorta u H podle kategorie × dvojčíslí KKOV, u M a L podle skupin souhrnů, C/E/J/P bez ní."""
        sk = self.d["skupiny_kohorty"]
        self.assertEqual(sum(1 for k, n in sk["2026"].items() if k.startswith("H_") and n >= 30), 11)
        for n in self.d["nabidky"]:
            if n["kategorie"] in "CEJP":
                self.assertIsNone(n["skupina_kohorty"])
                self.assertIsNone(n["kohorta_pozice"])
            elif n["kategorie"] == "H":
                self.assertEqual(n["skupina_kohorty"], f"H_{n['kkov'][:2]}")
            if n["kohorta_pozice"] is not None:
                self.assertIn(n["kohorta_pozice"], ("skola_prvni_volby", "smisena_pozice", "zalozni_volba"))
                self.assertIn(n["skupina_kohorty"], sk["2026"])
        h = [n["kohorta_pozice"] for n in self.d["nabidky"] if n["kategorie"] == "H" and n["kohorta_pozice"]]
        for k in ("skola_prvni_volby", "smisena_pozice", "zalozni_volba"):
            self.assertGreater(h.count(k), len(h) / 4)

    def test_ukazatele_jako_souhrny_kola(self):
        """Etapa 3a: tlak a podíl prvních voleb, přihlášky na místo a obtížnost stejným výpočtem jako souhrny."""
        self.assertEqual(self.d["rok"], 2026)
        for n in self.d["nabidky"]:
            prvni, prihl, kap = n["prihlasky_priorita"][0], n["prihlasky"], n["kapacita"]
            if prvni is not None and kap:
                self.assertEqual(n["tlak_prvnich_voleb"], round(prvni / kap, 3))
            if prvni is not None and prihl:
                self.assertEqual(n["podil_prvnich_voleb"], round(prvni / prihl, 3))
            p, k = n["prijati"], n["nepr_kapacita"]
            if p is None or k is None:
                self.assertIsNone(n["zarazeni_obtiznosti"])
            elif k == 0:
                self.assertEqual(n["zarazeni_obtiznosti"], "kapacita_nerozhodovala")
            else:
                self.assertIn(n["zarazeni_obtiznosti"], {"vetsina_uspela", "stredne_tezke", "tezke", "velmi_tezke"})
                self.assertEqual(n["podil_prijatych_ze_soutezicich"], round(p / (p + k), 3))


if __name__ == "__main__":
    unittest.main()
