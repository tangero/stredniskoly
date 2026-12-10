"""Testy datové linky nanečisto: falešný zdroj a falešný Telegram na lokálním serveru.

    python3 -m unittest tests/test_datova_linka.py -v

Nic se neposílá ven, nic se nepushuje. Zpracovatelské skripty ale běží doopravdy
nad syntetickým souborem uchazečů, aby test pokryl i zpracování.
"""
from __future__ import annotations

import datetime as dt
import functools
import hashlib
import http.server
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import zipfile
from unittest import mock
import unittest
from pathlib import Path
from types import SimpleNamespace

KOREN = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KOREN / "scripts"))

import openpyxl  # noqa: E402

from linka import jadro, komunikace, predani, zpracovani  # noqa: E402

HLAVICKA_UCHAZECI = (
    ["rok", "kolo"]
    + [f"ss{k}_{pole}" for pole in ("redizo", "zrizovatel", "kkov", "forma", "zkraceno", "prijat", "duvod_neprijeti") for k in range(1, 6)]
    + ["c_m_procentni_skor", "c_procentni_skor", "m_procentni_skor"]
)
OBOR_A = ("999000001", "79-41-K/41")
OBOR_B = ("999000002", "78-42-M/01")


def syntetika_uchazecu(cesta: Path, list_: str = "Sheet 1", bez_sloupce: str | None = None, prijat_jako=int) -> None:
    """40 uchazečů o obor A: 20 přijatých, 15 odmítnutých pro kapacitu, 5 přijatých na vyšší prioritu."""
    hlavicka = [s for s in HLAVICKA_UCHAZECI if s != bez_sloupce]
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = list_
    ws.append(hlavicka)
    for i in range(40):
        radek = dict.fromkeys(hlavicka)
        radek.update(rok=2026, kolo=1, ss1_redizo=OBOR_A[0], ss1_kkov=OBOR_A[1], ss2_redizo=OBOR_B[0], ss2_kkov=OBOR_B[1])
        # Denní nezkrácené studium, jako v datech CERMAT (filtr populace ve slouceni_prihlasek).
        radek.update(ss1_forma="den", ss1_zkraceno=2, ss2_forma="den", ss2_zkraceno=2)
        if i < 20:
            radek.update(ss1_prijat=prijat_jako(1), c_m_procentni_skor=200 - i * 3)
        elif i < 35:
            radek.update(ss1_prijat=prijat_jako(2), ss1_duvod_neprijeti="pro_nedostacujici_kapacitu", c_m_procentni_skor=150 - i * 2)
        else:
            radek.update(ss1_prijat=prijat_jako(2), ss1_duvod_neprijeti="prijat_na_vyssi_prioritu", c_m_procentni_skor=180)
        ws.append([radek.get(s) for s in hlavicka])
    wb.save(cesta)


def syntetika_gtfs(cesta: Path, odjezdy: tuple[str, ...] = ("07:00:00", "07:20:00"), navic: str = "") -> bytes:
    """Linka 1 přes tři smyšlené zastávky, každý den od prosince 2026 do konce roku 2027."""
    trips = "".join(f"1,VSE,T{i}\n" for i in range(len(odjezdy)))
    stop_times = ""
    for i, odjezd in enumerate(odjezdy):
        h, m, _ = odjezd.split(":")
        for poradi, (zastavka, posun) in enumerate((("A", 0), ("B", 4), ("C", 9))):
            cas = f"{int(h):02d}:{int(m) + posun:02d}:00"
            stop_times += f"T{i},{cas},{cas},{zastavka},{poradi + 1}\n"
    soubory = {
        "routes.txt": "route_id,route_short_name\n1,1\n",
        "trips.txt": "route_id,service_id,trip_id\n" + trips,
        "stops.txt": "stop_id,stop_name,stop_lat,stop_lon\nA,Alfa,50.1,14.4\nB,Beta,50.11,14.41\nC,Gama,50.12,14.42\n",
        "stop_times.txt": "trip_id,arrival_time,departure_time,stop_id,stop_sequence\n" + stop_times,
        "calendar.txt": "service_id,monday,tuesday,wednesday,thursday,friday,saturday,sunday,start_date,end_date\n"
                        "VSE,1,1,1,1,1,1,1,20261201,20271231\n",
        "feed_info.txt": f"feed_publisher_name\ntest{navic}\n",
    }
    with zipfile.ZipFile(cesta, "w") as zf:
        for jmeno, obsah in soubory.items():
            zf.writestr(jmeno, obsah)
    return cesta.read_bytes()


class FalesnyServer:
    """Zdroj dat a Telegram API na jednom portu."""

    def __init__(self):
        self.soubory: dict[str, tuple[int, bytes, str]] = {}
        self.telegram_odeslano: list[dict] = []
        self.telegram_aktualizace: list[dict] = []
        server = self

        class Obsluha(http.server.BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def _soubor(self, telo: bool):
                stav, data, zmena = server.soubory.get(self.path, (404, b"", ""))
                self.send_response(stav)
                if zmena:
                    self.send_header("Last-Modified", zmena)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                if telo:
                    self.wfile.write(data)

            def do_HEAD(self):
                self._soubor(False)

            def do_GET(self):
                self._soubor(True)

            def do_POST(self):
                delka = int(self.headers.get("Content-Length", 0))
                parametry = dict(x.split("=", 1) for x in self.rfile.read(delka).decode().split("&") if x)
                from urllib.parse import unquote_plus
                parametry = {k: unquote_plus(v) for k, v in parametry.items()}
                if self.path.endswith("/sendMessage"):
                    server.telegram_odeslano.append(parametry)
                    odpoved = {"ok": True, "result": {"message_id": 1000 + len(server.telegram_odeslano)}}
                elif self.path.endswith("/getUpdates"):
                    odpoved = {"ok": True, "result": server.telegram_aktualizace}
                else:
                    odpoved = {"ok": False, "description": "neznámá metoda"}
                data = json.dumps(odpoved).encode()
                self.send_response(200)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

        self.httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Obsluha)
        self.adresa = f"http://127.0.0.1:{self.httpd.server_address[1]}"
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()

    def zastav(self):
        self.httpd.shutdown()


class TestDatovaLinka(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = FalesnyServer()

    @classmethod
    def tearDownClass(cls):
        cls.server.zastav()

    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp(prefix="linka-test-"))
        self.server.soubory.clear()
        self.server.telegram_odeslano.clear()
        self.server.telegram_aktualizace.clear()
        self.puvodni_env = dict(os.environ)
        os.environ.pop("LINKA_BEH_ID", None)  # artefakt skutečného běhu workflow testy nesmí použít
        os.environ.update({
            "LINKA_REGISTR": str(self.tmp / "registr.json"),
            "LINKA_FRONTA": str(self.tmp / "fronta.json"),
            "LINKA_PRACE": str(self.tmp / "prace"),
            "LINKA_OZNAMENI": str(self.tmp / "oznameni"),
            "LINKA_DNES": "2026-09-13",
            "LINKA_TELEGRAM_API": self.server.adresa + "/tg",
            "TELEGRAM_BOT_TOKEN": "test",
            "TELEGRAM_CHAT_ID": "42",
            # Syntetický soubor má jeden obor; pojistku proti málo oborům ověřuje samostatný test.
            "LINKA_MIN_PODIL_OBORU": "0",
        })
        a = self.server.adresa
        # Zdroj: nové období uchazečů, revize výsledků, starý soubor, zmizelý zdroj, nepoužívaná sada.
        syntetika_uchazecu(self.tmp / "uchazeci.xlsx")
        self.server.soubory["/U/PZ2026_uchazeci.xlsx"] = (200, (self.tmp / "uchazeci.xlsx").read_bytes(), "Wed, 20 May 2026 13:10:56 GMT")
        self.server.soubory["/U/PZ2025_uchazeci.xlsx"] = (200, b"stary", "Wed, 20 May 2025 13:10:56 GMT")
        self.revize_xlsx = self.tmp / "revize.xlsx"
        wb = openpyxl.Workbook()
        wb.active.append(["REDIZO", "KKOV", "KAPACITA", "PŘIJATÍ"])
        wb.active.append(["999000001", "79-41-K/41", 30, 28])
        wb.save(self.revize_xlsx)
        self.server.soubory["/V/PZ2026_vysledky.xlsx"] = (200, self.revize_xlsx.read_bytes(), "Sun, 20 Sep 2026 08:00:00 GMT")
        self.server.soubory["/S/PZ2026_stary.xlsx"] = (200, b"stary", "Tue, 18 Aug 2026 20:28:32 GMT")
        self.server.soubory["/I/PZ2027_info.xlsx"] = (200, b"info", "Tue, 18 Aug 2026 20:28:32 GMT")

        def sada(pouziti, obdobi, vzor, **zobrazeno):
            return {
                "nazev": "test", "dokumentace": "docs/zdroje-dat.md", "cyklus": "rocni", "pouziti": pouziti,
                "zobrazeno": {"obdobi": obdobi, **zobrazeno}, "ocekavano": {"obdobi": None, "kdy": None, "jistota": "neznamo"},
                "po_prepnuti": "", "vystupy": [], "ukazatele": [],
                "aktualizace": {"automatizace": "priprava", "lidsky_krok": "Ručně ověřit.", "sledovat": [vzor]},
            }
        self.registr = {"sady": {
            "cermat-uchazeci-kolo1": sada("web", "2025", a + "/U/PZ{rok}_uchazeci.xlsx", stazeno="2026-06-01"),
            "sada-revize": sada("web", "2026", a + "/V/PZ{rok}_vysledky.xlsx", zkontrolovano="2026-09-12"),
            "sada-stara": sada("web", "2026", a + "/S/PZ{rok}_stary.xlsx", zkontrolovano="2026-09-12"),
            "sada-zmizela": sada("web", "2026-02-11", a + "/Z/detail"),
            "sada-info": sada("nepouzito", "2026", a + "/I/PZ{rok}_info.xlsx"),
        }}
        Path(os.environ["LINKA_REGISTR"]).write_text(json.dumps(self.registr), encoding="utf-8")

    def tearDown(self):
        os.environ.clear()
        os.environ.update(self.puvodni_env)
        shutil.rmtree(self.tmp, ignore_errors=True)

    # ------------------------------------------------------------ zjištění

    def zjisti(self):
        fronta = jadro.nacti_frontu()
        beh = jadro.zjisti(self.registr, fronta)
        return fronta, beh

    def ulohy_podle_sady(self, fronta):
        return {u["sada"]: u for u in fronta["ulohy"].values()}

    def test_zjisteni_rozlisi_druhy_zmen(self):
        fronta, beh = self.zjisti()
        u = self.ulohy_podle_sady(fronta)
        self.assertEqual(u["cermat-uchazeci-kolo1"]["druh"], "nove_obdobi")
        self.assertEqual(u["cermat-uchazeci-kolo1"]["obdobi"], "2026")
        self.assertEqual(u["sada-revize"]["druh"], "revize")
        self.assertEqual(u["sada-zmizela"]["druh"], "zmizelo")
        self.assertNotIn("sada-stara", u, "soubor starší než převzetí nemá založit úlohu")
        self.assertNotIn("sada-info", u, "nepoužívaná sada nemá zakládat úlohu")
        self.assertEqual([i["sada"] for i in beh["informace"]], ["sada-info"])

    def test_opakovany_beh_nezaklada_duplicity(self):
        fronta, _ = self.zjisti()
        jadro.uloz_frontu(fronta)
        fronta2, beh2 = self.zjisti()
        self.assertEqual(beh2["nove_ulohy"], [])
        self.assertEqual(len(fronta2["ulohy"]), len(fronta["ulohy"]))

    def test_nova_revize_znameho_souboru_zalozi_novou_ulohu(self):
        fronta, _ = self.zjisti()
        jadro.uloz_frontu(fronta)
        stav, data, _ = self.server.soubory["/S/PZ2026_stary.xlsx"]
        self.server.soubory["/S/PZ2026_stary.xlsx"] = (stav, b"nove", "Mon, 21 Sep 2026 08:00:00 GMT")
        fronta2, beh2 = self.zjisti()
        self.assertEqual([fronta2["ulohy"][k]["sada"] for k in beh2["nove_ulohy"]], ["sada-stara"])
        self.assertEqual(fronta2["ulohy"][beh2["nove_ulohy"][0]]["druh"], "revize")

    def test_znamy_soubor_v_nove_sade_bez_obdobi_zalozi_ulohu(self):
        # #635: soubor sledovala dřív jiná sada, fronta ho zná beze změny. Nová sada, která na webu
        # ještě nic nezobrazuje, musí dostat úlohu nového období (dřív ji nedostala nikdy).
        a = self.server.adresa
        fronta, _ = self.zjisti()
        jadro.uloz_frontu(fronta)
        self.assertIn(a + "/S/PZ2026_stary.xlsx", fronta["zname"])
        self.registr["sady"]["sada-nova"] = dict(self.registr["sady"]["sada-stara"], zobrazeno={"obdobi": None})
        fronta2, beh2 = self.zjisti()
        nove = [fronta2["ulohy"][k] for k in beh2["nove_ulohy"]]
        self.assertEqual([(u["sada"], u["druh"], u["obdobi"]) for u in nove], [("sada-nova", "nove_obdobi", "2026")])
        jadro.uloz_frontu(fronta2)
        _, beh3 = self.zjisti()
        self.assertEqual(beh3["nove_ulohy"], [], "opakovaný běh nezaloží druhou úlohu")

    def test_kod_je_stabilni_a_citelny(self):
        k = jadro.kod("a", "b")
        self.assertEqual(k, jadro.kod("a", "b"))
        self.assertEqual(len(k), 5)
        self.assertTrue(all(z in jadro.ABECEDA for z in k))

    # ------------------------------------------------------------ příprava

    def test_priprava_uchazecu_spusti_zpracovatele(self):
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        zpracovani.priprav(u, self.registr)
        self.assertEqual(u["stav"], "pripraveno", u.get("priprava"))
        p = u["priprava"]
        self.assertEqual(p["struktura"]["radku"], 40)
        pasma = json.loads(Path(next(k for k in p["zpracovani"]["predani"] if "pasma" in k)).read_text())
        obor = pasma["data"]["_".join(OBOR_A)]
        self.assertEqual(pasma["rok"], 2026)
        self.assertEqual(obor["prijatych"], 20)
        self.assertEqual(obor["neveslo_se"], 15)
        self.assertEqual(obor["prijato_na_vyssi_prioritu"], 5)
        self.assertIn("pasma", obor)
        self.assertEqual(set(p["zpracovani"]["predani"].values()), {"public/pasma_prijeti_2026.json", "public/soubeh_prihlasek_2026.json", "public/kontext_prihlasek_2026.json", "public/simulator_pasma_2026.json", "public/okruhy_oboru_2026.json"})
        # Index simulátoru se sestaví z nových pásem téhož schválení, ne z pásem na webu.
        # Okruhy oborů vzniknou z téhož souboru; starší ročníky, které testovací server nemá, generátor jen ohlásí.
        okruhy = json.loads(Path(next(k for k, v in p["zpracovani"]["predani"].items() if "okruhy" in v)).read_text())
        self.assertEqual(okruhy["rok"], 2026)
        self.assertIn("_".join(OBOR_A), okruhy["obory"])
        index = json.loads(Path(next(k for k, v in p["zpracovani"]["predani"].items() if "simulator" in v)).read_text())
        self.assertEqual(index["rok"], 2026)
        self.assertEqual(index["data"]["_".join(OBOR_A)][index["sloupce"].index("prijatych")], 20)

    def test_dopad_rozlisi_soubory_ktere_web_cte(self):
        revize = zpracovani.dopad_uchazeci(2025, "2025")
        self.assertIn("Přepíše public/pasma_prijeti_2025.json", revize)
        # Souběžné přihlášky čte stránka školy; revize zobrazeného roku ji změní.
        self.assertIn("public/soubeh_prihlasek_2025.json, které web čte", revize)
        self.assertIn("stránka školy public/soubeh_prihlasek_2025.json", revize)
        self.assertNotIn("nezobrazuje", revize)
        nove = zpracovani.dopad_uchazeci(2026, "2025")
        self.assertIn("web je nečte", nove)
        self.assertNotIn("Přepíše", nove)

    def test_prijat_zapsany_jako_text_se_zpracuje(self):
        syntetika_uchazecu(self.tmp / "text.xlsx", prijat_jako=str)
        self.server.soubory["/U/PZ2026_uchazeci.xlsx"] = (200, (self.tmp / "text.xlsx").read_bytes(), "Wed, 20 May 2026 13:10:56 GMT")
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        zpracovani.priprav(u, self.registr)
        self.assertEqual(u["stav"], "pripraveno", u["priprava"].get("chyba"))
        self.assertEqual(u["priprava"]["zpracovani"]["srovnani"]["oboru_nove"], 1)

    def test_prazdny_vysledek_zpracovani_je_selhani(self):
        syntetika_uchazecu(self.tmp / "nikdo.xlsx", prijat_jako=lambda v: "ne")
        self.server.soubory["/U/PZ2026_uchazeci.xlsx"] = (200, (self.tmp / "nikdo.xlsx").read_bytes(), "Wed, 20 May 2026 13:10:56 GMT")
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        zpracovani.priprav(u, self.registr)
        self.assertEqual(u["stav"], "selhalo")
        self.assertIn("žádný obor", u["priprava"]["chyba"])

    def test_malo_oboru_proti_webu_je_selhani(self):
        os.environ["LINKA_MIN_PODIL_OBORU"] = "0.5"
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        zpracovani.priprav(u, self.registr)
        self.assertEqual(u["stav"], "selhalo")
        self.assertIn("podezřele málo oborů", u["priprava"]["chyba"])

    def test_chybejici_povinny_sloupec_zastavi_zpracovani(self):
        syntetika_uchazecu(self.tmp / "vadny.xlsx", bez_sloupce="c_m_procentni_skor")
        self.server.soubory["/U/PZ2026_uchazeci.xlsx"] = (200, (self.tmp / "vadny.xlsx").read_bytes(), "Wed, 20 May 2026 13:10:56 GMT")
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        zpracovani.priprav(u, self.registr)
        self.assertEqual(u["stav"], "selhalo")
        self.assertIn("c_m_procentni_skor", u["priprava"]["chyba"])

    def test_prejmenovany_list_se_ohlasi(self):
        syntetika_uchazecu(self.tmp / "predchozi.xlsx", list_="data")
        self.registr["sady"]["cermat-uchazeci-kolo1"]["zobrazeno"]["soubor"] = str(self.tmp / "predchozi.xlsx")
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        zpracovani.priprav(u, self.registr)
        self.assertTrue(any("listy se změnily" in z for z in u["priprava"]["zmeny_struktury"]))

    def test_zmena_poradi_sloupcu_se_ohlasi(self):
        from linka.zpracovani import rozdil_struktury
        stary = {"listy": ["data"], "hlavicka": ["a", "b", "c"]}
        novy = {"listy": ["data"], "hlavicka": ["c", "a", "b"]}
        self.assertTrue(any("pořadí sloupců" in z for z in rozdil_struktury(novy, stary)))

    def test_revize_se_shodnym_otiskem_se_neoznamuje(self):
        import hashlib
        self.registr["sady"]["sada-revize"]["zobrazeno"]["sha256"] = hashlib.sha256(self.revize_xlsx.read_bytes()).hexdigest()
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["sada-revize"]
        zpracovani.priprav(u, self.registr)
        self.assertEqual(u["stav"], "bez_zmeny")
        self.assertEqual(komunikace.oznam(fronta, [], nanecisto=True), [])

    def test_poskozeny_soubor_skonci_selhanim_a_oznami_se(self):
        self.server.soubory["/V/PZ2026_vysledky.xlsx"] = (200, b"neni to xlsx", "Sun, 20 Sep 2026 08:00:00 GMT")
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["sada-revize"]
        zpracovani.priprav(u, self.registr)
        self.assertEqual(u["stav"], "selhalo")
        kody = komunikace.oznam(fronta, ["telegram"], nanecisto=False)
        self.assertIn(u["kod"], kody)
        self.assertIn("SELHALO", self.server.telegram_odeslano[0]["text"])
        text = self.server.telegram_odeslano[0]["text"]
        self.assertNotIn("Kódy k rozhodnutí", text, "selhanou úlohu nejde schválit")
        self.assertIn("Nic k rozhodnutí", text)

    # ------------------------------------------------------------ oznámení a schválení

    def pripravena_fronta(self):
        fronta, _ = self.zjisti()
        for u in fronta["ulohy"].values():
            zpracovani.priprav(u, self.registr)
        return fronta

    def test_oznameni_dorazi_do_telegramu_s_kody(self):
        fronta = self.pripravena_fronta()
        kody = komunikace.oznam(fronta, ["telegram"], nanecisto=False)
        self.assertEqual(len(kody), 3)
        text = "\n".join(z["text"] for z in self.server.telegram_odeslano)
        self.assertEqual(self.server.telegram_odeslano[0]["chat_id"], "42")
        for k in kody:
            self.assertIn(k, text)
        self.assertIn(f"schvaluji {kody[0]}", text, "návod ukazuje skutečný kód, ne zástupné KÓD")
        self.assertNotIn("KÓD“", text)
        self.assertIn("Zpracování:", text)
        self.assertTrue(all(fronta["ulohy"][k]["stav"] == "oznameno" for k in kody))
        self.assertTrue(list(Path(os.environ["LINKA_OZNAMENI"]).glob("*.txt")))
        self.assertEqual(komunikace.oznam(fronta, ["telegram"], nanecisto=False), [], "znovu se neoznamuje")

    def test_oznameni_nanecisto_neposila_nic(self):
        fronta = self.pripravena_fronta()
        komunikace.oznam(fronta, ["telegram"], nanecisto=True)
        self.assertEqual(self.server.telegram_odeslano, [])

    def zprava(self, chat, text, posun_s, odpoved_na=None):
        cas = int(dt.datetime.now(dt.timezone.utc).timestamp()) + posun_s
        self.posledni_update = getattr(self, "posledni_update", 0) + 1
        zprava = {"chat": {"id": chat}, "date": cas, "text": text}
        if odpoved_na is not None:
            zprava["reply_to_message"] = {"message_id": odpoved_na}
        return {"update_id": self.posledni_update, "message": zprava}

    def test_schvaleni_a_zamitnuti_z_telegramu(self):
        fronta = self.pripravena_fronta()
        komunikace.oznam(fronta, ["telegram"], nanecisto=False)
        u = self.ulohy_podle_sady(fronta)
        uchazeci, revize, zmizela = u["cermat-uchazeci-kolo1"]["kod"], u["sada-revize"]["kod"], u["sada-zmizela"]["kod"]
        self.server.telegram_aktualizace.extend([
            self.zprava(99, f"schvaluji {revize}", 5),                   # cizí odesílatel
            self.zprava(42, f"schvaluji {zmizela}", -3600),              # starší než oznámení
            self.zprava(42, f"Schvaluji {uchazeci.lower()}", 5),         # malá písmena
            self.zprava(42, f"Zamítám {revize}", 6),                     # diakritika
        ])
        zaznam = komunikace.uplatni_rozhodnuti(fronta, komunikace.zpravy_telegramu(), "telegram")
        self.assertEqual(fronta["ulohy"][uchazeci]["stav"], "schvaleno")
        self.assertEqual(fronta["ulohy"][revize]["stav"], "zamitnuto")
        self.assertEqual(fronta["ulohy"][zmizela]["stav"], "oznameno")
        self.assertTrue(any("nemá oprávnění" in z for z in zaznam))
        self.assertTrue(any("starší než oznámení" in z for z in zaznam))

    def test_rozhodnuti_se_potvrdi_do_telegramu_i_do_issue(self):
        fronta = self.pripravena_fronta()
        komunikace.oznam(fronta, ["telegram"], nanecisto=False)
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        u["issue"] = "https://github.com/test/repo/issues/89"
        self.server.telegram_odeslano.clear()
        self.server.telegram_aktualizace.append(self.zprava(42, f"schvaluji {u['kod']}", 5))
        udalosti = komunikace.zpracuj_zpravy(fronta, komunikace.zpravy_telegramu(), "telegram")
        volani = []
        runner = lambda prikaz, **kw: volani.append(prikaz) or SimpleNamespace(returncode=0, stdout="", stderr="")  # noqa: E731
        chyby = komunikace.potvrd(fronta, udalosti, ["telegram", "github"], nanecisto=False, registr=self.registr, runner=runner)
        self.assertEqual(chyby, [])
        self.assertEqual(len(self.server.telegram_odeslano), 1)
        self.assertIn(f"{u['kod']} schváleno", self.server.telegram_odeslano[0]["text"])
        self.assertIn("pull request", self.server.telegram_odeslano[0]["text"])
        self.assertEqual(volani[0][:4], ["gh", "issue", "comment", "89"])

    def test_zprava_se_zpracuje_jen_jednou(self):
        fronta = self.pripravena_fronta()
        komunikace.oznam(fronta, ["telegram"], nanecisto=False)
        self.server.telegram_aktualizace.append(self.zprava(42, "schvaluji ABCDE", 5))
        prvni = komunikace.zpracuj_zpravy(fronta, komunikace.zpravy_telegramu(), "telegram")
        druhy = komunikace.zpracuj_zpravy(fronta, komunikace.zpravy_telegramu(), "telegram")
        self.assertEqual([e["druh"] for e in prvni], ["neznamy_kod"])
        self.assertEqual(druhy, [], "na tutéž zprávu se neodpovídá při každém běhu")

    def test_stejne_rozhodnuti_ve_druhem_kanalu_je_tiche(self):
        fronta = self.pripravena_fronta()
        komunikace.oznam(fronta, [], nanecisto=False)
        k = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]["kod"]
        zprava = lambda i: {"id": f"t:{i}", "od": "1", "povoleny": True, "cas": jadro.ted(), "text": f"schvaluji {k}"}  # noqa: E731
        komunikace.zpracuj_zpravy(fronta, [zprava(1)], "telegram")
        udalosti = komunikace.zpracuj_zpravy(fronta, [zprava(2)], "github")
        self.assertEqual([e["druh"] for e in udalosti], ["uz_rozhodnuto"])
        self.assertEqual(komunikace.potvrd(fronta, udalosti, ["telegram"], nanecisto=False), [])
        self.assertEqual(self.server.telegram_odeslano, [])

    def test_schvaleni_bez_kodu(self):
        fronta = self.pripravena_fronta()
        kody = komunikace.oznam(fronta, ["telegram"], nanecisto=False)
        id_oznameni = fronta["ulohy"][kody[0]]["oznameni"]["telegram_zpravy"][0]
        self.server.telegram_aktualizace.extend([
            self.zprava(42, "Schvaluji kód", 5),                        # tři čekající úlohy: nejasné
            self.zprava(42, "schválil jsem to včera", 6),               # nerozpoznáno
            self.zprava(42, "schvaluji", 7, odpoved_na=id_oznameni),    # odpověď na oznámení
        ])
        udalosti = komunikace.zpracuj_zpravy(fronta, komunikace.zpravy_telegramu(), "telegram")
        druhy = [e["druh"] for e in udalosti]
        self.assertEqual(druhy[:2], ["nejasne", "nerozpoznano"])
        self.assertEqual(sorted(druhy[2:]), ["schvaleno"] * 3)
        komunikace.potvrd(fronta, udalosti, ["telegram"], nanecisto=False)
        text = self.server.telegram_odeslano[-1]["text"]
        self.assertIn("čeká víc úloh", text)
        self.assertIn("nerozuměl", text)

    def test_jedina_cekajici_uloha_se_schvali_bez_kodu_i_komentarem(self):
        fronta = self.pripravena_fronta()
        komunikace.oznam(fronta, [], nanecisto=False)
        u = self.ulohy_podle_sady(fronta)
        uchazeci, revize = u["cermat-uchazeci-kolo1"], u["sada-revize"]
        zprava = {"id": "g:1", "od": "tangero", "povoleny": True, "cas": jadro.ted(), "text": "Schvaluji.", "uloha": revize["kod"], "issue": "7"}
        self.assertEqual([e["druh"] for e in komunikace.zpracuj_zpravy(fronta, [zprava], "github")], ["schvaleno"])
        self.assertEqual(uchazeci["stav"], "oznameno", "komentář v issue platí jen pro jeho úlohu")
        u["sada-zmizela"]["stav"] = "zamitnuto"
        zprava = {"id": "t:1", "od": "42", "povoleny": True, "cas": jadro.ted(), "text": "zamítám"}
        self.assertEqual([e["druh"] for e in komunikace.zpracuj_zpravy(fronta, [zprava], "telegram")], ["zamitnuto"])
        self.assertEqual(uchazeci["stav"], "zamitnuto")

    # ------------------------------------------------------------ předání

    def schvalena_uloha_uchazecu(self):
        fronta = self.pripravena_fronta()
        komunikace.oznam(fronta, [], nanecisto=False)
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        komunikace.uplatni_rozhodnuti(fronta, [{"od": "test", "povoleny": True, "cas": jadro.ted(), "text": f"schvaluji {u['kod']}"}], "test")
        return fronta, u

    def test_znovu_otevrena_uloha_ceka_na_nove_schvaleni(self):
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        u["priprava"] = {"souhrn": "staré"}
        u["oznameni"] = {"cas": "2026-09-13T09:00:00+00:00", "kanaly": ["soubor"]}
        u["rozhodnuti"] = {"cas": "2026-09-13T10:00:00+00:00", "rozhodnuti": "schvaleno"}
        jadro.zmen_stav(u, "predano")
        with self.assertRaises(ValueError):
            jadro.znovu_otevri(u, " ")
        jadro.znovu_otevri(u, "sada dostala zpracovatele")
        self.assertEqual(u["stav"], "zjisteno")
        self.assertNotIn("priprava", u)
        self.assertEqual(u["predchozi_kola"][0]["stav"], "predano")
        # Staré schválení nové oznámení nepotvrdí.
        u["oznameni"] = {"cas": "2026-09-14T08:00:00+00:00", "kanaly": ["soubor"]}
        jadro.zmen_stav(u, "oznameno")
        zprava = {"od": "1", "povoleny": True, "cas": "2026-09-13T10:00:00+00:00", "text": f"schvaluji {u['kod']}"}
        komunikace.uplatni_rozhodnuti(fronta, [zprava], "telegram")
        self.assertEqual(u["stav"], "oznameno")
        with self.assertRaises(ValueError):
            jadro.znovu_otevri(u, "nelze, čeká na rozhodnutí")

    def test_predani_vyzaduje_schvaleni(self):
        fronta = self.pripravena_fronta()
        u = self.ulohy_podle_sady(fronta)["cermat-uchazeci-kolo1"]
        with self.assertRaises(RuntimeError):
            predani.predej(u, self.registr, nanecisto=True)

    def test_schvalena_uloha_bez_chyby_predani_se_neotevre(self):
        _, u = self.schvalena_uloha_uchazecu()
        with self.assertRaises(ValueError):
            jadro.znovu_otevri(u, "úloha ještě neselhala")

    def test_predani_nanecisto_nevola_git(self):
        _, u = self.schvalena_uloha_uchazecu()

        def zakazany_runner(*a, **kw):
            raise AssertionError("nanečisto se nesmí nic spouštět")

        vysledek = predani.predej(u, self.registr, nanecisto=True, runner=zakazany_runner)
        self.assertEqual(u["stav"], "schvaleno")
        self.assertTrue(vysledek["plan"]["vetev"].startswith("data/cermat-uchazeci-kolo1-2026-"))
        self.assertIn(["gh", "pr", "create", "--base", "main", "--head", vysledek["plan"]["vetev"], "--title", vysledek["plan"]["nadpis"], "--body", "…"], vysledek["prikazy"])

    def test_predani_s_falesnym_gitem(self):
        _, u = self.schvalena_uloha_uchazecu()
        volani = []

        def runner(prikaz, **kw):
            volani.append(prikaz)
            vystup = "https://github.com/test/pr/1" if prikaz[:3] == ["gh", "pr", "create"] else ""
            return SimpleNamespace(returncode=0, stdout=vystup, stderr="")

        vysledek = predani.predej(u, self.registr, nanecisto=False, runner=runner)
        self.assertEqual(u["stav"], "predano")
        self.assertEqual(vysledek["pull_request"], "https://github.com/test/pr/1")
        self.assertEqual([v[:2] for v in volani][:2], [["git", "fetch"], ["git", "worktree"]])
        self.assertIn("push", volani[4])

    def test_predani_zalozi_pr_tokenem_app(self):
        # PR z předání zakládá App (PREDANI_GH_TOKEN), aby na něm běžely kontroly (#440); ostatní příkazy bez něj.
        _, u = self.schvalena_uloha_uchazecu()
        tokeny = {}

        def runner(prikaz, **kw):
            tokeny[" ".join(prikaz[:3])] = (kw.get("env") or {}).get("GH_TOKEN")
            vystup = "https://github.com/test/pr/1" if prikaz[:3] == ["gh", "pr", "create"] else ""
            return SimpleNamespace(returncode=0, stdout=vystup, stderr="")

        with mock.patch.dict(os.environ, {"PREDANI_GH_TOKEN": "token-app"}):
            predani.predej(u, self.registr, nanecisto=False, runner=runner)
        self.assertEqual(tokeny["gh pr create"], "token-app")
        self.assertIsNone(tokeny["git fetch origin"])

    def test_predani_odmitne_zmeneny_zdroj(self):
        _, u = self.schvalena_uloha_uchazecu()
        for zdroj in u["priprava"]["zpracovani"]["predani"]:
            Path(zdroj).unlink()
        syntetika_uchazecu(self.tmp / "jiny.xlsx", list_="jiny")
        self.server.soubory["/U/PZ2026_uchazeci.xlsx"] = (200, (self.tmp / "jiny.xlsx").read_bytes(), "Thu, 21 May 2026 10:00:00 GMT")
        runner = lambda *a, **kw: SimpleNamespace(returncode=0, stdout="", stderr="")  # noqa: E731
        for _ in range(2):  # ani opakované předání neschválený soubor nepředá
            with self.assertRaisesRegex(RuntimeError, "zdroj se od schválení změnil"):
                predani.predej(u, self.registr, nanecisto=False, runner=runner)
        self.assertEqual(u["stav"], "schvaleno")

    def test_nepodporovana_sada_se_preda_bez_souboru(self):
        fronta = self.pripravena_fronta()
        komunikace.oznam(fronta, [], nanecisto=False)
        u = self.ulohy_podle_sady(fronta)["sada-zmizela"]
        komunikace.uplatni_rozhodnuti(fronta, [{"od": "t", "povoleny": True, "cas": jadro.ted(), "text": f"schvaluji {u['kod']}"}], "test")
        vysledek = predani.predej(u, self.registr, nanecisto=False, runner=lambda *a, **kw: self.fail("bez gitu"))
        self.assertEqual(u["stav"], "predano")
        self.assertIn("Ručně ověřit", vysledek["poznamka"])

    def test_prikazova_radka_predani_hlasi_vysledek_i_chybu_jednou(self):
        fronta, u = self.schvalena_uloha_uchazecu()
        u["issue"] = "https://github.com/test/repo/issues/89"
        jadro.uloz_frontu(fronta)
        prikaz = [sys.executable, str(KOREN / "scripts/datova-linka.py"), "predej", "--vse-schvalene", "--kanal", "telegram"]
        # Git v testu neexistuje jako repozitář s origin: předání selže, fronta se přesto uloží.
        env = {**os.environ, "LINKA_KOREN": str(self.tmp)}
        for _ in range(2):
            r = subprocess.run(prikaz, capture_output=True, text=True, env=env)
            self.assertNotEqual(r.returncode, 0)
        ulozena = jadro.nacti_frontu()["ulohy"][u["kod"]]
        self.assertEqual(ulozena["stav"], "schvaleno")
        self.assertIn("predani_chyba", ulozena)
        hlaseni = [z["text"] for z in self.server.telegram_odeslano if "předání selhalo" in z["text"]]
        self.assertEqual(len(hlaseni), 1, "stejná chyba se hlásí jen jednou")

    # ------------------------------------------------------------ jízdní řády

    def sada_jizdnich_radu(self):
        """Sada doprava-gtfs: pevná adresa, zdroj vychází denně, období podle jízdního řádu."""
        self.server.soubory["/J/gtfs.zip"] = (200, syntetika_gtfs(self.tmp / "gtfs.zip"), "Mon, 14 Dec 2026 03:00:00 GMT")
        self.registr["sady"]["doprava-gtfs"] = {
            "nazev": "test", "dokumentace": "docs/zdroje-dat.md", "cyklus": "rucni", "pouziti": "web",
            "zobrazeno": {"obdobi": "2026-02-07"}, "ocekavano": {"obdobi": None, "kdy": None, "jistota": "neznamo"},
            "po_prepnuti": "", "vystupy": [], "ukazatele": [],
            "aktualizace": {"automatizace": "priprava", "lidsky_krok": "", "sledovat": [self.server.adresa + "/J/gtfs.zip"],
                            "revize_oznamovat": False, "obdobi": "jizdni-rad"},
        }

    def uloha_jizdnich_radu(self):
        os.environ["LINKA_DNES"] = "2026-12-14"
        fronta, _ = self.zjisti()
        u = self.ulohy_podle_sady(fronta)["doprava-gtfs"]
        u["historie"][-1]["cas"] = "2026-12-14T05:30:00+00:00"  # referenční pondělí se odvozuje i z data otevření
        return fronta, u

    def priprav_jizdni_rady(self, u, stavajici: Path | None = None, skoly: Path | None = None):
        zpracovatel = functools.partial(zpracovani.zpracuj_jizdni_rady, stavajici=stavajici or self.tmp / "zadny-graf.json",
                                        skoly=skoly or self.tmp / "zadne-skoly.json")
        with mock.patch.dict(zpracovani.ZPRACOVATELE, {"doprava-gtfs": zpracovatel}):
            zpracovani.priprav(u, self.registr)

    def test_jizdni_rady_zalozi_ulohu_jen_po_zmene_jizdniho_radu(self):
        self.sada_jizdnich_radu()
        fronta, _ = self.zjisti()  # 13. 9. 2026: platí jízdní řád od 14. 12. 2025, na webu je únor 2026
        self.assertNotIn("doprava-gtfs", self.ulohy_podle_sady(fronta))
        os.environ["LINKA_DNES"] = "2026-12-08"  # ruční běh v týdnu před změnou úlohu ještě nezaloží
        fronta, _ = self.zjisti()
        self.assertNotIn("doprava-gtfs", self.ulohy_podle_sady(fronta))
        jadro.uloz_frontu(fronta)
        fronta, u = self.uloha_jizdnich_radu()
        self.assertEqual((u["druh"], u["obdobi"]), ("nove_obdobi", "2026-12-13"))
        jadro.uloz_frontu(fronta)
        # Zdroj vyjde další den znovu: tatáž úloha, žádná nová.
        stav, data, _ = self.server.soubory["/J/gtfs.zip"]
        self.server.soubory["/J/gtfs.zip"] = (stav, data, "Tue, 15 Dec 2026 03:00:00 GMT")
        os.environ["LINKA_DNES"] = "2026-12-21"
        _, beh = self.zjisti()
        self.assertEqual(beh["nove_ulohy"], [])

    def test_selhana_priprava_jizdnich_radu_se_zkusi_znovu(self):
        self.sada_jizdnich_radu()
        fronta, u = self.uloha_jizdnich_radu()
        jadro.zmen_stav(u, "selhalo", "zdroj ještě nepokrývá nové pondělí")
        jadro.uloz_frontu(fronta)
        os.environ["LINKA_DNES"] = "2026-12-21"
        fronta, beh = self.zjisti()
        self.assertEqual(beh["nove_ulohy"], [u["kod"]])
        self.assertEqual(fronta["ulohy"][u["kod"]]["stav"], "zjisteno")

    def test_znovu_otevrena_uloha_jizdnich_radu_vezme_cerstve_pondeli(self):
        self.sada_jizdnich_radu()
        _, u = self.uloha_jizdnich_radu()
        jadro.zmen_stav(u, "selhalo", "předání: výstup se od schválení změnil")
        jadro.znovu_otevri(u, "referenční pondělí už zdroj nepokrývá")
        u["historie"][-1]["cas"] = "2027-01-05T08:00:00+00:00"
        self.priprav_jizdni_rady(u)
        graf = json.loads(Path(next(iter(u["priprava"]["zpracovani"]["predani"]))).read_text(encoding="utf-8"))
        self.assertEqual(graf["metadata"]["reference_date"], "2027-01-11")

    def test_rucni_zalozeni_obnovi_jizdni_rad_uprostred_obdobi(self):
        self.sada_jizdnich_radu()
        self.registr["sady"]["doprava-gtfs"]["zobrazeno"]["obdobi"] = "2026-12-20"
        os.environ["LINKA_DNES"] = "2027-01-20"
        fronta, _ = self.zjisti()
        self.assertNotIn("doprava-gtfs", self.ulohy_podle_sady(fronta), "uprostřed zobrazeného jízdního řádu zjištění nic nezaloží")
        k = jadro.zaloz_rucne(self.registr, fronta, "doprava-gtfs", "obnova po změnách linek")
        u = fronta["ulohy"][k]
        self.assertEqual((u["druh"], u["obdobi"], u["stav"]), ("revize", "2026-12-13", "zjisteno"))
        with self.assertRaises(ValueError):
            jadro.zaloz_rucne(self.registr, fronta, "doprava-gtfs", "podruhé týž den")
        with self.assertRaises(ValueError):
            jadro.zaloz_rucne(self.registr, fronta, "doprava-gtfs", " ")
        u["historie"][-1]["cas"] = "2027-01-20T15:00:00+00:00"
        self.priprav_jizdni_rady(u)
        self.assertEqual(u["stav"], "pripraveno", u.get("priprava"))
        graf = json.loads(Path(next(iter(u["priprava"]["zpracovani"]["predani"]))).read_text(encoding="utf-8"))
        self.assertEqual(graf["metadata"]["reference_date"], "2027-01-25")

    def test_zmizely_zdroj_jizdnich_radu_se_ohlasi_hned(self):
        self.sada_jizdnich_radu()
        del self.server.soubory["/J/gtfs.zip"]
        fronta, _ = self.zjisti()
        self.assertEqual(self.ulohy_podle_sady(fronta)["doprava-gtfs"]["druh"], "zmizelo")

    def test_priprava_jizdnich_radu_postavi_graf(self):
        self.sada_jizdnich_radu()
        _, u = self.uloha_jizdnich_radu()
        self.priprav_jizdni_rady(u)
        self.assertEqual(u["stav"], "pripraveno", u.get("priprava"))
        zpr = u["priprava"]["zpracovani"]
        graf = json.loads(Path(next(iter(zpr["predani"]))).read_text(encoding="utf-8"))
        self.assertEqual(list(zpr["predani"].values()), ["data/transit_graph.json"])
        self.assertEqual(graf["metadata"]["reference_date"], "2026-12-14")
        self.assertEqual(graf["metadata"]["source_published"], "2026-12-14")
        self.assertEqual(sorted(graf["stops"]), ["A", "B", "C"])
        self.assertFalse((self.tmp / "prace" / u["kod"] / "GTFS").exists(), "rozbalená data se po stavbě mažou")
        self.assertIn("referenční pondělí 2026-12-14", komunikace.text_ulohy(u))

    def test_jizdni_rady_neprevezmou_soubory_z_predchoziho_pokusu(self):
        self.sada_jizdnich_radu()
        _, u = self.uloha_jizdnich_radu()
        zbytky = self.tmp / "prace" / u["kod"] / "GTFS"
        zbytky.mkdir(parents=True)
        # Výjimka ze starého vydání by spoj v referenční pondělí zrušila.
        (zbytky / "calendar_dates.txt").write_text("service_id,date,exception_type\nVSE,20261214,2\n")
        self.priprav_jizdni_rady(u)
        self.assertEqual(u["stav"], "pripraveno", u.get("priprava"))
        self.assertFalse(zbytky.exists())

    def test_jizdni_rady_s_mensim_pokrytim_nez_web_selzou(self):
        self.sada_jizdnich_radu()
        web = self.tmp / "web-graf.json"
        stanice = {f"S{i}": [f"S{i}", 49.2, 16.6] for i in range(40)}
        web.write_text(json.dumps({"metadata": {}, "stops": stanice, "edges": {s: [] for s in stanice}, "headways": {}}))
        _, u = self.uloha_jizdnich_radu()
        self.priprav_jizdni_rady(u, stavajici=web)
        self.assertEqual(u["stav"], "selhalo")
        self.assertIn("stations with departures: 2 vs 40", u["priprava"]["chyba"])

    def test_predani_jizdnich_radu_porovna_otisk_grafu(self):
        self.sada_jizdnich_radu()
        fronta, u = self.uloha_jizdnich_radu()
        self.priprav_jizdni_rady(u)
        komunikace.oznam(fronta, [], nanecisto=False)
        komunikace.uplatni_rozhodnuti(fronta, [{"od": "t", "povoleny": True, "cas": jadro.ted(), "text": f"schvaluji {u['kod']}"}], "test")
        runner = lambda prikaz, **kw: SimpleNamespace(returncode=0, stdout="https://github.com/test/pr/2" if prikaz[:2] == ["gh", "pr"] else "", stderr="")  # noqa: E731
        zpracovatel = functools.partial(zpracovani.zpracuj_jizdni_rady, stavajici=self.tmp / "zadny-graf.json",
                                        skoly=self.tmp / "zadne-skoly.json")
        # Pracovní soubory chybí (další běh v GitHub Actions) a zdroj mezitím vyšel znovu s jiným otiskem.
        shutil.rmtree(self.tmp / "prace")
        self.server.soubory["/J/gtfs.zip"] = (200, syntetika_gtfs(self.tmp / "gtfs.zip", odjezdy=("07:30:00",)), "Wed, 16 Dec 2026 03:00:00 GMT")
        with mock.patch.dict(zpracovani.ZPRACOVATELE, {"doprava-gtfs": zpracovatel}):
            schvaleny_otisk = u["priprava"]["zpracovani"]["otisk_vystupu"]
            for _ in range(2):  # ani opakované předání neschválený graf nepředá
                with self.assertRaisesRegex(RuntimeError, "výstup se od schválení změnil"):
                    predani.predej(u, self.registr, nanecisto=False, runner=runner)
            self.assertEqual(u["stav"], "schvaleno")
            self.assertEqual(u["priprava"]["zpracovani"]["otisk_vystupu"], schvaleny_otisk)
            self.assertFalse(any(Path(z).exists() for z in u["priprava"]["zpracovani"]["predani"]))
            # Nové vydání beze změny spojů: graf je stejný, předá se, i když se otisk ZIPu liší.
            self.server.soubory["/J/gtfs.zip"] = (200, syntetika_gtfs(self.tmp / "gtfs.zip", navic=" 2"), "Thu, 17 Dec 2026 03:00:00 GMT")
            vysledek = predani.predej(u, self.registr, nanecisto=False, runner=runner)
        self.assertEqual(u["stav"], "predano")
        self.assertEqual(list(vysledek["plan"]["soubory"].values()), ["data/transit_graph.json"])
        self.assertIn(u["priprava"]["stazeno"]["sha256"], vysledek["plan"]["telo"], "popis PR nese otisk znovu staženého zdroje")
        self.assertIn(hashlib.sha256((self.tmp / "gtfs.zip").read_bytes()).hexdigest(), vysledek["plan"]["telo"])
        self.assertTrue(vysledek["plan"]["vetev"].startswith("data/doprava-gtfs-2026-12-13-"))

    def test_zmeneny_graf_lze_po_chybe_predani_znovu_otevrit_prikazem(self):
        self.sada_jizdnich_radu()
        fronta, u = self.uloha_jizdnich_radu()
        self.priprav_jizdni_rady(u)
        komunikace.oznam(fronta, [], nanecisto=False)
        komunikace.uplatni_rozhodnuti(fronta, [{"od": "t", "povoleny": True, "cas": jadro.ted(), "text": f"schvaluji {u['kod']}"}], "test")
        stare_rozhodnuti = u["rozhodnuti"].copy()
        # CLI běží nad stejným syntetickým grafem a skutečnými skripty, bez gitu a vnější sítě.
        (self.tmp / "data").mkdir()
        shutil.copyfile(next(iter(u["priprava"]["zpracovani"]["predani"])), self.tmp / "data/transit_graph.json")
        (self.tmp / "scripts").symlink_to(KOREN / "scripts", target_is_directory=True)
        Path(os.environ["LINKA_REGISTR"]).write_text(json.dumps(self.registr), encoding="utf-8")
        jadro.uloz_frontu(fronta)
        shutil.rmtree(self.tmp / "prace")
        self.server.soubory["/J/gtfs.zip"] = (200, syntetika_gtfs(self.tmp / "gtfs.zip", odjezdy=("07:30:00",)), "Wed, 16 Dec 2026 03:00:00 GMT")
        prikaz = [sys.executable, str(KOREN / "scripts/datova-linka.py")]
        env = {**os.environ, "LINKA_KOREN": str(self.tmp)}
        r = subprocess.run([*prikaz, "predej", u["kod"]], capture_output=True, text=True, env=env)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("výstup se od schválení změnil", r.stderr)
        ulozena = jadro.nacti_frontu()["ulohy"][u["kod"]]
        self.assertEqual(ulozena["stav"], "schvaleno")
        self.assertIn("predani_chyba", ulozena)
        r = subprocess.run([*prikaz, "znovu", u["kod"], "--duvod", "zdroj už nepokrývá původní pondělí"], capture_output=True, text=True, env=env)
        self.assertEqual(r.returncode, 0, r.stderr)
        fronta = jadro.nacti_frontu()
        u = fronta["ulohy"][u["kod"]]
        self.assertEqual(u["stav"], "zjisteno")
        self.assertNotIn("rozhodnuti", u)
        self.assertNotIn("predani_chyba", u)
        self.assertIn("predani_chyba", u["predchozi_kola"][-1])
        u["historie"][-1]["cas"] = "2027-01-05T08:00:00+00:00"
        self.server.soubory["/J/gtfs.zip"] = (200, syntetika_gtfs(self.tmp / "gtfs.zip"), "Tue, 5 Jan 2027 03:00:00 GMT")
        self.priprav_jizdni_rady(u)
        graf = json.loads(Path(next(iter(u["priprava"]["zpracovani"]["predani"]))).read_text())
        self.assertEqual(graf["metadata"]["reference_date"], "2027-01-11")
        komunikace.oznam(fronta, [], nanecisto=False)
        u["oznameni"]["cas"] = "2027-01-05T09:00:00+00:00"
        komunikace.uplatni_rozhodnuti(fronta, [{"od": "t", "povoleny": True, "cas": stare_rozhodnuti["cas"], "text": f"schvaluji {u['kod']}"}], "test")
        self.assertEqual(u["stav"], "oznameno", "staré rozhodnutí nové oznámení neschválí")

    def schvalena_uloha_jizdnich_radu(self, **priprava):
        self.sada_jizdnich_radu()
        fronta, u = self.uloha_jizdnich_radu()
        self.priprav_jizdni_rady(u, **priprava)
        self.assertEqual(u["stav"], "pripraveno", u.get("priprava"))
        komunikace.oznam(fronta, [], nanecisto=False)
        komunikace.uplatni_rozhodnuti(fronta, [{"od": "t", "povoleny": True, "cas": jadro.ted(), "text": f"schvaluji {u['kod']}"}], "test")
        return fronta, u

    def skoly(self, *zaznamy: tuple[str, float, float, float]) -> Path:
        """Smyšlené polohy škol: (RED IZO, šířka, délka, dosavadní vzdálenost k zastávce)."""
        cesta = self.tmp / "skoly.json"
        cesta.write_text(json.dumps({"metadata": {}, "schools": {
            r: {"stop_id": "CISJR:1|CRZ:1", "stop_name": "stará", "lat": lat, "lon": lon, "distance_km": d, "method": "address"}
            for r, lat, lon, d in zaznamy}}), encoding="utf-8")
        return cesta

    def test_predani_jizdnich_radu_vezme_schvaleny_graf_z_artefaktu(self):
        # K1 (#500): schválení druhý den. Zdroj mezitím vyšel s jinými spoji, předání přesto vezme schválený graf.
        os.environ["LINKA_BEH_ID"] = "4242"
        fronta, u = self.schvalena_uloha_jizdnich_radu()
        del os.environ["LINKA_BEH_ID"]
        self.assertEqual(u["priprava"]["artefakt"], {"beh": "4242", "nazev": "datova-linka-4242"})
        # Artefakt má strukturu jako upload-artifact z data/linka: prace/<KÓD>/…
        artefakt = self.tmp / "artefakt"
        shutil.copytree(self.tmp / "prace", artefakt / "prace", ignore=shutil.ignore_patterns("*.zip"))
        schvaleny = Path(next(iter(u["priprava"]["zpracovani"]["predani"]))).read_bytes()
        shutil.rmtree(self.tmp / "prace")
        self.server.soubory["/J/gtfs.zip"] = (200, syntetika_gtfs(self.tmp / "gtfs.zip", odjezdy=("07:30:00",)), "Tue, 15 Dec 2026 03:00:00 GMT")
        stazene = []

        def stahni_artefakt(beh, nazev, cil):
            stazene.append((beh, nazev))
            shutil.copytree(artefakt, cil, dirs_exist_ok=True)

        runner = lambda prikaz, **kw: SimpleNamespace(returncode=0, stdout="https://github.com/test/pr/3" if prikaz[:2] == ["gh", "pr"] else "", stderr="")  # noqa: E731
        vysledek = predani.predej(u, self.registr, nanecisto=False, runner=runner, stahni_artefakt_fn=stahni_artefakt)
        self.assertEqual(stazene, [("4242", "datova-linka-4242")])
        self.assertEqual(u["stav"], "predano")
        self.assertEqual(Path(next(iter(vysledek["plan"]["soubory"]))).read_bytes(), schvaleny)

    def test_predani_bez_artefaktu_poradi_novou_ulohu(self):
        # K2 (#500): artefakt chybí (vypršel) a znovu postavený graf je jiný: chyba radí zamítnutí a novou úlohu.
        os.environ["LINKA_BEH_ID"] = "4243"
        _, u = self.schvalena_uloha_jizdnich_radu()
        del os.environ["LINKA_BEH_ID"]
        shutil.rmtree(self.tmp / "prace")
        self.server.soubory["/J/gtfs.zip"] = (200, syntetika_gtfs(self.tmp / "gtfs.zip", odjezdy=("07:30:00",)), "Tue, 15 Dec 2026 03:00:00 GMT")

        def chybi(beh, nazev, cil):
            raise RuntimeError(f"artefakt {nazev} se nepodařilo stáhnout: no artifact matches")

        zpracovatel = functools.partial(zpracovani.zpracuj_jizdni_rady, stavajici=self.tmp / "zadny-graf.json",
                                        skoly=self.tmp / "zadne-skoly.json")
        with mock.patch.dict(zpracovani.ZPRACOVATELE, {"doprava-gtfs": zpracovatel}):
            with self.assertRaises(RuntimeError) as chyba:
                predani.predej(u, self.registr, nanecisto=False, runner=lambda *a, **kw: self.fail("bez gitu"),
                               stahni_artefakt_fn=chybi)
        text = str(chyba.exception)
        self.assertIn("výstup se od schválení změnil", text)
        self.assertIn("no artifact matches", text)
        self.assertIn(f"zamítám {u['kod']}", text)
        self.assertIn("zalozit=doprava-gtfs", text)
        self.assertEqual(u["stav"], "schvaleno")

    def test_artefakt_s_jinym_otiskem_se_nepreda(self):
        os.environ["LINKA_BEH_ID"] = "4244"
        _, u = self.schvalena_uloha_jizdnich_radu()
        del os.environ["LINKA_BEH_ID"]
        graf = next(iter(u["priprava"]["zpracovani"]["predani"]))
        artefakt = self.tmp / "artefakt" / "prace" / u["kod"]
        artefakt.mkdir(parents=True)
        (artefakt / Path(graf).name).write_text("{}")
        shutil.rmtree(self.tmp / "prace")
        with self.assertRaisesRegex(RuntimeError, "nemá schválený otisk"):
            predani.obnov_z_artefaktu(u, lambda beh, nazev, cil: shutil.copytree(self.tmp / "artefakt", cil, dirs_exist_ok=True))
        self.assertFalse(Path(graf).exists())

    def test_jizdni_rady_prepocitaji_zastavky_skol(self):
        # K3 a K4 (#500): PR nese i přepočtené zastávky škol, oznámení hlásí změnu ID a vzdálené zastávky.
        web = self.tmp / "web-graf.json"
        # Graf na webu má stejné pokrytí (2 stanice s odjezdy, 2 spoje), ale stará ID zastávek.
        web.write_text(json.dumps({"metadata": {"parent_stations": 3, "directed_edges": 2, "routes_with_headway": 1,
                                                "trips_in_window": 2},
                                   "stops": {f"CISJR:{i}": [f"S{i}", 50.1, 14.4] for i in range(3)},
                                   "edges": {f"CISJR:{i}": [] for i in range(2)}, "headways": {}}))
        skoly = self.skoly(("600000001", 50.1001, 14.4, 0.05), ("600000002", 50.2, 14.4, 0.1))
        _, u = self.schvalena_uloha_jizdnich_radu(stavajici=web, skoly=skoly)
        zpr = u["priprava"]["zpracovani"]
        self.assertEqual(sorted(zpr["predani"].values()), ["data/school_locations.json", "data/transit_graph.json"])
        prepoctene = json.loads(Path(next(z for z, c in zpr["predani"].items() if c == "data/school_locations.json")).read_text())
        self.assertEqual(prepoctene["schools"]["600000001"]["stop_id"], "A")
        self.assertEqual(json.loads(skoly.read_text())["schools"]["600000001"]["stop_id"], "CISJR:1|CRZ:1", "vstup se nemění")
        self.assertEqual(zpr["srovnani"]["zastavky_skol"],
                         {"skol": 2, "dal_nez_chuze": 1, "dal_o_200_m": 1, "chybejici_id": 3, "id_na_webu": 3})
        text = komunikace.text_ulohy(u)
        self.assertIn("ID zastávek grafu na webu, která nový graf nemá: 3 z 3 (POZOR: zdroj změnil ID zastávek)", text)
        self.assertIn("dál než 1,5 km pěšky 1", text)
        self.assertIn("data/school_locations.json", text)
        plan = predani.predej(u, self.registr, nanecisto=True)["plan"]
        self.assertIn("data/school_locations.json", plan["soubory"].values())

    def test_zamitnuti_ukonci_schvalenou_ulohu_s_chybou_predani(self):
        # K5 (#500): schválenou úlohu, kterou nejde předat, ukončí „zamítám KÓD“; bez chyby předání to nejde.
        fronta, u = self.schvalena_uloha_uchazecu()
        zprava = {"od": "t", "povoleny": True, "cas": jadro.ted(), "text": f"zamítám {u['kod']}"}
        self.assertEqual([e["druh"] for e in komunikace.zpracuj_zpravy(fronta, [zprava], "test")], ["nelze"])
        self.assertEqual(u["stav"], "schvaleno")
        u["predani_chyba"] = {"cas": jadro.ted(), "chyba": "výstup se od schválení změnil"}
        udalosti = komunikace.zpracuj_zpravy(fronta, [{**zprava, "cas": jadro.ted()}], "test")
        self.assertEqual([e["druh"] for e in udalosti], ["zamitnuto"])
        self.assertEqual(u["stav"], "zamitnuto")
        self.assertEqual(u["predchozi_rozhodnuti"]["rozhodnuti"], "schvaleno")
        self.assertIn("Nic se nepředá", komunikace.text_potvrzeni(u))
        # Komentář v issue úlohy, která čeká jen na předání, linka čte také.
        u2 = self.ulohy_podle_sady(fronta)["sada-revize"]
        u2.update(stav="schvaleno", issue="https://github.com/test/repo/issues/7", predani_chyba={"chyba": "x"})
        komentar = {"comments": [{"url": "c1", "author": {"login": "vlastnik"}, "authorAssociation": "OWNER",
                                  "createdAt": jadro.ted(), "body": f"zamítám {u2['kod']}"}]}
        runner = lambda *a, **kw: SimpleNamespace(returncode=0, stdout=json.dumps(komentar), stderr="")  # noqa: E731
        self.assertEqual([z["uloha"] for z in komunikace.zpravy_githubu(fronta, runner=runner)], [u2["kod"]])

    # ------------------------------------------------------------ příkazová řádka

    def test_prikazova_radka_cely_beh_nanecisto(self):
        r = subprocess.run([sys.executable, str(KOREN / "scripts/datova-linka.py"), "--nanecisto", "beh", "--kanal", "telegram"],
                           capture_output=True, text=True, env=os.environ)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn("zjištění: 3 nových úloh", r.stdout)
        self.assertIn("[nanečisto] Telegram by dostal", r.stdout)
        self.assertEqual(self.server.telegram_odeslano, [])
        self.assertFalse(Path(os.environ["LINKA_FRONTA"]).exists(), "nanečisto se fronta neukládá")


if __name__ == "__main__":
    unittest.main()
