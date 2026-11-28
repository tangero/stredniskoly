#!/usr/bin/env python3
"""Nabídky bez jednotné zkoušky (JPZ) pro web: fáze 2 / etapa 1 issue #244.

Z agregátů CERMATu 2026 a 2025, 2. kola 2026 a rejstříku MŠMT vyrobí jediný soubor
`src/data/obory-bez-jpz-2026.json`, který zatím nic na webu nečte (zobrazení je etapa 3).
Stávající výstupy webu (`applications_2026.json`, `cermat_results_*.json`, `schools_data.json`,
`druhe_kolo.json`) se nemění; filtr `is_valid_flat` v `import_cermat_results.py` zůstává.

Rozsah (návrh `docs/navrh-obory-bez-jpz-2027.md`, oddíl 1 a 10.6):
- denní nezkrácené nabídky bez JPZ (POVINNOST JPZ není 1),
- nedenní nezkrácené nástavby L/5x (68× L/51 a 4× L/52; konají JPZ, bez výsledků bodů) s příznakem `pokracovani` (jen „kam dál po výučním listu“),
- protějšek z roku 2025 (stejné párování jako u oborů se zkouškou, `match_obory_2025_2026.py`),
- 2. kolo 2026 (klíč `build-druhe-kolo.py`),
- domovy mládeže a internáty (druh H22, H21) podle REDIZO; bez osobních údajů,
- ostatní nedenní nabídky (dálková, kombinovaná, distanční, večerní, i zkrácené) se základními počty
  1. a 2. kola pro oddíl „Studium při práci a pro dospělé“ na stránce školy (projekt #593, etapa E1,
  návrh `docs/navrh-nedenni-formy-2027.md`); jen u škol, které mají na webu stránku.

Čte jen místní soubory, na síť se nedotazuje.

Použití:
    python3 scripts/build-obory-bez-jpz.py [--vystup cesta.json]
"""

from __future__ import annotations

import argparse
import contextlib
import hashlib
import importlib.util
import io
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
KOLO1_2026 = ROOT / "data/PZ2026_kolo1_skolobory_vysledky.xlsx"
KOLO1_2025 = ROOT / "data/PZ2025_kolo1_skolobory_vysledky.xlsx"
KOLO2_2026 = ROOT / "data/PZ2026_kolo2_skolobory_vysledky.xlsx"
REJSTRIK = ROOT / "data/msmt_rejstrik/rssz-2026-06-30.jsonld"
VYSTUP = ROOT / "src/data/obory-bez-jpz-2026.json"

KKOV_KAT = re.compile(r"^\d{2}-\d{2}-([A-Z])/\d{2}$")
NASTAVBA = re.compile(r"-L/5\d$")
DOMOVY = {"H21": "internát", "H22": "domov mládeže"}


def _modul(soubor: str, jmeno: str):
    spec = importlib.util.spec_from_file_location(jmeno, ROOT / "scripts" / soubor)
    modul = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modul)
    return modul


def kategorie(kkov: str) -> str:
    m = KKOV_KAT.match((kkov or "").strip())
    return m.group(1) if m else "?"


def cislo(v) -> int | None:
    """Počet jako celé číslo; chybějící hodnota zůstává None (nikdy se nenahrazuje nulou)."""
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        return None
    return int(v)


def nacti(soubor: Path) -> list[dict]:
    wb = openpyxl.load_workbook(soubor, read_only=True, data_only=True)
    ws = wb[wb.sheetnames[0]]
    it = ws.iter_rows(values_only=True)
    hlavicky = [str(h) if h else "" for h in next(it)]
    radky = [dict(zip(hlavicky, r)) for r in it if r[0] is not None]
    wb.close()
    return radky


def je_denni(r: dict) -> bool:
    return "den" in str(r["FORMA VZDĚLÁVÁNÍ"] or "").lower()


def je_nezkracene(r: dict) -> bool:
    return str(r["ZKRÁCENÉ STUDIUM"] or "").lower() == "ne"


def vybrat_nabidky(radky: list[dict]) -> tuple[list[dict], list[dict]]:
    """(denní nezkrácené bez JPZ, nedenní nezkrácené nástavby L/5x: 68× L/51 a 4× L/52).

    Nástavby se JPZ konají (POVINNOST JPZ je 1), do rozsahu patří jako „kam dál po výučním listu“.
    """
    denni, nastavby = [], []
    for r in radky:
        if not je_nezkracene(r):
            continue
        if je_denni(r):
            if r["POVINNOST JPZ"] != 1:
                denni.append(r)
        elif NASTAVBA.search(str(r["KKOV"] or "")):
            nastavby.append(r)
    return denni, nastavby


def vybrat_nedenni(radky: list[dict]) -> list[dict]:
    """Nedenní nabídky mimo nástavby z `vybrat_nabidky` (dálková, kombinovaná, distanční, večerní; i zkrácené).

    Nástavby L/5x se ukazují jako „kam dál“ dál samostatně (#425), aby se žádná nabídka nevydala dvakrát."""
    _, nastavby = vybrat_nabidky(radky)
    uz = {r["ID_SOF"] for r in nastavby}
    return [r for r in radky if not je_denni(r) and r["ID_SOF"] not in uz]


def zaznam_nedenni(r: dict) -> dict:
    """Jen údaje, které ukáže oddíl na stránce školy (varianta A návrhu #593): bez bodů, pásem a ukazatelů."""
    return {
        "id_sof": str(r["ID_SOF"]),
        "redizo": str(r["REDIZO"]),
        "kkov": str(r["KKOV"]),
        "kategorie": kategorie(str(r["KKOV"] or "")),
        "obor": str(r["OBOR - NÁZEV"] or ""),
        "zamereni": str(r["ZAMĚŘENÍ OBORU"] or ""),
        "forma": str(r["FORMA VZDĚLÁVÁNÍ"] or ""),
        "delka": cislo(r["DÉLKA STUDIA"]),
        "zkracene": not je_nezkracene(r),
        "jpz": r["POVINNOST JPZ"] == 1,
        "jazyk": str(r["JAZYK STUDIA"] or ""),
        "maturitni_status": str(r["MATURITNÍ STATUS"] or ""),
        "kapacita": cislo(r["KAPACITA"]),
        "prihlasky": cislo(r["PŘIHLÁŠKY CELKEM"]),
        "prijati": cislo(r["PŘIJATÍ"]),
    }


def nedenni_nabidky(kolo1: list[dict], kolo2: list[dict], dk, se_strankou: set[str]) -> tuple[list[dict], dict]:
    """Nedenní nabídky 1. kola s protějškem 2. kola (párování `dk.sparuj`; klíč nese formu i zkrácení).

    Vydá jen nabídky škol, které mají na webu stránku (`se_strankou`); vyřazené jen spočítá."""
    vsechny_nedenni = [r for r in kolo1 if not je_denni(r)]
    m2, _ = dk.sparuj(vsechny_nedenni, kolo2)
    dk.vypis_rozpory_id_so(dk.rozpory_id_so(vsechny_nedenni, m2), "nedenní nabídky 2026")
    vystup, vyrazene = [], []
    for r in vybrat_nedenni(kolo1):
        if str(r["REDIZO"]) not in se_strankou:
            vyrazene.append(r)
            continue
        n = zaznam_nedenni(r)
        d = m2.get(dk.parovaci_klic(r))
        n["kolo_2"] = None if d is None else {
            "id_sof": str(d["ID_SOF"]),
            "kapacita": cislo(d["KAPACITA"]),
            "prihlasky": cislo(d["PŘIHLÁŠKY CELKEM"]),
            "prijati": cislo(d["PŘIJATÍ"]),
        }
        vystup.append(n)
    vystup.sort(key=lambda n: (n["redizo"], n["kkov"], n["zamereni"], n["forma"], n["id_sof"]))
    souhrn = {
        "vydano": len(vystup),
        "podle_formy": dict(sorted(Counter(n["forma"] for n in vystup).items())),
        "s_2_kolem": sum(1 for n in vystup if n["kolo_2"]),
        "vyrazeno_bez_stranky": {"nabidek": len(vyrazene), "skol": len({str(r["REDIZO"]) for r in vyrazene})},
    }
    return vystup, souhrn


def skoly_se_strankou(nabidky: list[dict], skoly: dict[str, dict]) -> set[str]:
    """RED IZO škol se stránkou na webu: katalog, nebo škola mimo katalog s denní nabídkou bez JPZ (etapa 3b)."""
    katalog = {str(r.get("redizo")) for r in json.loads(KATALOG.read_text(encoding="utf-8")).get("2026", [])}
    return katalog | {n["redizo"] for n in nabidky if n["redizo"] in skoly}


def priority(r: dict, predpona: str) -> list[int | None]:
    return [cislo(r[f"{predpona} - PRIORITA {n}"]) for n in range(1, 6)]


def zaznam(r: dict, imp, pokracovani: bool) -> dict:
    kapacita, prijati = cislo(r["KAPACITA"]), cislo(r["PŘIJATÍ"])
    zbyla = kapacita - prijati if kapacita is not None and prijati is not None else None
    id_nabidky = imp.make_full_id(str(r["REDIZO"]), str(r["KKOV"]), str(r["ZAMĚŘENÍ OBORU"] or ""))
    if pokracovani:
        # nástavby se stejnou školou a KKOV se liší jen formou (dálková, kombinovaná, distanční)
        id_nabidky += "_" + str(r["FORMA VZDĚLÁVÁNÍ"] or "")
    return {
        "id": id_nabidky,
        "id_sof": str(r["ID_SOF"]),
        "redizo": str(r["REDIZO"]),
        "kkov": str(r["KKOV"]),
        "kategorie": kategorie(str(r["KKOV"] or "")),
        "obor": str(r["OBOR - NÁZEV"] or ""),
        "zamereni": str(r["ZAMĚŘENÍ OBORU"] or ""),
        "forma": str(r["FORMA VZDĚLÁVÁNÍ"] or ""),
        "delka": cislo(r["DÉLKA STUDIA"]),
        "jazyk": str(r["JAZYK STUDIA"] or ""),
        "maturitni_status": str(r["MATURITNÍ STATUS"] or ""),
        "typ_skoly": str(r["TYP ŠKOLY"] or ""),
        "kraj": str(r["KRAJ - NÁZEV"] or ""),
        "obec": str(r["OBEC"] or ""),
        "pokracovani": pokracovani,
        "kapacita": kapacita,
        "prihlasky": cislo(r["PŘIHLÁŠKY CELKEM"]),
        "prijati": prijati,
        "zbyla_mista": zbyla,
        "prihlasky_priorita": priority(r, "PŘIHLÁŠKY"),
        "prijati_priorita": priority(r, "PŘIJATÍ"),
        "nepr_vyssi_priorita": cislo(r["NEPŘIJATI - PŘIJAT NA VYŠŠÍ PRIORITU"]),
        "nepr_kapacita": cislo(r["NEPŘIJATI - NEDOSTATEČNÁ KAPACITA"]),
        "nepr_podminky": cislo(r["NEPŘIJATI - NESPLNĚNÍ PODMÍNEK"]),
        "nepr_vzdal_se": cislo(r["NEPŘIJATI - VZDAL SE PŘIJETÍ"]),
    }


def minule_cisla(r: dict) -> dict:
    z = {
        "kapacita": cislo(r["KAPACITA"]),
        "prihlasky": cislo(r["PŘIHLÁŠKY CELKEM"]),
        "prijati": cislo(r["PŘIJATÍ"]),
        "prihlasky_priorita": priority(r, "PŘIHLÁŠKY"),
    }
    z["podil_prvnich_voleb"] = podil(z["prihlasky_priorita"][0], z["prihlasky"])
    return z


def podil(citatel: int | None, jmenovatel: int | None) -> float | None:
    """Podíl na tři desetinná místa jako v souhrnech 1. kola; bez jmenovatele nic."""
    return round(citatel / jmenovatel, 3) if jmenovatel and citatel is not None else None


def ukazatele(n: dict, souhrny) -> dict:
    """Ukazatele 1. kola stejným výpočtem jako `scripts/build-souhrny-kolo1.py` (slovník ukazatelů, 10.1
    návrhu oborů bez JPZ): tlak a podíl prvních voleb, přihlášky na místo, podíl přijatých ze soutěžících
    a obtížnost přijetí slovy. Web je jen zobrazuje (práh 10 soutěžících a výjimky C, E, J, P)."""
    prijati, nevesli = n["prijati"], n["nepr_kapacita"]
    prvni = n["prihlasky_priorita"][0]
    return {
        "tlak_prvnich_voleb": podil(prvni, n["kapacita"]),
        "podil_prvnich_voleb": podil(prvni, n["prihlasky"]),
        "index_poptavky": podil(n["prihlasky"], n["kapacita"]),
        "podil_prijatych_ze_soutezicich": podil(prijati, prijati + nevesli)
        if prijati is not None and nevesli is not None else None,
        "zarazeni_obtiznosti": souhrny.zarazeni_obtiznosti({"prijati": prijati, "capacity_rejected": nevesli}),
    }


def spojit_s_rokem_2025(nabidky: list[dict], r25: list[dict], imp, par) -> Counter:
    """Doplní `rok_2025` stejným párováním jako u oborů se zkouškou. Vrací počty podle jistoty."""
    def pro_parovani(zaz: dict, prihlasky) -> dict:
        return {"id": zaz["id"], "prihlasky": prihlasky if prihlasky is not None else 0}

    z25 = {}
    zaznamy25 = []
    for r in r25:
        i = imp.make_full_id(str(r["REDIZO"]), str(r["KKOV"]), str(r["ZAMĚŘENÍ OBORU"] or ""))
        z25.setdefault(i, r)
        zaznamy25.append({"id": i, "prihlasky": cislo(r["PŘIHLÁŠKY CELKEM"]) or 0})
    z26 = [pro_parovani(n, n["prihlasky"]) for n in nabidky]
    with contextlib.redirect_stdout(io.StringIO()):
        shody, _revize = par.match_obory(par.build_index(zaznamy25), par.build_index(z26))
    pocty: Counter = Counter()
    for n in nabidky:
        s = shody.get(n["id"])
        n["rok_2025"] = None
        if not s or s.get("match_type") == "new" or not s.get("matched_2025_id"):
            pocty["nove"] += 1
            continue
        r = z25.get(s["matched_2025_id"])
        if r is None:
            pocty["nove"] += 1
            continue
        n["rok_2025"] = {**minule_cisla(r), "shoda": s["match_type"], "jistota": s["confidence"]}
        pocty[s["confidence"]] += 1
    return pocty


def spojit_s_druhym_kolem(nabidky: list[dict], r1: list[dict], r2: list[dict], dk) -> Counter:
    """Doplní `kolo_2` stejným párováním jako `build-druhe-kolo.py` (`dk.sparuj`, včetně druhého
    průchodu bez zaměření, #282); kolize klíče webu se nehádají (kolo_2 zůstane None).
    Páry se ověří shodou ID_SO (`dk.rozpory_id_so`, #516); rozpor se jen vypíše."""
    m2, _ = dk.sparuj(r1, r2)
    dk.vypis_rozpory_id_so(dk.rozpory_id_so(r1, m2), "obory bez JPZ 2026")
    m2_presne = {dk.parovaci_klic(r) for r in r2}
    podle_webu: Counter = Counter()
    klice = {}
    for r in r1:
        k = dk.klic_webu(str(r["REDIZO"]), str(r["KKOV"]), r["ZAMĚŘENÍ OBORU"])
        podle_webu[k] += 1
        klice[r["ID_SOF"]] = (k, dk.parovaci_klic(r))
    pocty: Counter = Counter()
    for n in nabidky:
        n["kolo_2"] = None
        k, pk = klice[n["id_sof"]]
        if podle_webu[k] > 1:
            pocty["kolize_klice"] += 1
            continue
        d = m2.get(pk)
        if not d:
            pocty["bez_2_kola"] += 1
            continue
        pocty["vypsano"] += 1
        if pk not in m2_presne:
            pocty["vypsano_bez_zamereni"] += 1
        n["kolo_2"] = {
            "id_sof": str(d["ID_SOF"]),
            "kapacita": cislo(d["KAPACITA"]),
            "prihlasky": cislo(d["PŘIHLÁŠKY CELKEM"]),
            "prijati": cislo(d["PŘIJATÍ"]),
            "zbyla_mista": (cislo(d["KAPACITA"]) - cislo(d["PŘIJATÍ"]))
            if cislo(d["KAPACITA"]) is not None and cislo(d["PŘIJATÍ"]) is not None else None,
        }
    return pocty


def skupina_kohorty(n: dict) -> str | None:
    """Srovnatelná skupina pro kohortu podle pozice na přihlášce (návrh, oddíl 13; etapa 6).

    Učební obory H: kategorie × první dvojčíslí KKOV (`H_23` strojírenství, `H_65` gastronomie…).
    Umělecké M a L: skupina oborů se zkouškou podle typu školy a délky (`SOS_4`, `SOU_4`).
    C, E, J a P kohortu nemají (oddíl 17, O9; rozhodnutí z etapy 0)."""
    if n["kategorie"] == "H":
        return f"H_{n['kkov'][:2]}"
    if n["kategorie"] in ("M", "L") and n.get("typ_skoly") and n.get("delka"):
        return f"{n['typ_skoly']}_{n['delka']}"
    return None


def rozdeleni_podilu(hodnoty: list[tuple[str | None, float | None]]) -> dict[str, list[float]]:
    """Seřazené podíly prvních voleb podle skupiny; nabídky bez skupiny nebo bez podílu se vynechají."""
    podle: dict[str, list[float]] = defaultdict(list)
    for skupina, podil_ in hodnoty:
        if skupina is not None and podil_ is not None:
            podle[skupina].append(podil_)
    return {k: sorted(v) for k, v in sorted(podle.items())}


def doplnit_kohorty(nabidky: list[dict], r25: list[dict], souhrny) -> dict[str, dict[str, int]]:
    """Doplní kohortu podle pozice na přihlášce za 2026 a 2025 (etapa 6, slovník ukazatelů).

    Skupiny H se počítají z celého ročníku nabídek bez JPZ (2025 z celého ročníku 2025, ne jen
    ze spárovaných nabídek), skupiny M a L z rozdělení oborů se zkouškou ze souhrnů 1. kola.
    Percentil a kohorta stejným výpočtem jako `scripts/build-souhrny-kolo1.py`; práh 30 nabídek
    ve skupině uplatňuje web. Vrací velikosti skupin podle ročníku (podklad prahu)."""
    roz = {
        "2026": rozdeleni_podilu([(skupina_kohorty(n), n["podil_prvnich_voleb"]) for n in nabidky
                                  if n["kategorie"] == "H"]),
        "2025": rozdeleni_podilu([(f"H_{str(r['KKOV'])[:2]}", minule_cisla(r)["podil_prvnich_voleb"]) for r in r25
                                  if kategorie(str(r["KKOV"] or "")) == "H"]),
    }
    for rok, soubor in (("2026", KOLO1_2026), ("2025", KOLO1_2025)):
        rocnik = souhrny.nacti_rocnik(soubor, int(rok))
        for skupina, hodnoty in souhrny.doplnit_kohorty(rocnik).items():
            roz[rok].setdefault(skupina, hodnoty)

    def zarad(rok: str, skupina: str | None, x: float | None) -> dict:
        # Ukládá se jen kohorta; percentil je mezivýpočet (výstup nenese percentily, viz test).
        if skupina is None or x is None or not roz[rok].get(skupina):
            return {"kohorta_pozice": None}
        pct = round(souhrny.percentil_ve_skupine(x, roz[rok][skupina]), 1)
        return {"kohorta_pozice": souhrny.kohorta_pozice(pct)}

    pouzite: dict[str, set[str]] = {"2026": set(), "2025": set()}
    for n in nabidky:
        skupina = skupina_kohorty(n)
        n["skupina_kohorty"] = skupina
        n.update(zarad("2026", skupina, n["podil_prvnich_voleb"]))
        if skupina:
            pouzite["2026"].add(skupina)
        if n.get("rok_2025"):
            n["rok_2025"].update(zarad("2025", skupina, n["rok_2025"]["podil_prvnich_voleb"]))
            if skupina:
                pouzite["2025"].add(skupina)
    return {rok: {k: len(roz[rok][k]) for k in sorted(pouzite[rok]) if k in roz[rok]} for rok in ("2026", "2025")}


def domovy_mladeze(cesta: Path) -> dict[str, list[dict]]:
    """Domovy mládeže (H22) a internáty (H21) podle REDIZO. Jen název, druh, kapacita a obec."""
    data = json.loads(cesta.read_text(encoding="utf-8"))
    vystup: dict[str, list[dict]] = {}
    for z in data["list"]:
        redizo = z.get("redIzo")
        for s in z.get("skolyAZarizeni") or []:
            druh = s.get("druh")
            if druh not in DOMOVY or not redizo:
                continue
            lozka = sum(cislo(k.get("nejvyssiPovolenyPocet")) or 0 for k in s.get("kapacity") or [])
            mista = s.get("mistaVyuky") or []
            adresa = (mista[0].get("adresa") or {}) if mista else {}
            vystup.setdefault(str(redizo), []).append({
                "izo": str(s.get("izo") or ""),
                "druh": druh,
                "nazev": str(s.get("uplnyNazev") or DOMOVY[druh]),
                "kapacita": lozka or None,
                "obec": adresa.get("obec"),
            })
    for seznam in vystup.values():
        seznam.sort(key=lambda d: (d["druh"], d["izo"]))
    return dict(sorted(vystup.items()))


ZRIZOVATEL = {"5": "soukromé", "6": "církevní"}   # ostatní typy (1, 2, 3, 7) katalog vede jako veřejné / státní
KATALOG = ROOT / "public/schools_data.json"


def ulice_s_cislem(a: dict) -> str:
    """„Koněvova 100“, „Na rejdišti 77/1“, bez ulice „č.p. 12“; stejný tvar, jaký nese katalog."""
    cislo_d, cislo_o = a.get("cisloDomovni"), a.get("cisloOrientacni")
    cisla = f"{cislo_d}/{cislo_o}{a.get('dodatekOrientacnihoCisla') or ''}" if cislo_d and cislo_o else str(cislo_d or "")
    if a.get("ulice"):
        return f"{a['ulice']} {cisla}".strip()
    return f"č.p. {cisla}" if cisla else ""


def okresy_z_katalogu(rejstrik: dict) -> dict[str, str]:
    """Název okresu podle kódu z rejstříku, odvozený ze škol, které vede katalog (většina, bez prázdných)."""
    pocty: dict[str, Counter] = {}
    for r in json.loads(KATALOG.read_text(encoding="utf-8")).get("2026", []):
        z = rejstrik.get(str(r.get("redizo")))
        if z and r.get("okres"):
            pocty.setdefault((z.get("adresa") or {}).get("okres"), Counter())[r["okres"]] += 1
    return {k: c.most_common(1)[0][0] for k, c in pocty.items() if k}


def skoly_nabidek(cesta: Path, redizo: set[str]) -> dict[str, dict]:
    """Identita škol s nabídkami bez JPZ z rejstříku (etapa 3b): název, adresa, okres, kraj, druh zřizovatele.

    Jméno ředitele, e-maily ani zřizovatele jako osobu nečte (oddíl 12 návrhu, pravidlo 4)."""
    rejstrik = {str(z.get("redIzo")): z for z in json.loads(cesta.read_text(encoding="utf-8"))["list"]}
    okresy = okresy_z_katalogu(rejstrik)
    vystup: dict[str, dict] = {}
    for r in sorted(redizo):
        z = rejstrik.get(r)
        if not z:
            continue
        a = z.get("adresa") or {}
        ulice = ulice_s_cislem(a)
        psc = str(a.get("psc") or "").replace(" ", "")
        okres_kod = a.get("okres") or ""
        vystup[r] = {
            "nazev": f"{z.get('zkracenyNazev')}, {a.get('ulice') or a.get('obec')}",
            "zkraceny_nazev": z.get("zkracenyNazev"),
            "uplny_nazev": z.get("uplnyNazev"),
            "adresa": ", ".join(x for x in (ulice, a.get("obec"), psc) if x),
            "ulice": a.get("ulice"),
            "obec": a.get("obec"),
            "mestska_cast": a.get("cisloObvoduPrahy"),
            "okres": okresy.get(okres_kod),
            "kraj_kod": okres_kod[:5] or None,
            "kraj": z.get("kraj"),
            "zrizovatel": ZRIZOVATEL.get(str(z.get("typZrizovatele")), "veřejné / státní"),
        }
    return vystup


def otisk(soubor: Path) -> str:
    return hashlib.sha256(soubor.read_bytes()).hexdigest()


def sestavit() -> dict:
    imp = _modul("import_cermat_2026_real.py", "import_cermat_2026_real")
    par = _modul("match_obory_2025_2026.py", "match_obory_2025_2026")
    dk = _modul("build-druhe-kolo.py", "build_druhe_kolo")
    souhrny = _modul("build-souhrny-kolo1.py", "build_souhrny_kolo1")

    kolo1 = nacti(KOLO1_2026)
    denni, nastavby = vybrat_nabidky(kolo1)
    nabidky = [zaznam(r, imp, False) for r in denni]
    nabidky_nastavby = [zaznam(r, imp, True) for r in nastavby]
    for n in nabidky + nabidky_nastavby:
        n.update(ukazatele(n, souhrny))

    r25_denni, _ = vybrat_nabidky(nacti(KOLO1_2025))
    parovani = spojit_s_rokem_2025(nabidky, r25_denni, imp, par)
    for n in nabidky_nastavby:
        n["rok_2025"] = None
    radky_kolo2 = nacti(KOLO2_2026)
    kolo2 = spojit_s_druhym_kolem(nabidky, denni, radky_kolo2, dk)
    for n in nabidky_nastavby:
        n["kolo_2"] = None
    skupiny_kohorty = doplnit_kohorty(nabidky, r25_denni, souhrny)

    domovy = domovy_mladeze(REJSTRIK)
    skoly = skoly_nabidek(REJSTRIK, {n["redizo"] for n in nabidky + nabidky_nastavby})
    nedenni, souhrn_nedenni = nedenni_nabidky(kolo1, radky_kolo2, dk, skoly_se_strankou(nabidky, skoly))
    return {
        "popis": "Nabídky bez jednotné přijímací zkoušky (issue #244). Web je čte od etapy 3a (stránka učebního oboru, obory školy), od 3b i školy, které katalog nevede (pole skoly).",
        "rok": 2026,
        "zdroje": {p.name: otisk(p) for p in (KOLO1_2026, KOLO1_2025, KOLO2_2026, REJSTRIK)},
        "souhrn": {
            "denni_nezkracene": len(nabidky),
            "nastavby_nedenni": len(nabidky_nastavby),
            "denni_podle_kategorie": dict(sorted(Counter(n["kategorie"] for n in nabidky).items())),
            "parovani_2025": dict(sorted(parovani.items())),
            "druhe_kolo": dict(sorted(kolo2.items())),
            "skol_s_domovem_nebo_internatem": len(domovy),
            "nedenni": souhrn_nedenni,
        },
        "skupiny_kohorty": skupiny_kohorty,
        "nabidky": nabidky,
        "nastavby": nabidky_nastavby,
        "nedenni": nedenni,
        "domovy": domovy,
        "skoly": skoly,
    }


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--vystup", type=Path, default=VYSTUP)
    args = ap.parse_args()
    data = sestavit()
    args.vystup.parent.mkdir(parents=True, exist_ok=True)
    args.vystup.write_text(json.dumps(data, ensure_ascii=False, indent=1, sort_keys=True) + "\n", encoding="utf-8")
    print(json.dumps(data["souhrn"], ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
