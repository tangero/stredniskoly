'use client';

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import {
  ROCNIKY_POPIS,
  generatoryProRocnik,
  vygenerujUlohu,
} from '@/lib/trenazer/generatory';
import {
  sestavDiagnostiku,
  sestavPetiminutovku,
  sestavSlabaMista,
  vyhodnotDiagnostiku,
  type OdpovedVTestu,
  type StavOkruhu,
  type VysledekDiagnostiky,
} from '@/lib/trenazer/sady';
import type { Rocnik, Uloha, VysledekVyhodnoceni } from '@/lib/trenazer/typy';
import { vyhodnotOdpoved } from '@/lib/trenazer/vyhodnoceni';
import {
  zapisPokusyARelaciDoUloziste,
  type VstupPokusu,
} from '@/lib/trenazer-historie';
import { KartaUlohy } from './KartaUlohy';
import { TextSMatematikou } from './MatematikaVyraz';
import { PanelHistorieTrenazeru } from './PanelHistorieTrenazeru';
import './trenazer.css';

type Rezim = 'petiminutovka' | 'diagnostika' | 'volne';

const ROCNIKY: readonly Rocnik[] = [9, 7, 5];

// Stejný počet jako v `sestavPetiminutovku`; text úvodní obrazovky ho potřebuje
// ještě před hydratací, kdy sada neexistuje.
const POCET_PETI = 5;

function dnesIso(): string {
  const d = new Date();
  const r = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const den = String(d.getDate()).padStart(2, '0');
  return `${r}-${m}-${den}`;
}

// Datum se čte až v prohlížeči. Stránka se předgeneruje při buildu, takže datum
// spočítané při renderu by zůstalo v HTML natvrdo (datum buildu, navíc v UTC)
// a v další dny by se neshodovalo s klientem. Server proto vrací `null`
// a stránka do hydratace ukáže zástupný text.
function odebirejNic(): () => void {
  return () => {};
}

function useDnesniDatum(): string | null {
  return useSyncExternalStore(odebirejNic, dnesIso, () => null);
}

function formatCas(sekundy: number): string {
  const celkem = Math.max(0, Math.round(sekundy));
  const m = Math.floor(celkem / 60);
  const s = celkem % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function prazdneOdpovedi(pocet: number): OdpovedVTestu[] {
  return Array.from({ length: pocet }, () => ({
    text: '',
    vybranaMoznost: null,
    casSekundy: 0,
    pouziteNapovedy: 0,
  }));
}

const STAV_TEXT: Record<StavOkruhu, { text: string; barva: string }> = {
  zvladnuto: { text: 'Zvládnuto', barva: 'text-emerald-700' },
  pomale: { text: 'Pomalejší nebo s nápovědou', barva: 'text-amber-800' },
  'k-procviceni': { text: 'K procvičení', barva: 'text-rose-700' },
  vynechano: { text: 'Vynecháno', barva: 'text-slate-500' },
};

export function TrenazerMatematiky() {
  const [rocnik, setRocnik] = useState<Rocnik>(9);
  const [rezim, setRezim] = useState<Rezim>('petiminutovka');
  const datum = useDnesniDatum();
  useEffect(() => {
    // Odkaz z rozcestníku (?rocnik=N) otevře opakování ve správném ročníku.
    const r = Number(new URLSearchParams(window.location.search).get('rocnik'));
    if (r === 5 || r === 7 || r === 9) {
      const id = window.setTimeout(() => zmenRocnik(r), 0);
      return () => window.clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [meritCas, setMeritCas] = useState<boolean>(true);

  const generatory = useMemo(() => generatoryProRocnik(rocnik), [rocnik]);

  // --- Dnešní pětiminutovka ---
  const [petiSpusteno, setPetiSpusteno] = useState(false);
  const petiSada = useMemo<Uloha[]>(
    () => (datum ? sestavPetiminutovku(datum, rocnik) : []),
    [datum, rocnik],
  );
  const [petiIndex, setPetiIndex] = useState(0);
  const [petiOdpovedi, setPetiOdpovedi] = useState<OdpovedVTestu[]>(() => prazdneOdpovedi(POCET_PETI));
  const [petiAktualniVysl, setPetiAktualniVysl] = useState<VysledekVyhodnoceni | null>(null);
  const [petiSerie, setPetiSerie] = useState(0);
  const [petiNejSerie, setPetiNejSerie] = useState(0);
  const [petiSouhrn, setPetiSouhrn] = useState<VysledekDiagnostiky | null>(null);
  const [petiOpravnaUloha, setPetiOpravnaUloha] = useState<Uloha | null>(null);
  const [petiOpravnyText, setPetiOpravnyText] = useState('');
  const [petiOpravnyVyber, setPetiOpravnyVyber] = useState<number | null>(null);
  const [petiOpravnyVysl, setPetiOpravnyVysl] = useState<VysledekVyhodnoceni | null>(null);
  const [petiCasSek, setPetiCasSek] = useState(0);

  // --- Diagnostický test ---
  const [diagSpusteno, setDiagSpusteno] = useState(false);
  const [diagSeed, setDiagSeed] = useState(202);
  const [diagSada, setDiagSada] = useState<Uloha[]>(() => sestavDiagnostiku(9, 202));
  const [diagIndex, setDiagIndex] = useState(0);
  const [diagOdpovedi, setDiagOdpovedi] = useState<OdpovedVTestu[]>(() => prazdneOdpovedi(8));
  const [diagSouhrn, setDiagSouhrn] = useState<VysledekDiagnostiky | null>(null);
  const [diagCasSek, setDiagCasSek] = useState(0);

  // --- Volné procvičování ---
  const [volnyGenId, setVolnyGenId] = useState<string>('m9-rovnice-zlomky');
  const [volnySeed, setVolnySeed] = useState<number>(101);
  const [volnyText, setVolnyText] = useState('');
  const [volnyVyber, setVolnyVyber] = useState<number | null>(null);
  const [volnyVysl, setVolnyVysl] = useState<VysledekVyhodnoceni | null>(null);
  const [volneNapovedy, setVolneNapovedy] = useState(0);
  const [volnaFronta, setVolnaFronta] = useState<Uloha[] | null>(null);
  const [volnaFrontaIdx, setVolnaFrontaIdx] = useState(0);
  const [volnaStatistika, setVolnaStatistika] = useState({ spravne: 0, celkem: 0 });
  const [volneZaznamenano, setVolneZaznamenano] = useState<string | null>(null);

  const beziPeti =
    rezim === 'petiminutovka' &&
    petiSpusteno &&
    !petiSouhrn &&
    !petiAktualniVysl &&
    !petiOpravnaUloha;
  const beziDiag = rezim === 'diagnostika' && diagSpusteno && !diagSouhrn;

  useEffect(() => {
    if (!beziPeti && !beziDiag) return;
    const id = setInterval(() => {
      if (beziPeti) {
        setPetiCasSek((s) => s + 1);
        setPetiOdpovedi((prev) =>
          prev.map((o, i) => (i === petiIndex ? { ...o, casSekundy: o.casSekundy + 1 } : o)),
        );
      } else if (beziDiag) {
        setDiagCasSek((s) => s + 1);
        setDiagOdpovedi((prev) =>
          prev.map((o, i) => (i === diagIndex ? { ...o, casSekundy: o.casSekundy + 1 } : o)),
        );
      }
    }, 1000);
    return () => clearInterval(id);
  }, [beziPeti, beziDiag, petiIndex, diagIndex]);

  function zmenRocnik(novy: Rocnik) {
    setRocnik(novy);
    setPetiSpusteno(false);
    setPetiIndex(0);
    setPetiOdpovedi(prazdneOdpovedi(POCET_PETI));
    setPetiAktualniVysl(null);
    setPetiSerie(0);
    setPetiNejSerie(0);
    setPetiSouhrn(null);
    setPetiOpravnaUloha(null);
    setPetiCasSek(0);

    const noveDiag = sestavDiagnostiku(novy, diagSeed);
    setDiagSpusteno(false);
    setDiagSada(noveDiag);
    setDiagIndex(0);
    setDiagOdpovedi(prazdneOdpovedi(noveDiag.length));
    setDiagSouhrn(null);
    setDiagCasSek(0);

    const prvni = generatoryProRocnik(novy)[0];
    if (prvni) setVolnyGenId(prvni.id);
    setVolnaFronta(null);
    setVolnaFrontaIdx(0);
    setVolnyText('');
    setVolnyVyber(null);
    setVolnyVysl(null);
    setVolneNapovedy(0);
  }

  function spustSlabaMista(generatorIds: string[], vynechatUlohyIds: readonly string[] = []) {
    const sada = sestavSlabaMista(rocnik, generatorIds, diagSeed + 47, vynechatUlohyIds);
    setDiagSeed((s) => s + 47);
    setVolnaFronta(sada);
    setVolnaFrontaIdx(0);
    setVolnyText('');
    setVolnyVyber(null);
    setVolnyVysl(null);
    setVolneNapovedy(0);
    setRezim('volne');
  }

  function restartujDiagnostiku() {
    const novySeed = diagSeed + 29;
    setDiagSeed(novySeed);
    const nova = sestavDiagnostiku(rocnik, novySeed);
    setDiagSada(nova);
    setDiagIndex(0);
    setDiagOdpovedi(prazdneOdpovedi(nova.length));
    setDiagSouhrn(null);
    setDiagCasSek(0);
    setDiagSpusteno(true);
  }

  function restartujPetiminutovku() {
    setPetiIndex(0);
    setPetiOdpovedi(prazdneOdpovedi(petiSada.length));
    setPetiAktualniVysl(null);
    setPetiSerie(0);
    setPetiNejSerie(0);
    setPetiSouhrn(null);
    setPetiOpravnaUloha(null);
    setPetiCasSek(0);
    setPetiSpusteno(true);
  }

  // --- Pětiminutovka ---
  const aktualniPetiUloha = petiSada[petiIndex];
  const aktualniPetiOdp = petiOdpovedi[petiIndex];

  function zkontrolujPeti(e: React.FormEvent) {
    e.preventDefault();
    if (!aktualniPetiUloha || petiAktualniVysl) return;
    const vstup =
      aktualniPetiUloha.typ === 'vyber'
        ? (aktualniPetiOdp.vybranaMoznost ?? -1)
        : aktualniPetiOdp.text;
    const vysl = vyhodnotOdpoved(aktualniPetiUloha, vstup);
    setPetiAktualniVysl(vysl);

    if (vysl.spravne) {
      const novaSerie = petiSerie + 1;
      setPetiSerie(novaSerie);
      if (novaSerie > petiNejSerie) setPetiNejSerie(novaSerie);
    } else {
      setPetiSerie(0);
    }
  }

  function ulozVysledekSadyMatematika(
    souhrn: VysledekDiagnostiky,
    typRezimu: 'petiminutovka' | 'diagnostika',
  ) {
    const d = datum ?? dnesIso();
    const pokusy: VstupPokusu[] = souhrn.polozky.map((p) => ({
      datum: d,
      predmet: 'matematika',
      rocnik,
      okruhId: p.uloha.generatorId,
      nazevOkruhu: p.uloha.nazevOkruhu,
      ulohaId: `${p.uloha.generatorId}:${p.uloha.seed}`,
      spravneNapoprve: p.vysledek.spravne && p.odpoved.pouziteNapovedy === 0,
      duvod: !p.vysledek.spravne ? p.vysledek.zprava : undefined,
    }));
    zapisPokusyARelaciDoUloziste(pokusy, {
      datum: d,
      predmet: 'matematika',
      rocnik,
      rezim: typRezimu,
      spravne: souhrn.spravne,
      celkem: souhrn.celkem,
      casSekundy: souhrn.celkovyCasSek,
    });
  }

  function dalsiPetiUloha() {
    setPetiOpravnaUloha(null);
    setPetiOpravnyVysl(null);
    if (petiIndex + 1 >= petiSada.length) {
      const souhrn = vyhodnotDiagnostiku(
        datum ?? dnesIso(),
        rocnik,
        'petiminutovka',
        petiSada,
        petiOdpovedi,
      );
      setPetiSouhrn(souhrn);
      ulozVysledekSadyMatematika(souhrn, 'petiminutovka');
      return;
    }
    setPetiIndex((i) => i + 1);
    setPetiAktualniVysl(null);
  }

  function spustOpravnyPokusPeti() {
    if (!aktualniPetiUloha) return;
    const nova = vygenerujUlohu(aktualniPetiUloha.generatorId, aktualniPetiUloha.seed + 777);
    setPetiOpravnaUloha(nova);
    setPetiOpravnyText('');
    setPetiOpravnyVyber(null);
    setPetiOpravnyVysl(null);
  }

  function zkontrolujOpravnyPeti(e: React.FormEvent) {
    e.preventDefault();
    if (!petiOpravnaUloha) return;
    const vstup =
      petiOpravnaUloha.typ === 'vyber' ? (petiOpravnyVyber ?? -1) : petiOpravnyText;
    setPetiOpravnyVysl(vyhodnotOdpoved(petiOpravnaUloha, vstup));
  }

  // --- Diagnostika ---
  const aktualniDiagUloha = diagSada[diagIndex];
  const aktualniDiagOdp = diagOdpovedi[diagIndex];

  function odevzdejDiagnostiku() {
    const souhrn = vyhodnotDiagnostiku(
      datum ?? dnesIso(),
      rocnik,
      'diagnostika',
      diagSada,
      diagOdpovedi,
    );
    setDiagSouhrn(souhrn);
    ulozVysledekSadyMatematika(souhrn, 'diagnostika');
  }

  // --- Volné procvičování ---
  const aktivniVolnyGenId = generatory.some((g) => g.id === volnyGenId)
    ? volnyGenId
    : generatory[0].id;

  const volnaUloha = useMemo(() => {
    if (volnaFronta && volnaFronta[volnaFrontaIdx]) {
      return volnaFronta[volnaFrontaIdx];
    }
    return vygenerujUlohu(aktivniVolnyGenId, volnySeed);
  }, [volnaFronta, volnaFrontaIdx, aktivniVolnyGenId, volnySeed]);

  function resetVolne() {
    setVolnyText('');
    setVolnyVyber(null);
    setVolnyVysl(null);
    setVolneNapovedy(0);
  }

  function zkontrolujVolne(e: React.FormEvent) {
    e.preventDefault();
    const vstup = volnaUloha.typ === 'vyber' ? (volnyVyber ?? -1) : volnyText;
    const vysl = vyhodnotOdpoved(volnaUloha, vstup);
    setVolnyVysl(vysl);
    const klic = `${volnaUloha.generatorId}:${volnaUloha.seed}`;
    if (volneZaznamenano !== klic && vysl.kodChyby !== 'prazdne') {
      setVolneZaznamenano(klic);
      setVolnaStatistika((s) => ({
        spravne: s.spravne + (vysl.spravne ? 1 : 0),
        celkem: s.celkem + 1,
      }));
      zapisPokusyARelaciDoUloziste([
        {
          datum: datum ?? dnesIso(),
          predmet: 'matematika',
          rocnik,
          okruhId: volnaUloha.generatorId,
          nazevOkruhu: volnaUloha.nazevOkruhu,
          ulohaId: klic,
          spravneNapoprve: vysl.spravne && volneNapovedy === 0,
          duvod: !vysl.spravne ? vysl.zprava : undefined,
          jeOpakovani: volnaFronta !== null,
        },
      ]);
    }
  }

  function opravnyPokusVolne() {
    if (volnaFronta) {
      const nahradni = vygenerujUlohu(volnaUloha.generatorId, volnaUloha.seed + 31);
      setVolnaFronta((prev) =>
        prev ? prev.map((u, i) => (i === volnaFrontaIdx ? nahradni : u)) : null,
      );
    } else {
      setVolnySeed((s) => s + 7);
    }
    resetVolne();
  }

  function dalsiVolnaUloha() {
    if (volnaFronta) {
      if (volnaFrontaIdx + 1 < volnaFronta.length) {
        setVolnaFrontaIdx((i) => i + 1);
      } else {
        setVolnaFronta(null);
        setVolnaFrontaIdx(0);
      }
    } else {
      const idx = generatory.findIndex((g) => g.id === aktivniVolnyGenId);
      const dalsi = generatory[(idx + 1) % generatory.length];
      if (dalsi) setVolnyGenId(dalsi.id);
      setVolnySeed((s) => s + 13);
    }
    resetVolne();
  }

  function vykresliVysledky(souhrn: VysledekDiagnostiky, jePetiminutovka: boolean) {
    return (
      <div className="trenazer-karta-vstup space-y-8">
        <section className="rounded-2xl border border-[#dce4ef] bg-white p-6 sm:p-8 shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)] space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-xl font-bold text-[#0f1b2d]">
                Správně {souhrn.spravne} z {souhrn.celkem} úloh
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {jePetiminutovka
                  ? `Dnešní pětiminutovka (${datum}), nejdelší série ${petiNejSerie}.`
                  : 'Vyhodnocení diagnostického kola napříč okruhy.'}
              </p>
            </div>
            <p className="trenazer-cisla text-base font-semibold text-[#0f1b2d]">
              Čas {formatCas(souhrn.celkovyCasSek)}
            </p>
          </div>

          <p className="max-w-[65ch] text-base text-slate-600 leading-relaxed">
            Krátký test ukazuje silné a slabé okruhy pro zaměření přípravy. Nenahrazuje celý
            sedmdesátiminutový ostrý test CERMAT ani nepředpovídá přesný bodový zisk.
          </p>

          {souhrn.doporuceni.length > 0 ? (
            <div className="space-y-4">
              <h3 className="text-base font-bold text-[#0f1b2d]">
                Na co se soustředit nejdříve
              </h3>
              <ol className="divide-y divide-slate-100 border-y border-slate-100 list-none p-0">
                {souhrn.doporuceni.map((dop, idx) => (
                  <li key={dop.generatorId} className="py-4 space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-base font-bold text-[#0f1b2d]">
                        {idx + 1}. {dop.nazevOkruhu}
                      </span>
                      <span className="text-sm font-medium text-amber-800">{dop.vahaVTestu}</span>
                    </div>
                    <p className="max-w-[62ch] text-base text-slate-600 leading-relaxed">
                      {dop.duvod}
                    </p>
                    {dop.odkazMaterial && (
                      <p className="pt-0.5 text-sm">
                        <Link
                          href={`/pasti-a-tahaky/${dop.odkazMaterial.slug}${dop.odkazMaterial.kotva ? `#${dop.odkazMaterial.kotva}` : ''}`}
                          className="font-semibold text-[#0062cc] hover:underline"
                        >
                          Otevřít postup: {dop.odkazMaterial.popisek} →
                        </Link>
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <p className="border-l-[3px] border-emerald-600 bg-emerald-50/70 px-4 py-3 text-base text-emerald-950 font-medium">
              Všechny okruhy v této sadě máte zvládnuté svižně a bez nápovědy. Můžete si zkusit celý
              ostrý test v aplikaci TAU nebo další sadu s jinými čísly.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-5 pt-1">
            {souhrn.slabeGeneratory.length > 0 ? (
              <button
                type="button"
                onClick={() => spustSlabaMista(souhrn.slabeGeneratory)}
                className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-3 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer active:scale-[0.99]"
              >
                Procvičit slabá místa ({souhrn.slabeGeneratory.length})
              </button>
            ) : (
              <button
                type="button"
                onClick={jePetiminutovka ? restartujPetiminutovku : restartujDiagnostiku}
                className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-3 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer active:scale-[0.99]"
              >
                {jePetiminutovka ? 'Zkusit dnešní sadu znovu' : 'Nová diagnostika'}
              </button>
            )}
            {souhrn.slabeGeneratory.length > 0 && (
              <button
                type="button"
                onClick={jePetiminutovka ? restartujPetiminutovku : restartujDiagnostiku}
                className="text-sm font-semibold text-slate-700 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
              >
                {jePetiminutovka ? 'Zkusit dnešní sadu znovu' : 'Nová diagnostika'}
              </button>
            )}
            <Link
              href="/simulator"
              className="text-sm font-semibold text-[#0062cc] hover:underline underline-offset-4"
            >
              Simulátor přijímaček →
            </Link>
          </div>
        </section>

        {/* Rozbor jednotlivých úloh */}
        <section className="rounded-2xl border border-[#dce4ef] bg-white p-6 sm:p-8 space-y-4">
          <h3 className="text-xl font-bold text-[#0f1b2d]">Rozbor po okruzích</h3>
          <div className="divide-y divide-slate-100">
            {souhrn.polozky.map((p, idx) => {
              const st = STAV_TEXT[p.stav];
              return (
                <details
                  key={`${p.uloha.generatorId}-${p.uloha.seed}-${idx}`}
                  className="py-3.5"
                >
                  <summary className="flex flex-wrap items-baseline justify-between gap-2 cursor-pointer text-base">
                    <span className="font-semibold text-[#0f1b2d]">
                      {idx + 1}. {p.uloha.nazevOkruhu}
                    </span>
                    <span className="trenazer-cisla flex items-center gap-3 text-sm">
                      <span className="text-slate-500">{p.odpoved.casSekundy} s</span>
                      <span className={`font-semibold ${st.barva}`}>{st.text}</span>
                    </span>
                  </summary>
                  <div className="mt-3 pl-4 border-l-2 border-slate-200 space-y-2 text-base text-slate-700">
                    <p>
                      <TextSMatematikou text={p.uloha.zadani} />
                    </p>
                    <p className="font-semibold text-[#0f1b2d]">
                      Správná odpověď: {p.uloha.spravnaOdpoved}
                      {p.uloha.jednotka && !p.uloha.spravnaOdpoved.includes(p.uloha.jednotka)
                        ? ` ${p.uloha.jednotka}`
                        : ''}
                    </p>
                    <ol className="list-decimal pl-5 space-y-1.5 text-base text-slate-700">
                      {p.uloha.krokyReseni.map((k, kIdx) => (
                        <li key={kIdx}>
                          <TextSMatematikou text={k} />
                        </li>
                      ))}
                    </ol>
                  </div>
                </details>
              );
            })}
          </div>
        </section>

        {/* Ukázka anonymního záznamu chyb */}
        <details className="text-sm text-slate-600">
          <summary className="cursor-pointer font-semibold text-slate-700 hover:text-[#0f1b2d]">
            Ukázka anonymního záznamu chyb pro provozovatele (bez osobních údajů)
          </summary>
          <p className="mt-2 max-w-[65ch] text-sm leading-relaxed">
            Nikam se neodesílá. Takový anonymní souhrn by šlo agregovat po dnech a okruzích bez
            ukládání uživatelských identifikátorů.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-[#0f1b2d] p-4 text-slate-100 text-xs">
            {JSON.stringify(souhrn.anonymniSouhrn, null, 2)}
          </pre>
        </details>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Ovládací lišta: propojené segmentové přepínače místo stěny tlačítek */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Režim procvičování"
          className="inline-flex rounded-xl bg-[#e7eef8] p-1 self-start"
        >
          {(
            [
              { id: 'petiminutovka', nazev: 'Pětiminutovka' },
              { id: 'diagnostika', nazev: `Diagnostika (${diagSada.length})` },
              { id: 'volne', nazev: 'Volný trénink' },
            ] as const
          ).map((m) => {
            const aktivni = rezim === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={aktivni}
                onClick={() => setRezim(m.id)}
                className={`trenazer-prechod rounded-lg px-3.5 py-2 text-sm font-semibold cursor-pointer ${
                  aktivni
                    ? 'bg-white text-[#0f1b2d] shadow-xs'
                    : 'text-slate-600 hover:text-[#0f1b2d]'
                }`}
              >
                {m.nazev}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Výběr ročníku"
            className="inline-flex rounded-xl bg-[#e7eef8] p-1"
          >
            {ROCNIKY.map((r) => {
              const aktivni = r === rocnik;
              return (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={aktivni}
                  onClick={() => zmenRocnik(r)}
                  className={`trenazer-prechod rounded-lg px-3 py-1.5 text-sm font-semibold cursor-pointer ${
                    aktivni
                      ? 'bg-white text-[#0f1b2d] shadow-xs'
                      : 'text-slate-600 hover:text-[#0f1b2d]'
                  }`}
                >
                  {r}. ročník
                </button>
              );
            })}
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={meritCas}
              onChange={(e) => setMeritCas(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#0062cc]"
            />
            Stopky
          </label>
        </div>
      </div>

      {/* Kompaktní Sešit chyb a lokální historie */}
      <PanelHistorieTrenazeru
        predmet="matematika"
        rocnik={rocnik}
        dnes={datum ?? ''}
        onSpustitOpakovani={(okruhIds, vynechatIds) => spustSlabaMista(okruhIds, vynechatIds)}
      />

      {/* REŽIM 1: DNEŠNÍ PĚTIMINUTOVKA */}
      {rezim === 'petiminutovka' && (
        !petiSpusteno ? (
          <section className="trenazer-karta-vstup overflow-hidden rounded-2xl border border-[#dce4ef] bg-white shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)]">
            <div className="p-6 sm:p-8 space-y-6">
              <div className="border-l-[3px] border-[#0062cc] pl-4 space-y-1.5">
                <h2 className="text-xl font-bold text-[#0f1b2d]">
                  Dnešní pětiminutovka pro {rocnik}. ročník
                </h2>
                <p className="trenazer-cisla text-sm text-slate-600">
                  {ROCNIKY_POPIS[rocnik].nazev} · {POCET_PETI} úloh ·{' '}
                  {datum ? `sada ze dne ${datum}` : 'připravuji dnešní sadu…'}
                </p>
              </div>

              <ul className="max-w-[60ch] space-y-3 text-base text-[#243447] leading-relaxed list-disc pl-5">
                <li>
                  <strong className="text-[#0f1b2d]">Stejná pětice pro všechny:</strong> dnešní sada
                  má {POCET_PETI} vybraných úloh, takže si výsledek můžete porovnat se
                  spolužáky.
                </li>
                <li>
                  <strong className="text-[#0f1b2d]">Nápověda po jednom kroku:</strong> když se
                  zaseknete, odkryjete jen první krok bez prozrazení výsledku. Po chybě můžete
                  stejný typ hned zkusit znovu s jinými čísly.
                </li>
                <li>
                  <strong className="text-[#0f1b2d]">Stopky běží až po spuštění:</strong> slouží
                  jen pro orientaci v tempu a kdykoli je můžete nahoře vypnout.
                </li>
              </ul>

              <div className="flex flex-wrap items-center gap-5 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setPetiSpusteno(true)}
                  disabled={petiSada.length === 0}
                  className="trenazer-prechod rounded-xl bg-[#0062cc] disabled:opacity-60 disabled:cursor-wait px-5 py-3 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer active:scale-[0.99]"
                >
                  Spustit dnešní pětiminutovku →
                </button>
                <button
                  type="button"
                  onClick={() => setRezim('volne')}
                  className="text-sm font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
                >
                  Zkusit volný trénink bez stopek
                </button>
              </div>
            </div>
          </section>
        ) : petiSouhrn ? (
          vykresliVysledky(petiSouhrn, true)
        ) : petiOpravnaUloha ? (
          <KartaUlohy
            uloha={petiOpravnaUloha}
            procentaPostupu={((petiIndex + 1) / petiSada.length) * 100}
            horniLita="Opravný pokus s jinými čísly"
            textOdpovedi={petiOpravnyText}
            onTextChange={(v) => {
              setPetiOpravnyText(v);
              setPetiOpravnyVysl(null);
            }}
            vybranaMoznost={petiOpravnyVyber}
            onVyberChange={(idx) => {
              setPetiOpravnyVyber(idx);
              setPetiOpravnyVysl(null);
            }}
            vysledek={petiOpravnyVysl}
            pocetNapoved={0}
            zobrazVsechnyKroky={petiOpravnyVysl !== null}
            onSubmit={zkontrolujOpravnyPeti}
            primarniAkce={
              <button
                type="submit"
                className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
              >
                Zkontrolovat opravu
              </button>
            }
            vedlejsiAkce={
              <button
                type="button"
                onClick={dalsiPetiUloha}
                className="font-semibold text-[#0062cc] hover:underline underline-offset-4 cursor-pointer"
              >
                {petiIndex + 1 >= petiSada.length ? 'Zobrazit výsledek →' : 'Další úloha →'}
              </button>
            }
          />
        ) : (
          aktualniPetiUloha && (
            <KartaUlohy
              uloha={aktualniPetiUloha}
              procentaPostupu={
                ((petiIndex + (petiAktualniVysl ? 1 : 0)) / petiSada.length) * 100
              }
              horniLita={
                <span className="trenazer-cisla">
                  Úloha {petiIndex + 1} z {petiSada.length}
                  {petiSerie > 0 ? ` · Série ${petiSerie}` : ''}
                  {meritCas ? ` · ${formatCas(petiCasSek)}` : ''}
                </span>
              }
              textOdpovedi={aktualniPetiOdp.text}
              onTextChange={(v) =>
                setPetiOdpovedi((prev) =>
                  prev.map((o, i) => (i === petiIndex ? { ...o, text: v } : o)),
                )
              }
              vybranaMoznost={aktualniPetiOdp.vybranaMoznost}
              onVyberChange={(idx) =>
                setPetiOdpovedi((prev) =>
                  prev.map((o, i) => (i === petiIndex ? { ...o, vybranaMoznost: idx } : o)),
                )
              }
              vysledek={petiAktualniVysl}
              pocetNapoved={aktualniPetiOdp.pouziteNapovedy}
              zobrazVsechnyKroky={petiAktualniVysl !== null}
              zamceno={petiAktualniVysl !== null}
              onSubmit={zkontrolujPeti}
              primarniAkce={
                petiAktualniVysl ? (
                  <button
                    type="button"
                    onClick={dalsiPetiUloha}
                    className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                  >
                    {petiIndex + 1 >= petiSada.length
                      ? 'Zobrazit vyhodnocení →'
                      : 'Další úloha →'}
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                  >
                    Zkontrolovat
                  </button>
                )
              }
              vedlejsiAkce={
                petiAktualniVysl ? (
                  !petiAktualniVysl.spravne && (
                    <button
                      type="button"
                      onClick={spustOpravnyPokusPeti}
                      className="font-semibold text-amber-800 hover:text-amber-950 underline underline-offset-4 cursor-pointer"
                    >
                      Zkusit tento typ znovu (jiná čísla)
                    </button>
                  )
                ) : (
                  aktualniPetiOdp.pouziteNapovedy <
                    aktualniPetiUloha.krokyReseni.length - 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPetiOdpovedi((prev) =>
                          prev.map((o, i) =>
                            i === petiIndex
                              ? { ...o, pouziteNapovedy: o.pouziteNapovedy + 1 }
                              : o,
                          ),
                        )
                      }
                      className="font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
                    >
                      Nápověda ({aktualniPetiOdp.pouziteNapovedy + 1}. krok)
                    </button>
                  )
                )
              }
            />
          )
        )
      )}

      {/* REŽIM 2: DIAGNOSTICKÝ TEST */}
      {rezim === 'diagnostika' && (
        !diagSpusteno ? (
          <section className="trenazer-karta-vstup overflow-hidden rounded-2xl border border-[#dce4ef] bg-white shadow-[0_10px_30px_-18px_rgba(15,27,45,0.18)]">
            <div className="p-6 sm:p-8 space-y-6">
              <div className="border-l-[3px] border-amber-500 pl-4 space-y-1.5">
                <h2 className="text-xl font-bold text-[#0f1b2d]">
                  Krátká diagnostika pro {rocnik}. ročník
                </h2>
                <p className="trenazer-cisla text-sm text-slate-600">
                  {ROCNIKY_POPIS[rocnik].nazev} · {diagSada.length} okruhů · přibližně{' '}
                  {diagSada.length * 2} minut
                </p>
              </div>

              <ul className="max-w-[60ch] space-y-3 text-base text-[#243447] leading-relaxed list-disc pl-5">
                <li>
                  <strong className="text-[#0f1b2d]">Bez nápovědy a průběžného vyhodnocení:</strong>{' '}
                  odpovědi i rozbor uvidíte až po odevzdání, stejně jako u ostrého testu.
                </li>
                <li>
                  <strong className="text-[#0f1b2d]">Volné přeskakování:</strong> mezi úlohami se
                  můžete libovolně vracet. Stopky měří čas pro každý okruh zvlášť až po spuštění.
                </li>
                <li>
                  <strong className="text-[#0f1b2d]">Výsledek s plánem tréninku:</strong> na konci
                  dostanete tři hlavní priority podle váhy v JPZ a jedním klikem spustíte cvičení
                  slabých míst.
                </li>
              </ul>

              <p className="max-w-[62ch] text-sm text-slate-600 leading-relaxed">
                <strong className="text-[#0f1b2d]">Zahrnuté okruhy:</strong>{' '}
                {diagSada.map((u) => u.nazevOkruhu).join(' · ')}.
              </p>

              <div className="flex flex-wrap items-center gap-5 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setDiagSpusteno(true)}
                  className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-3 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer active:scale-[0.99]"
                >
                  Spustit diagnostiku ({diagSada.length} úloh) →
                </button>
                <button
                  type="button"
                  onClick={() => setRezim('petiminutovka')}
                  className="text-sm font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
                >
                  Zpět na pětiminutovku
                </button>
              </div>
            </div>
          </section>
        ) : diagSouhrn ? (
          vykresliVysledky(diagSouhrn, false)
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex flex-wrap gap-1.5"
                aria-label="Přepínač úloh v diagnostice"
              >
                {diagSada.map((u, idx) => {
                  const odp = diagOdpovedi[idx];
                  const vyplneno =
                    u.typ === 'vyber'
                      ? odp.vybranaMoznost !== null
                      : odp.text.trim().length > 0;
                  const aktivni = idx === diagIndex;
                  return (
                    <button
                      key={`${u.generatorId}-${idx}`}
                      type="button"
                      onClick={() => setDiagIndex(idx)}
                      className={`trenazer-prechod trenazer-cisla h-9 w-9 rounded-lg border text-sm font-semibold cursor-pointer ${
                        aktivni
                          ? 'border-[#0062cc] bg-[#0062cc] text-white'
                          : vyplneno
                            ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                            : 'border-[#dce4ef] bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              {meritCas && (
                <span className="trenazer-cisla text-sm font-medium text-slate-600">
                  Čas {formatCas(diagCasSek)}
                </span>
              )}
            </div>

            {aktualniDiagUloha && (
              <KartaUlohy
                uloha={aktualniDiagUloha}
                procentaPostupu={((diagIndex + 1) / diagSada.length) * 100}
                horniLita={`Diagnostická úloha ${diagIndex + 1} z ${diagSada.length}`}
                textOdpovedi={aktualniDiagOdp.text}
                onTextChange={(v) =>
                  setDiagOdpovedi((prev) =>
                    prev.map((o, i) => (i === diagIndex ? { ...o, text: v } : o)),
                  )
                }
                vybranaMoznost={aktualniDiagOdp.vybranaMoznost}
                onVyberChange={(idx) =>
                  setDiagOdpovedi((prev) =>
                    prev.map((o, i) => (i === diagIndex ? { ...o, vybranaMoznost: idx } : o)),
                  )
                }
                vysledek={null}
                pocetNapoved={0}
                zobrazVsechnyKroky={false}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (diagIndex + 1 < diagSada.length) {
                    setDiagIndex((i) => i + 1);
                  } else {
                    odevzdejDiagnostiku();
                  }
                }}
                primarniAkce={
                  diagIndex + 1 < diagSada.length ? (
                    <button
                      type="submit"
                      className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                    >
                      Další úloha →
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="trenazer-prechod rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                    >
                      Vyhodnotit diagnostiku
                    </button>
                  )
                }
                vedlejsiAkce={
                  <>
                    {diagIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => setDiagIndex((i) => i - 1)}
                        className="font-semibold text-slate-600 hover:text-[#0f1b2d] cursor-pointer"
                      >
                        ← Předchozí
                      </button>
                    )}
                    {diagIndex + 1 < diagSada.length && (
                      <button
                        type="button"
                        onClick={odevzdejDiagnostiku}
                        className="font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
                      >
                        Ukončit a vyhodnotit
                      </button>
                    )}
                  </>
                }
              />
            )}
          </div>
        )
      )}

      {/* REŽIM 3: VOLNÉ PROCVIČOVÁNÍ */}
      {rezim === 'volne' && (
        <div className="space-y-4">
          {volnaFronta ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-l-[3px] border-[#0062cc] bg-white px-4 py-3 text-sm text-[#0f1b2d]">
              <span>
                <strong>Cílený trénink slabých míst:</strong> úloha {volnaFrontaIdx + 1} z{' '}
                {volnaFronta.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setVolnaFronta(null);
                  resetVolne();
                }}
                className="font-semibold text-[#0062cc] hover:underline cursor-pointer"
              >
                Všechny okruhy
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <label htmlFor="vyber-okruhu" className="text-sm font-semibold text-slate-700 shrink-0">
                  Okruh:
                </label>
                <select
                  id="vyber-okruhu"
                  value={aktivniVolnyGenId}
                  onChange={(e) => {
                    setVolnyGenId(e.target.value);
                    setVolnySeed((s) => s + 1);
                    resetVolne();
                  }}
                  className="trenazer-prechod w-full sm:w-auto min-w-[240px] rounded-xl border border-[#cfd9e6] bg-white px-3.5 py-2 text-sm font-semibold text-[#0f1b2d] focus:border-[#0062cc] focus:outline-none"
                >
                  {generatory.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nazevOkruhu}
                    </option>
                  ))}
                </select>
              </div>
              <p className="trenazer-cisla text-sm text-slate-600">
                V této relaci:{' '}
                <strong className="text-[#0f1b2d]">
                  {volnaStatistika.spravne} / {volnaStatistika.celkem}
                </strong>
              </p>
            </div>
          )}

          <KartaUlohy
            uloha={volnaUloha}
            horniLita={ROCNIKY_POPIS[volnaUloha.rocnik].nazev}
            textOdpovedi={volnyText}
            onTextChange={(v) => {
              setVolnyText(v);
              setVolnyVysl(null);
            }}
            vybranaMoznost={volnyVyber}
            onVyberChange={(idx) => {
              setVolnyVyber(idx);
              setVolnyVysl(null);
            }}
            vysledek={volnyVysl}
            pocetNapoved={volneNapovedy}
            zobrazVsechnyKroky={volnyVysl !== null}
            onSubmit={zkontrolujVolne}
            primarniAkce={
              volnyVysl ? (
                <button
                  type="button"
                  onClick={volnyVysl.spravne ? dalsiVolnaUloha : opravnyPokusVolne}
                  className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                >
                  {volnyVysl.spravne
                    ? volnaFronta
                      ? 'Další slabé místo →'
                      : 'Další okruh →'
                    : 'Zkusit znovu s jinými čísly'}
                </button>
              ) : (
                <button
                  type="submit"
                  className="trenazer-prechod rounded-xl bg-[#0062cc] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#004fa8] cursor-pointer"
                >
                  Zkontrolovat
                </button>
              )
            }
            vedlejsiAkce={
              <>
                {!volnyVysl && volneNapovedy < volnaUloha.krokyReseni.length - 1 && (
                  <button
                    type="button"
                    onClick={() => setVolneNapovedy((n) => n + 1)}
                    className="font-semibold text-slate-600 hover:text-[#0f1b2d] underline underline-offset-4 cursor-pointer"
                  >
                    Nápověda ({volneNapovedy + 1}. krok)
                  </button>
                )}
                <button
                  type="button"
                  onClick={opravnyPokusVolne}
                  className="font-semibold text-slate-600 hover:text-[#0f1b2d] cursor-pointer"
                >
                  Nová čísla
                </button>
                <button
                  type="button"
                  onClick={dalsiVolnaUloha}
                  className="font-semibold text-slate-600 hover:text-[#0f1b2d] cursor-pointer"
                >
                  Další okruh →
                </button>
              </>
            }
          />
        </div>
      )}

      {/* Klidná informační poznámka dole bez vnořených boxů */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-200/80 pt-5 text-sm text-slate-600">
        <p className="max-w-[58ch]">
          Bez registrace. Zadání, náčrtky i postupy vznikají přímo v prohlížeči.
        </p>
        <div className="flex flex-wrap gap-5 shrink-0 font-semibold">
          <Link href="/pasti-a-tahaky" className="text-[#0062cc] hover:underline">
            Pasti a taháky →
          </Link>
          <Link href="/simulator" className="text-[#0062cc] hover:underline">
            Simulátor přijímaček →
          </Link>
          <a
            href="https://tau.cermat.cz/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0062cc] hover:underline"
          >
            Aplikace TAU →
          </a>
        </div>
      </div>
    </div>
  );
}
