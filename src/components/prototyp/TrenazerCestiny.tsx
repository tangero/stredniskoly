'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  OKRUHY_CESTINY,
  dalsiPodobnaUlohaCestina,
  sestavDiagnostikuCestina,
  sestavPetiminutovkuCestina,
  sestavSlabaMistaCestina,
  vyhodnotDiagnostikuCestina,
  type VysledekDiagnostikyCestina,
} from '@/lib/trenazer-cestina/sady';
import { ulohyProOkruhCestina } from '@/lib/trenazer-cestina/banka';
import {
  prazdnaOdpovedCestina,
  type OdpovedCestina,
  type OkruhCestinaId,
  type UlohaCestina,
  type VysledekVyhodnoceniCestina,
} from '@/lib/trenazer-cestina/typy';
import { jePrazdnaOdpovedCestina, vyhodnotOdpovedCestina } from '@/lib/trenazer-cestina/vyhodnoceni';
import {
  zapisPokusyARelaciDoUloziste,
  type VstupPokusu,
} from '@/lib/trenazer-historie';
import { KartaUlohyCestina } from './KartaUlohyCestina';
import { PanelHistorieTrenazeru } from './PanelHistorieTrenazeru';
import './trenazer.css';

type Rezim = 'petiminutovka' | 'diagnostika' | 'trenink';

function dnesIso(): string {
  const d = new Date();
  const r = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const den = String(d.getDate()).padStart(2, '0');
  return `${r}-${m}-${den}`;
}

function formatCas(sekundy: number): string {
  const s = Math.max(0, Math.floor(sekundy));
  const min = Math.floor(s / 60);
  const zb = s % 60;
  return `${min}:${String(zb).padStart(2, '0')}`;
}

function nazevStavu(stav: 'zvladnuto' | 'pomale' | 'k-procviceni' | 'vynechano'): string {
  if (stav === 'zvladnuto') return 'Zvládnuto';
  if (stav === 'pomale') return 'Pomalejší';
  if (stav === 'vynechano') return 'Vynecháno';
  return 'K procvičení';
}

export function TrenazerCestiny({
  cestaUcebnice = '/pasti-a-tahaky',
}: {
  cestaUcebnice?: string;
}) {
  const [datumDnes] = useState<string>(() => dnesIso());
  const [rezim, setRezim] = useState<Rezim>('petiminutovka');
  const [zobrazitStopky, setZobrazitStopky] = useState(true);

  // --- Dnešní pětiminutovka ---
  const [petiUlohy, setPetiUlohy] = useState<UlohaCestina[]>(() =>
    sestavPetiminutovkuCestina(datumDnes),
  );
  const [petiIndex, setPetiIndex] = useState(0);
  const [petiOdpovedi, setPetiOdpovedi] = useState<OdpovedCestina[]>(() =>
    Array.from({ length: 5 }, () => prazdnaOdpovedCestina()),
  );
  const [petiVysledekKroku, setPetiVysledekKroku] = useState<VysledekVyhodnoceniCestina | null>(
    null,
  );
  const [petiNapovedy, setPetiNapovedy] = useState(0);
  const [petiZobrazPostup, setPetiZobrazPostup] = useState(false);
  const [petiDokonceno, setPetiDokonceno] = useState<VysledekDiagnostikyCestina | null>(null);
  const [petiSpusteno, setPetiSpusteno] = useState(false);
  const [petiCasSek, setPetiCasSek] = useState(0);
  const [petiSlabaMistaAktivni, setPetiSlabaMistaAktivni] = useState(false);
  const [petiVidenoIds, setPetiVidenoIds] = useState<string[]>([]);

  // --- Diagnostika ---
  const [diagSeed, setDiagSeed] = useState(17);
  const [diagUlohy, setDiagUlohy] = useState<UlohaCestina[]>(() => sestavDiagnostikuCestina(17));
  const [diagIndex, setDiagIndex] = useState(0);
  const [diagOdpovedi, setDiagOdpovedi] = useState<OdpovedCestina[]>(() =>
    Array.from({ length: OKRUHY_CESTINY.length }, () => prazdnaOdpovedCestina()),
  );
  const [diagVysledek, setDiagVysledek] = useState<VysledekDiagnostikyCestina | null>(null);
  const [diagSpusteno, setDiagSpusteno] = useState(false);
  const [diagCasSek, setDiagCasSek] = useState(0);

  // --- Volný trénink ---
  const [treninkOkruh, setTreninkOkruh] = useState<OkruhCestinaId>(OKRUHY_CESTINY[0].id);
  const [treninkIndexVOkruhu, setTreninkIndexVOkruhu] = useState(0);
  const [treninkOdpoved, setTreninkOdpoved] = useState<OdpovedCestina>(() =>
    prazdnaOdpovedCestina(),
  );
  const [treninkVysledek, setTreninkVysledek] = useState<VysledekVyhodnoceniCestina | null>(null);
  const [treninkNapovedy, setTreninkNapovedy] = useState(0);
  const [treninkZobrazPostup, setTreninkZobrazPostup] = useState(false);
  const [rozbaleneRozbory, setRozbaleneRozbory] = useState<Record<string, boolean>>({});

  const treninkUlohyOkruhu = useMemo(() => ulohyProOkruhCestina(treninkOkruh), [treninkOkruh]);
  const aktualniTreninkUloha =
    treninkUlohyOkruhu[treninkIndexVOkruhu % treninkUlohyOkruhu.length] ?? treninkUlohyOkruhu[0];

  const beziPeti =
    rezim === 'petiminutovka' &&
    petiSpusteno &&
    !petiDokonceno &&
    (petiVysledekKroku === null || petiVysledekKroku.kodChyby === 'prazdne');
  const beziDiag = rezim === 'diagnostika' && diagSpusteno && !diagVysledek;

  useEffect(() => {
    if (!beziPeti && !beziDiag) return;
    const id = window.setInterval(() => {
      if (beziPeti) {
        setPetiCasSek((s) => s + 1);
        setPetiOdpovedi((prev) =>
          prev.map((o, idx) =>
            idx === petiIndex ? { ...o, casSekundy: o.casSekundy + 1 } : o,
          ),
        );
      } else if (beziDiag) {
        setDiagCasSek((s) => s + 1);
        setDiagOdpovedi((prev) =>
          prev.map((o, idx) =>
            idx === diagIndex ? { ...o, casSekundy: o.casSekundy + 1 } : o,
          ),
        );
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [beziPeti, beziDiag, petiIndex, diagIndex]);

  const aktualniPetiUloha = petiUlohy[petiIndex];
  const aktualniPetiOdpoved = petiOdpovedi[petiIndex] ?? prazdnaOdpovedCestina();

  function aktualizujPetiOdpoved(nova: OdpovedCestina) {
    setPetiOdpovedi((prev) => prev.map((o, i) => (i === petiIndex ? nova : o)));
    if (petiVysledekKroku?.kodChyby === 'prazdne') {
      setPetiVysledekKroku(null);
    }
  }

  function zkontrolujPetiKrok() {
    if (!aktualniPetiUloha) return;
    const vysl = vyhodnotOdpovedCestina(aktualniPetiUloha, aktualniPetiOdpoved);
    setPetiVysledekKroku(vysl);
    if (vysl.kodChyby === 'prazdne') {
      return;
    }
    if (!vysl.spravne) {
      setPetiZobrazPostup(true);
      setPetiOdpovedi((prev) =>
        prev.map((o, i) =>
          i === petiIndex ? { ...o, pouziteNapovedy: Math.max(1, o.pouziteNapovedy + 1) } : o,
        ),
      );
    }
  }

  function ulozVysledekSadyCestina(
    souhrn: VysledekDiagnostikyCestina,
    typRezimu: 'petiminutovka' | 'diagnostika' | 'opakovani',
  ) {
    const pokusy: VstupPokusu[] = souhrn.polozky.map((p) => ({
      datum: datumDnes,
      predmet: 'cestina',
      rocnik: 9,
      okruhId: p.uloha.okruhId,
      nazevOkruhu: `${p.uloha.kodOkruhu} · ${p.uloha.nazevOkruhu}`,
      ulohaId: p.uloha.id,
      spravneNapoprve: p.vysledek.spravne && p.odpoved.pouziteNapovedy === 0,
      duvod: !p.vysledek.spravne ? p.vysledek.zprava : undefined,
      jeOpakovani: typRezimu === 'opakovani',
    }));
    zapisPokusyARelaciDoUloziste(pokusy, {
      datum: datumDnes,
      predmet: 'cestina',
      rocnik: 9,
      rezim: typRezimu,
      spravne: souhrn.spravne,
      celkem: souhrn.celkem,
      casSekundy: souhrn.celkovyCasSek,
    });
  }

  function posunPetiKrok() {
    if (petiIndex + 1 < petiUlohy.length) {
      setPetiIndex(petiIndex + 1);
      setPetiVysledekKroku(null);
      setPetiNapovedy(0);
      setPetiZobrazPostup(false);
    } else {
      const souhrn = vyhodnotDiagnostikuCestina(
        datumDnes,
        'petiminutovka',
        petiUlohy,
        petiOdpovedi,
      );
      setPetiDokonceno(souhrn);
      ulozVysledekSadyCestina(souhrn, petiSlabaMistaAktivni ? 'opakovani' : 'petiminutovka');
    }
  }

  function nahradPetiPodobnouUlohou() {
    if (!aktualniPetiUloha) return;
    const nova = dalsiPodobnaUlohaCestina(aktualniPetiUloha.okruhId, aktualniPetiUloha.id, [
      ...petiVidenoIds,
      ...petiUlohy.map((u) => u.id),
    ]);
    if (!nova) return;
    setPetiVidenoIds((prev) => [...prev, aktualniPetiUloha.id]);
    setPetiCasSek((s) => Math.max(0, s - aktualniPetiOdpoved.casSekundy));
    setPetiUlohy((prev) => prev.map((u, i) => (i === petiIndex ? nova : u)));
    setPetiOdpovedi((prev) => prev.map((o, i) => (i === petiIndex ? prazdnaOdpovedCestina() : o)));
    setPetiVysledekKroku(null);
    setPetiNapovedy(0);
    setPetiZobrazPostup(false);
  }

  function spustSlabaMista(okruhy: OkruhCestinaId[], vynechatIds: readonly string[]) {
    const dalsiSeed = diagSeed + 31;
    setDiagSeed(dalsiSeed);
    const nove = sestavSlabaMistaCestina(okruhy, dalsiSeed, vynechatIds);
    setPetiUlohy(nove);
    setPetiOdpovedi(Array.from({ length: nove.length }, () => prazdnaOdpovedCestina()));
    setPetiIndex(0);
    setPetiVysledekKroku(null);
    setPetiNapovedy(0);
    setPetiZobrazPostup(false);
    setPetiDokonceno(null);
    setRozbaleneRozbory({});
    setPetiSlabaMistaAktivni(true);
    setPetiCasSek(0);
    setPetiSpusteno(true);
    setRezim('petiminutovka');
  }

  function obnovDnesniPetiminutovku() {
    const nove = sestavPetiminutovkuCestina(datumDnes);
    setPetiUlohy(nove);
    setPetiOdpovedi(Array.from({ length: nove.length }, () => prazdnaOdpovedCestina()));
    setPetiIndex(0);
    setPetiVysledekKroku(null);
    setPetiNapovedy(0);
    setPetiZobrazPostup(false);
    setPetiDokonceno(null);
    setPetiSlabaMistaAktivni(false);
    setPetiCasSek(0);
    setPetiSpusteno(false);
  }

  function aktualizujDiagOdpoved(nova: OdpovedCestina) {
    setDiagOdpovedi((prev) => prev.map((o, i) => (i === diagIndex ? nova : o)));
  }

  function odevzdejDiagnostiku() {
    const vysl = vyhodnotDiagnostikuCestina(datumDnes, 'diagnostika', diagUlohy, diagOdpovedi);
    setDiagVysledek(vysl);
    setRozbaleneRozbory({});
    ulozVysledekSadyCestina(vysl, 'diagnostika');
  }

  function novaDiagnostika() {
    const dalsiSeed = diagSeed + 19;
    setDiagSeed(dalsiSeed);
    const nove = sestavDiagnostikuCestina(dalsiSeed);
    setDiagUlohy(nove);
    setDiagOdpovedi(Array.from({ length: nove.length }, () => prazdnaOdpovedCestina()));
    setDiagIndex(0);
    setDiagVysledek(null);
    setDiagCasSek(0);
    setDiagSpusteno(false);
  }

  function zmenTreninkOkruh(okruhId: OkruhCestinaId) {
    setTreninkOkruh(okruhId);
    setTreninkIndexVOkruhu(0);
    setTreninkOdpoved(prazdnaOdpovedCestina());
    setTreninkVysledek(null);
    setTreninkNapovedy(0);
    setTreninkZobrazPostup(false);
  }

  function dalsiTreninkUloha() {
    setTreninkIndexVOkruhu((i) => i + 1);
    setTreninkOdpoved(prazdnaOdpovedCestina());
    setTreninkVysledek(null);
    setTreninkNapovedy(0);
    setTreninkZobrazPostup(false);
  }

  function zkontrolujTrenink() {
    if (!aktualniTreninkUloha) return;
    const vysl = vyhodnotOdpovedCestina(aktualniTreninkUloha, treninkOdpoved);
    setTreninkVysledek(vysl);
    if (vysl.kodChyby === 'prazdne') {
      return;
    }
    if (!vysl.spravne) {
      setTreninkZobrazPostup(true);
    }
    zapisPokusyARelaciDoUloziste([
      {
        datum: datumDnes,
        predmet: 'cestina',
        rocnik: 9,
        okruhId: aktualniTreninkUloha.okruhId,
        nazevOkruhu: `${aktualniTreninkUloha.kodOkruhu} · ${aktualniTreninkUloha.nazevOkruhu}`,
        ulohaId: aktualniTreninkUloha.id,
        spravneNapoprve: vysl.spravne && treninkNapovedy === 0 && !treninkZobrazPostup,
        duvod: !vysl.spravne ? vysl.zprava : undefined,
      },
    ]);
  }

  const pocetVyplnenychDiag = diagUlohy.filter(
    (u, idx) => !jePrazdnaOdpovedCestina(u, diagOdpovedi[idx] ?? prazdnaOdpovedCestina()),
  ).length;

  function renderVysledekSady(souhrn: VysledekDiagnostikyCestina, jeDiag: boolean) {
    return (
      <section className="rounded-2xl border border-[#dce4ef] bg-white shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)] divide-y divide-slate-100">
        <div className="p-6 sm:p-8 space-y-4">
          <div className="border-l-[3px] border-[#0062cc] pl-4 space-y-1">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0f1b2d]">
              {jeDiag ? 'Výsledek diagnostiky z češtiny' : 'Dnešní pětiminutovka je hotová'}
            </h2>
            <p className="trenazer-cisla text-base text-slate-600">
              Správně{' '}
              <strong className="text-[#0f1b2d]">
                {souhrn.spravne} z {souhrn.celkem}
              </strong>{' '}
              · čas {formatCas(souhrn.celkovyCasSek)}
              {souhrn.vynechano > 0 ? ` · vynecháno ${souhrn.vynechano}` : ''}
            </p>
          </div>

          {souhrn.doporuceni.length === 0 ? (
            <p className="text-base text-emerald-900">
              Všechny okruhy v této sadě prošly bez zaváhání. Můžete zkusit novou sadu nebo volný
              trénink.
            </p>
          ) : (
            <div className="space-y-3 pt-1">
              <h3 className="text-base font-bold text-[#0f1b2d]">
                Na co se zaměřit nejdřív
              </h3>
              <p className="text-sm text-slate-600">
                Jedna chyba v krátké sadě neurčuje celkový výsledek v JPZ, je to podnět k ověření na
                dalších úlohách.
              </p>
              <ol className="space-y-3">
                {souhrn.doporuceni.map((dop, idx) => {
                  const cil = dop.odkazMaterial.kotva
                    ? `${cestaUcebnice}/${dop.odkazMaterial.slug}#${dop.odkazMaterial.kotva}`
                    : `${cestaUcebnice}/${dop.odkazMaterial.slug}`;
                  return (
                    <li
                      key={dop.okruhId}
                      className="border-l-[3px] border-amber-500 pl-4 space-y-1"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-bold text-[#0f1b2d]">
                          {idx + 1}. {dop.nazevOkruhu}
                        </span>
                        <span className="text-sm text-slate-500">{dop.vahaVTestu}</span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{dop.duvod}</p>
                      <Link
                        href={cil}
                        className="inline-block text-sm font-semibold text-[#0062cc] hover:underline underline-offset-4"
                      >
                        {dop.odkazMaterial.popisek} →
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {souhrn.slabeOkruhy.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  spustSlabaMista(
                    souhrn.slabeOkruhy,
                    souhrn.polozky.map((p) => p.uloha.id),
                  )
                }
                className="trenazer-prechod rounded-xl bg-[#0062cc] px-6 py-2.5 text-base font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
              >
                Procvičit slabá místa →
              </button>
            )}
            <button
              type="button"
              onClick={jeDiag ? novaDiagnostika : obnovDnesniPetiminutovku}
              className="trenazer-prechod text-sm font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
            >
              {jeDiag ? 'Nová diagnostika' : 'Zpět na začátek pětiminutovky'}
            </button>
          </div>
        </div>

        {/* Rozpis po úlohách s rozbalitelným rozborem každé odpovědi */}
        <div className="p-6 sm:p-8 space-y-3">
          <h3 className="text-base font-bold text-[#0f1b2d]">Přehled a rozbor úloh v sadě</h3>
          <div className="divide-y divide-slate-100">
            {souhrn.polozky.map((p, idx) => {
              const klic = `${jeDiag ? 'd' : 'p'}-${idx}-${p.uloha.id}`;
              const rozbaleno = Boolean(rozbaleneRozbory[klic]);
              return (
                <div key={klic} className="py-3 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 text-sm">
                    <div>
                      <span className="trenazer-cisla font-semibold text-slate-500 mr-2">
                        {idx + 1}.
                      </span>
                      <span className="font-semibold text-[#0f1b2d]">
                        {p.uloha.kodOkruhu} · {p.uloha.nazevOkruhu}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="trenazer-cisla text-slate-500">
                        {formatCas(p.odpoved.casSekundy)}
                      </span>
                      <span
                        className={`font-semibold ${
                          p.stav === 'zvladnuto'
                            ? 'text-emerald-700'
                            : p.stav === 'pomale'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                        }`}
                      >
                        {nazevStavu(p.stav)}
                      </span>
                      <button
                        type="button"
                        aria-expanded={rozbaleno}
                        onClick={() =>
                          setRozbaleneRozbory((prev) => ({ ...prev, [klic]: !prev[klic] }))
                        }
                        className="font-semibold text-[#0062cc] hover:underline underline-offset-4 cursor-pointer"
                      >
                        {rozbaleno ? 'Skrýt rozbor' : 'Zobrazit rozbor'}
                      </button>
                    </div>
                  </div>

                  {rozbaleno && (
                    <div className="pt-1">
                      <KartaUlohyCestina
                        uloha={p.uloha}
                        odpoved={p.odpoved}
                        onZmenaOdpovedi={() => {}}
                        rezim="rozbor"
                        vysledek={p.vysledek}
                        zobrazeneNapovedy={p.uloha.krokyReseni.length}
                        zobrazitCelyPostup={true}
                        hlavickaVpravo={`${idx + 1}/${souhrn.polozky.length}`}
                        cestaUcebnice={cestaUcebnice}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Ovládací lišta: 3 režimy + stopky (stejné rozvržení jako u matematiky) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Režim procvičování češtiny"
          className="inline-flex flex-wrap rounded-xl bg-[#e7eef8] p-1"
        >
          {(
            [
              ['petiminutovka', 'Pětiminutovka'],
              ['diagnostika', `Diagnostika (${OKRUHY_CESTINY.length})`],
              ['trenink', 'Volný trénink'],
            ] as const
          ).map(([id, popisek]) => {
            const aktivni = rezim === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setRezim(id)}
                aria-current={aktivni ? 'page' : undefined}
                className={`trenazer-prechod rounded-lg px-3.5 py-2 text-sm font-semibold cursor-pointer ${
                  aktivni
                    ? 'bg-white text-[#0f1b2d] shadow-xs'
                    : 'text-slate-600 hover:text-[#0f1b2d]'
                }`}
              >
                {popisek}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 text-sm">
          <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={zobrazitStopky}
              onChange={(e) => setZobrazitStopky(e.target.checked)}
              className="h-4 w-4 accent-[#0062cc] rounded"
            />
            <span>Stopky</span>
          </label>
          <Link
            href={cestaUcebnice}
            className="font-semibold text-[#0062cc] hover:underline underline-offset-4"
          >
            Učebnice češtiny →
          </Link>
        </div>
      </div>

      {/* Kompaktní Sešit chyb a lokální historie */}
      <PanelHistorieTrenazeru
        predmet="cestina"
        rocnik={9}
        dnes={datumDnes}
        onSpustitOpakovani={(okruhIds, vynechatIds) =>
          spustSlabaMista(okruhIds as OkruhCestinaId[], vynechatIds)
        }
      />

      {/* REŽIM 1: DNEŠNÍ PĚTIMINUTOVKA */}
      {rezim === 'petiminutovka' && (
        <>
          {!petiSpusteno && !petiDokonceno && (
            <section className="rounded-2xl border border-[#dce4ef] bg-white p-6 sm:p-8 shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)] space-y-6">
              <div className="border-l-[3px] border-[#0062cc] pl-4 space-y-1">
                <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0f1b2d]">
                  Dnešní pětiminutovka z češtiny
                </h2>
                <p className="text-base text-slate-600">
                  9. ročník · 5 úloh z hlavních okruhů · přibližně 6 až 8 minut
                </p>
              </div>

              <ul className="list-disc pl-5 space-y-2.5 text-base text-slate-700 leading-relaxed max-w-[64ch]">
                <li>
                  <strong className="text-[#0f1b2d]">Stejná sada pro dnešní den:</strong> v jedné
                  sadě projdete porozumění textu, vyhledání pravopisných chyb, větu s chybou,
                  spisovnost i slovní druhy.
                </li>
                <li>
                  <strong className="text-[#0f1b2d]">Okamžité vysvětlení i nový pokus:</strong> po
                  chybě uvidíte oporu v textu, pravidlo, odkaz do učebnice a můžete si hned zkusit
                  jinou úlohu na stejné téma.
                </li>
                <li>
                  <strong className="text-[#0f1b2d]">Stopky běží až po spuštění:</strong> nic
                  neukládáme, čas se pozastaví vždy při čtení vysvětlení.
                </li>
              </ul>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPetiCasSek(0);
                    setPetiSpusteno(true);
                  }}
                  className="trenazer-prechod rounded-xl bg-[#0062cc] px-6 py-3 text-base font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                >
                  Spustit dnešní pětiminutovku →
                </button>
                <button
                  type="button"
                  onClick={() => setRezim('trenink')}
                  className="text-sm font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
                >
                  Zkusit volný trénink bez stopek
                </button>
              </div>
            </section>
          )}

          {petiSpusteno && !petiDokonceno && aktualniPetiUloha && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                <span className="font-semibold text-[#0f1b2d]">
                  {petiSlabaMistaAktivni ? 'Procvičení slabých míst' : 'Dnešní pětiminutovka'} ·{' '}
                  <span className="trenazer-cisla">
                    úloha {petiIndex + 1} z {petiUlohy.length}
                  </span>
                </span>
                {zobrazitStopky && (
                  <span className="trenazer-cisla font-semibold text-slate-600">
                    Čas: {formatCas(petiCasSek)}
                  </span>
                )}
              </div>

              <KartaUlohyCestina
                uloha={aktualniPetiUloha}
                odpoved={aktualniPetiOdpoved}
                onZmenaOdpovedi={aktualizujPetiOdpoved}
                rezim="trenink"
                vysledek={petiVysledekKroku}
                zobrazeneNapovedy={petiNapovedy}
                zobrazitCelyPostup={petiZobrazPostup}
                onZkontrolovat={zkontrolujPetiKrok}
                onDalsiNapoveda={() => {
                  setPetiNapovedy((n) => n + 1);
                  aktualizujPetiOdpoved({
                    ...aktualniPetiOdpoved,
                    pouziteNapovedy: aktualniPetiOdpoved.pouziteNapovedy + 1,
                  });
                }}
                onZobrazitPostup={() => setPetiZobrazPostup(true)}
                onZkusitZnovu={() => setPetiVysledekKroku(null)}
                onDalsiPodobna={nahradPetiPodobnouUlohou}
                onDalsiUloha={posunPetiKrok}
                popisekDalsi={
                  petiIndex + 1 < petiUlohy.length ? 'Další úloha →' : 'Vyhodnotit sadu →'
                }
                hlavickaVpravo={`${petiIndex + 1}/${petiUlohy.length}`}
                cestaUcebnice={cestaUcebnice}
              />
            </div>
          )}

          {petiDokonceno && renderVysledekSady(petiDokonceno, false)}
        </>
      )}

      {/* REŽIM 2: DIAGNOSTIKA */}
      {rezim === 'diagnostika' && (
        <>
          {!diagSpusteno && !diagVysledek && (
            <section className="rounded-2xl border border-[#dce4ef] bg-white p-6 sm:p-8 shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)] space-y-6">
              <div className="border-l-[3px] border-amber-500 pl-4 space-y-1">
                <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0f1b2d]">
                  Krátká diagnostika z češtiny
                </h2>
                <p className="text-base text-slate-600">
                  9. ročník · {OKRUHY_CESTINY.length} hlavních okruhů · přibližně 10 minut
                </p>
              </div>

              <ul className="list-disc pl-5 space-y-2.5 text-base text-slate-700 leading-relaxed max-w-[64ch]">
                <li>
                  <strong className="text-[#0f1b2d]">Bez nápovědy během řešení:</strong> rozbor i
                  vysvětlení uvidíte až po odevzdání, stejně jako u ostrého testu.
                </li>
                <li>
                  <strong className="text-[#0f1b2d]">Volné přeskakování:</strong> mezi úlohami se
                  můžete vracet. Stopky měří čas pro každý okruh zvlášť až po spuštění.
                </li>
                <li>
                  <strong className="text-[#0f1b2d]">Doporučení na konec:</strong> dostanete nejvýše
                  tři okruhy k ověření a jedním klikem spustíte jejich cílené procvičení.
                </li>
              </ul>

              <p className="text-sm text-slate-600 leading-relaxed">
                <strong className="text-[#0f1b2d]">Zahrnuté okruhy:</strong>{' '}
                {OKRUHY_CESTINY.map((o) => `${o.kod} ${o.nazev}`).join(' · ')}.
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDiagCasSek(0);
                    setDiagSpusteno(true);
                  }}
                  className="trenazer-prechod rounded-xl bg-[#0062cc] px-6 py-3 text-base font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                >
                  Spustit diagnostiku ({OKRUHY_CESTINY.length} úloh) →
                </button>
                <button
                  type="button"
                  onClick={() => setRezim('petiminutovka')}
                  className="text-sm font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
                >
                  Zpět na pětiminutovku
                </button>
              </div>
            </section>
          )}

          {diagSpusteno && !diagVysledek && diagUlohy[diagIndex] && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                <div className="flex flex-wrap items-center gap-1.5">
                  {diagUlohy.map((u, idx) => {
                    const vyplnena = !jePrazdnaOdpovedCestina(
                      u,
                      diagOdpovedi[idx] ?? prazdnaOdpovedCestina(),
                    );
                    const aktivni = idx === diagIndex;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => setDiagIndex(idx)}
                        className={`trenazer-prechod trenazer-cisla h-9 min-w-9 rounded-lg px-2.5 text-sm font-semibold cursor-pointer ${
                          aktivni
                            ? 'bg-[#0062cc] text-white'
                            : vyplnena
                              ? 'bg-emerald-50 text-emerald-900 border border-emerald-300'
                              : 'bg-white text-slate-700 border border-slate-200 hover:border-[#0062cc]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
                {zobrazitStopky && (
                  <span className="trenazer-cisla font-semibold text-slate-600">
                    Čas: {formatCas(diagCasSek)}
                  </span>
                )}
              </div>

              <KartaUlohyCestina
                uloha={diagUlohy[diagIndex]}
                odpoved={diagOdpovedi[diagIndex] ?? prazdnaOdpovedCestina()}
                onZmenaOdpovedi={aktualizujDiagOdpoved}
                rezim="test"
                vysledek={null}
                zobrazeneNapovedy={0}
                zobrazitCelyPostup={false}
                hlavickaVpravo={`${diagIndex + 1}/${diagUlohy.length}`}
                cestaUcebnice={cestaUcebnice}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div>
                  {diagIndex > 0 && (
                    <button
                      type="button"
                      onClick={() => setDiagIndex((i) => Math.max(0, i - 1))}
                      className="trenazer-prechod rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-[#0062cc] cursor-pointer"
                    >
                      ← Předchozí
                    </button>
                  )}
                </div>

                {diagIndex + 1 < diagUlohy.length ? (
                  <button
                    type="button"
                    onClick={() => setDiagIndex((i) => Math.min(diagUlohy.length - 1, i + 1))}
                    className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                  >
                    Další úloha →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={odevzdejDiagnostiku}
                    className="trenazer-prechod rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                  >
                    Vyhodnotit diagnostiku ({pocetVyplnenychDiag}/{diagUlohy.length})
                  </button>
                )}
              </div>
            </div>
          )}

          {diagVysledek && renderVysledekSady(diagVysledek, true)}
        </>
      )}

      {/* REŽIM 3: VOLNÝ TRÉNINK */}
      {rezim === 'trenink' && aktualniTreninkUloha && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {OKRUHY_CESTINY.map((okruh) => {
              const aktivni = okruh.id === treninkOkruh;
              return (
                <button
                  key={okruh.id}
                  type="button"
                  onClick={() => zmenTreninkOkruh(okruh.id)}
                  className={`trenazer-prechod rounded-xl px-3.5 py-2 text-sm font-semibold cursor-pointer ${
                    aktivni
                      ? 'bg-[#0f1b2d] text-white'
                      : 'bg-white border border-[#dce4ef] text-slate-700 hover:border-[#0062cc]'
                  }`}
                >
                  {okruh.kod} · {okruh.nazev}
                </button>
              );
            })}
          </div>

          <KartaUlohyCestina
            uloha={aktualniTreninkUloha}
            odpoved={treninkOdpoved}
            onZmenaOdpovedi={(nova) => {
              setTreninkOdpoved(nova);
              if (treninkVysledek?.kodChyby === 'prazdne') {
                setTreninkVysledek(null);
              }
            }}
            rezim="trenink"
            vysledek={treninkVysledek}
            zobrazeneNapovedy={treninkNapovedy}
            zobrazitCelyPostup={treninkZobrazPostup}
            onZkontrolovat={zkontrolujTrenink}
            onDalsiNapoveda={() => setTreninkNapovedy((n) => n + 1)}
            onZobrazitPostup={() => setTreninkZobrazPostup(true)}
            onZkusitZnovu={() => setTreninkVysledek(null)}
            onDalsiPodobna={dalsiTreninkUloha}
            onDalsiUloha={dalsiTreninkUloha}
            popisekDalsi="Další úloha z okruhu →"
            hlavickaVpravo={`${(treninkIndexVOkruhu % treninkUlohyOkruhu.length) + 1}/${treninkUlohyOkruhu.length}`}
            cestaUcebnice={cestaUcebnice}
          />
        </div>
      )}

      {/* Poznámka k soukromí */}
      <p className="text-sm text-slate-500 leading-relaxed">
        Test z češtiny pro 9. ročník (36 vlastních úloh z hlavních okruhů). Výsledky a sešit chyb se
        ukládají jen v tomto prohlížeči, na server se nic neodesílá.
      </p>
    </div>
  );
}
