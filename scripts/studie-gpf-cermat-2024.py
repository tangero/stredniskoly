"""Ověřovací studie: kde uchazeči ztrácejí body v testu z matematiky podle dovedností GPF.

Vstupy:
  - data/JPZ2024_MA4_polozkova_data.xlsx (položková data CERMAT, listy M4A a M4B = řádné termíny),
  - docs/podklady/gpf-cermat-2024/mapovani.json (ruční přiřazení bodovaných pozic k dovednostem GPF).

Výstup: docs/podklady/gpf-cermat-2024/vysledky.json, jen souhrny (žádné řádky uchazečů).

Ukazatel: podíl získaných bodů = součet získaných bodů / součet maximálních bodů (váženo body),
nikoli „podíl uchazečů, kteří úlohu vyřešili“. Vedle něj podíl vynechání (kód 9 v odpovědi).

Spuštění: python3 scripts/studie-gpf-cermat-2024.py [--cache cesta.pkl]
"""

from __future__ import annotations

import argparse
import json
import random
import sys
from pathlib import Path

import openpyxl
import pandas as pd

KOREN = Path(__file__).resolve().parent.parent
DATA = KOREN / "data" / "JPZ2024_MA4_polozkova_data.xlsx"
MAPA = KOREN / "docs" / "podklady" / "gpf-cermat-2024" / "mapovani.json"
VYSTUP = KOREN / "docs" / "podklady" / "gpf-cermat-2024" / "vysledky.json"
LISTY = {"M4-A": "M4A", "M4-B": "M4B"}  # jen řádné termíny; náhradní mají stovky řešitelů


def nacti(cache: Path | None) -> dict[str, pd.DataFrame]:
    if cache and cache.exists():
        return pd.read_pickle(cache)
    wb = openpyxl.load_workbook(DATA, read_only=True)
    vysledek = {}
    for termin, prefix in LISTY.items():
        shoda = [w for w in wb.worksheets if w.title.startswith(prefix)]
        if len(shoda) != 1:
            raise SystemExit(f"{termin}: prefixu {prefix!r} odpovídá {len(shoda)} listů, čekám právě jeden: "
                             f"{[w.title for w in shoda]}")
        ws = shoda[0]
        it = ws.iter_rows(values_only=True)
        hlavicka = next(it)
        chci = [i for i, n in enumerate(hlavicka)
                if n and (str(n).startswith(("k", "b")) or n in ("dt_body", "ss1_smo16", "zkouska"))]
        jmena = [hlavicka[i] for i in chci]
        radky = [[r[i] for i in chci] for r in it if r[hlavicka.index("dt_body")] is not None]
        df = pd.DataFrame(radky, columns=jmena)
        for c in jmena:
            if c.startswith(("k", "b")) or c == "dt_body":
                df[c] = pd.to_numeric(df[c], errors="coerce")
        vysledek[termin] = df
    if cache:
        pd.to_pickle(vysledek, cache)
    return vysledek


def kontroly(termin: str, df: pd.DataFrame, mapa: dict) -> dict:
    b = list(mapa)
    vysl = {"uchazecu": int(len(df))}
    if sum(v["max"] for v in mapa.values()) != 50:
        raise SystemExit(f"{termin}: maxima v mapování nedávají 50 bodů")
    soucet = df[b].sum(axis=1)
    vysl["neshoda_souctu_b_a_dt_body"] = int((soucet != df["dt_body"]).sum())
    prekroceni = {c: int(df[c].max()) for c in b if df[c].max() > mapa[c]["max"]}
    vysl["pozice_nad_maximem"] = prekroceni
    # U otevřených úloh nese k body nebo 9; 9 musí dávat 0 bodů.
    rozpor = {}
    for c in b:
        k = "k" + c[1:]
        casti = [k] if k in df.columns else [x for x in df.columns if x.startswith(k + ".")]
        if not casti:
            continue
        # Body jsou jen za celou úlohu, proto je rozpor jen tehdy, když jsou 9 všechny podúlohy.
        n = int(((df[casti] == 9).all(axis=1) & (df[c] > 0)).sum())
        if n:
            rozpor[k] = n
    vysl["k9_s_nenulovymi_body"] = rozpor
    return vysl


def vynechani(df: pd.DataFrame, pozice: str) -> float:
    """Podíl uchazečů s kódem 9. CERMAT ho dává za celou úlohu (6.1 a 6.2 mají 9 vždy spolu),
    takže jde o úplně prázdnou úlohu; nevyplněná jedna podúloha je 0 bodů, ne 9."""
    k = "k" + pozice[1:]
    if k in df.columns:
        return float((df[k] == 9).mean())
    casti = [c for c in df.columns if c.startswith(k + ".")]  # b15, b16: celá úloha vynechaná
    if not casti:
        raise SystemExit(f"k pozici {pozice} chybí sloupec {k} i podúlohy {k}.*; změnila se struktura dat?")
    return float((df[casti] == 9).all(axis=1).mean())


def dovednost(m: dict, varianta: str) -> str:
    """Hlavní dovednost, nebo ve variantě „vedlejsi“ vedlejší u přiřazení se střední jistotou."""
    if varianta == "vedlejsi" and m["jistota"] == "stredni" and m.get("gpf2"):
        return m["gpf2"]
    return m["gpf"]


def souhrn(df: pd.DataFrame, mapa: dict, varianta: str = "hlavni") -> dict:
    polozky = {}
    for c, m in mapa.items():
        polozky[c] = {
            "podil_bodu": round(float(df[c].mean() / m["max"]), 4),
            "vynechani": round(vynechani(df, c), 4),
        }
    dovednosti: dict[str, dict] = {}
    celkem_ztraceno = sum((m["max"] - df[c].mean()) for c, m in mapa.items())
    for c, m in mapa.items():
        d = dovednosti.setdefault(dovednost(m, varianta), {"pozice": [], "max": 0, "ziskano": 0.0})
        d["pozice"].append(c)
        d["max"] += m["max"]
        d["ziskano"] += float(df[c].mean())
    for g, d in dovednosti.items():
        d["podil_bodu"] = round(d["ziskano"] / d["max"], 4)
        d["podil_ztracenych_bodu"] = round((d["max"] - d["ziskano"]) / celkem_ztraceno, 4)
        d["ziskano"] = round(d["ziskano"], 3)
    prumer = float(df["dt_body"].mean())
    ztraceno = 50 - prumer
    # Kód 9 dává 0 bodů, takže kdo úlohu vynechal, ztratil celé její maximum.
    ve_vynechanych = sum(polozky[c]["vynechani"] * m["max"] for c, m in mapa.items())
    geom = [c for c, m in mapa.items() if m["gpf"][0] in "GM"]
    ztraty = {
        "ztraceno_bodu": round(ztraceno, 2),
        "ztraceno_ve_vynechanych_ulohach": round(ve_vynechanych, 2),
        "podil_ztrat_ve_vynechanych_ulohach": round(ve_vynechanych / ztraceno, 4),
        "geometrie_a_mereni_podil_ztracenych_bodu": round(
            sum(mapa[c]["max"] - df[c].mean() for c in geom) / ztraceno, 4),
        "geometrie_a_mereni_vaha_v_testu": round(sum(mapa[c]["max"] for c in geom) / 50, 4),
    }
    return {"polozky": polozky, "dovednosti": dovednosti, "prumer_bodu": round(prumer, 2), "ztraty": ztraty}


def _eta2(hodnoty: list[tuple[float, int]], skupiny: list[str]) -> float:
    """Podíl váženého rozptylu podílů bodů, který připadá na rozdíly mezi dovednostmi (eta²).
    Váhy jsou maximální body pozic, stejně jako u `podil_bodu` dovednosti ve `souhrn`."""
    W = sum(w for _, w in hodnoty)
    prumer = sum(p * w for p, w in hodnoty) / W
    celkem = sum(w * (p - prumer) ** 2 for p, w in hodnoty)
    soucty: dict[str, list[float]] = {}
    for (p, w), g in zip(hodnoty, skupiny):
        x = soucty.setdefault(g, [0.0, 0.0])
        x[0] += p * w
        x[1] += w
    mezi = sum(sw * (spw / sw - prumer) ** 2 for spw, sw in soucty.values())
    return mezi / celkem


def rozptyl(mapa: dict, polozky: dict, varianta: str = "hlavni", permutaci: int = 20000) -> dict:
    """Kolik rozdílů v obtížnosti položek vysvětluje příslušnost k dovednosti?

    Rozklad váženého rozptylu na část mezi dovednostmi a uvnitř nich (eta²), přes všechny pozice
    a všechny dovednosti včetně těch s jedinou pozicí. Eta² roste už jen s počtem skupin, proto se
    srovnává s náhodným přiřazením: pozice se náhodně přeházejí mezi dovednosti při zachování
    jejich velikostí. Hodnota p je podíl permutací s eta² aspoň takovým jako skutečné."""
    hodnoty = [(polozky[c]["podil_bodu"], m["max"]) for c, m in mapa.items()]
    skupiny = [dovednost(m, varianta) for m in mapa.values()]
    eta2 = _eta2(hodnoty, skupiny)
    rng = random.Random(2024)
    nahodne = []
    for _ in range(permutaci):
        h = hodnoty[:]
        rng.shuffle(h)
        nahodne.append(_eta2(h, skupiny))
    return {
        "eta2_mezi_dovednostmi": round(eta2, 4),
        "eta2_nahodne_prirazeni_prumer": round(sum(nahodne) / permutaci, 4),
        "p_permutacni": round(sum(x >= eta2 for x in nahodne) / permutaci, 4),
        "permutaci": permutaci,
        "pozic": len(hodnoty),
        "dovednosti": len(set(skupiny)),
    }


def _poradi(x: list[float]) -> list[float]:
    """Pořadí s průměrem pro shody (1 = nejmenší)."""
    serazeno = sorted(range(len(x)), key=lambda i: x[i])
    r = [0.0] * len(x)
    i = 0
    while i < len(x):
        j = i
        while j + 1 < len(x) and x[serazeno[j + 1]] == x[serazeno[i]]:
            j += 1
        for k in range(i, j + 1):
            r[serazeno[k]] = (i + j) / 2 + 1
        i = j + 1
    return r


def spearman(a: dict, b: dict) -> float:
    """Spearmanova pořadová korelace podílu bodů dovedností ve dvou skupinách uchazečů."""
    klice = sorted(set(a) & set(b))
    ra = _poradi([a[k]["podil_bodu"] for k in klice])
    rb = _poradi([b[k]["podil_bodu"] for k in klice])
    ma, mb = sum(ra) / len(ra), sum(rb) / len(rb)
    cit = sum((x - ma) * (y - mb) for x, y in zip(ra, rb))
    jm = (sum((x - ma) ** 2 for x in ra) * sum((y - mb) ** 2 for y in rb)) ** 0.5
    return round(cit / jm, 4)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", type=Path)
    a = ap.parse_args()
    mapa = json.loads(MAPA.read_text())["terminy"]
    data = nacti(a.cache)
    vystup: dict = {"zdroj": DATA.name, "mapovani": str(MAPA.relative_to(KOREN)),
                    "ukazatel": "podíl získaných bodů (váženo body) a podíl vynechání", "terminy": {}}
    for termin, df in data.items():
        m = mapa[termin]
        k = kontroly(termin, df, m)
        if k["neshoda_souctu_b_a_dt_body"] or k["pozice_nad_maximem"] or k["k9_s_nenulovymi_body"]:
            print(f"{termin}: kontrola dat neprošla, nic nezapisuji: {k}", file=sys.stderr)
            sys.exit(1)
        t = {"kontroly": k, "vsichni": souhrn(df, m)}
        t["rozptyl"] = {v: rozptyl(m, t["vsichni"]["polozky"], v) for v in ("hlavni", "vedlejsi")}
        t["varianta_vedlejsi"] = souhrn(df, m, "vedlejsi")["dovednosti"]
        # Pásma podle celkového výsledku v daném termínu: třetiny podle prahů skóre (tercilů).
        # Uchazeči se stejným skóre jsou vždy v témže pásmu, proto pásma nejsou přesně stejně velká.
        pasmo = pd.qcut(df["dt_body"], 3, labels=["dolni", "stredni", "horni"])
        t["pasma"] = {}
        for p in ("dolni", "stredni", "horni"):
            sub = df[pasmo == p]
            t["pasma"][p] = {"uchazecu": int(len(sub)),
                             "body_od_do": [int(sub["dt_body"].min()), int(sub["dt_body"].max())],
                             **souhrn(sub, m)}
        gy = df["ss1_smo16"] == "GY4"
        t["skupiny"] = {
            "gy4_na_1_miste": {"uchazecu": int(gy.sum()), **souhrn(df[gy], m)},
            "ostatni": {"uchazecu": int((~gy).sum()), **souhrn(df[~gy], m)},
        }
        p = t["pasma"]
        sk = t["skupiny"]
        t["poradova_korelace_dovednosti"] = {
            "dolni_horni": spearman(p["dolni"]["dovednosti"], p["horni"]["dovednosti"]),
            "dolni_stredni": spearman(p["dolni"]["dovednosti"], p["stredni"]["dovednosti"]),
            "stredni_horni": spearman(p["stredni"]["dovednosti"], p["horni"]["dovednosti"]),
            "gy4_ostatni": spearman(sk["gy4_na_1_miste"]["dovednosti"], sk["ostatni"]["dovednosti"]),
            "metoda": "Spearman, podíl bodů dovedností (hlavní přiřazení)",
        }
        vystup["terminy"][termin] = t
    # Srovnání termínů očištěné o celkovou obtížnost: podíl bodů dovednosti minus podíl bodů celého testu.
    srovnani = {}
    for varianta in ("hlavni", "vedlejsi"):
        radky = {}
        for termin, t in vystup["terminy"].items():
            celek = t["vsichni"]["prumer_bodu"] / 50
            dov = t["vsichni"]["dovednosti"] if varianta == "hlavni" else t["varianta_vedlejsi"]
            for g, x in dov.items():
                radky.setdefault(g, {})[termin] = round(x["podil_bodu"] - celek, 4)
        srovnani[varianta] = {
            g: {**v, "rozdil_B_minus_A": round(v["M4-B"] - v["M4-A"], 4) if len(v) == 2 else None}
            for g, v in sorted(radky.items())
        }
    vystup["srovnani_terminu_ocistene"] = srovnani
    vystup["prah_stability"] = 0.07
    VYSTUP.write_text(json.dumps(vystup, ensure_ascii=False, indent=1) + "\n")
    print(f"Zapsáno {VYSTUP.relative_to(KOREN)}")


if __name__ == "__main__":
    main()
