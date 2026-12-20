/**
 * Sezónní upozornění na titulce a na /prijimacky-2027 (#651).
 *
 * Termíny i viditelnost se berou z kalendáře MŠMT v src/data/admissions-2027.json podle id událostí,
 * nic se nepíše napevno. Stránky se obnovují denně (revalidate), takže upozornění samo zmizí, když
 * jeho termíny skončí.
 */

export type Udalost = { id: string; date: string; start: string; end?: string | null };
export type Kalendar = { groups: { id: string; events: Udalost[] }[] };

function udalost(kalendar: Kalendar, id: string): Udalost | undefined {
  for (const skupina of kalendar.groups) {
    const nalez = skupina.events.find((e) => e.id === id);
    if (nalez) return nalez;
  }
  return undefined;
}

function konec(u: Udalost): string {
  return u.end ?? u.start;
}

/** Termín události pro text: bez dne v týdnu a vždy s rokem („15.–31. ledna 2027“). */
export function terminUdalosti(u: Udalost): string {
  const zaklad = u.date.split(' · ')[0].trim();
  return /\d{4}$/.test(zaklad) ? zaklad : `${zaklad} ${u.start.slice(0, 4)}`;
}

export type TalentoveZkousky = {
  /** Konzervatoře: od konce přihlášek do konce náhradního termínu zkoušek. */
  konzervatore: { zkousky: string; nahradni: string; vysledky: string } | null;
  /** Ostatní střední školy s talentovou zkouškou: do konce náhradního termínu školních zkoušek. */
  ostatni: { kriteria: string; prihlasky: string; zkousky: string; nahradni: string } | null;
};

/**
 * Upozornění na talentové zkoušky na titulce. Část o konzervatořích se ukazuje po skončení přihlášek
 * na konzervatoře do konce jejich náhradního termínu zkoušek, část o ostatních školách do konce
 * náhradního termínu školních a talentových zkoušek. Když neplatí ani jedna, vrací null.
 */
export function talentoveZkousky(kalendar: Kalendar, dnes: string): TalentoveZkousky | null {
  const konPrihlasky = udalost(kalendar, 'kon-prihlasky');
  const konZkousky = udalost(kalendar, 'kon-zkousky');
  const konNahradni = udalost(kalendar, 'kon-nahradni');
  const konVysledky = udalost(kalendar, 'kon-vysledky');
  const ssKriteria = udalost(kalendar, 'ss-kriteria');
  const ssPrihlasky = udalost(kalendar, 'ss-prihlasky');
  const ssSkolni = udalost(kalendar, 'ss-skolni');
  const ssNahradni = udalost(kalendar, 'ss-skolni-nahradni');

  const konzervatore =
    konPrihlasky && konZkousky && konNahradni && konVysledky
    && dnes > konec(konPrihlasky) && dnes <= konec(konNahradni)
      ? {
          zkousky: terminUdalosti(konZkousky),
          nahradni: terminUdalosti(konNahradni),
          vysledky: terminUdalosti(konVysledky),
        }
      : null;

  const ostatni =
    ssKriteria && ssPrihlasky && ssSkolni && ssNahradni && dnes <= konec(ssNahradni)
      ? {
          kriteria: terminUdalosti(ssKriteria),
          prihlasky: terminUdalosti(ssPrihlasky),
          zkousky: terminUdalosti(ssSkolni),
          nahradni: terminUdalosti(ssNahradni),
        }
      : null;

  if (!konzervatore && !ostatni) return null;
  return { konzervatore, ostatni };
}

/** Věta o přihláškách na titulce: po skončení přihlášek na konzervatoře už k nim nevyzývá. */
export function vetaPrihlasky(kalendar: Kalendar, dnes: string): string | null {
  const ss = udalost(kalendar, 'ss-prihlasky');
  const kon = udalost(kalendar, 'kon-prihlasky');
  if (!ss || !kon) return null;
  const vetaSs = dnes <= konec(ss)
    ? `Přihlášky na SŠ: ${terminUdalosti(ss)}.`
    : `Přihlášky na SŠ se podávaly ${terminUdalosti(ss)}.`;
  let vetaKon: string;
  if (dnes < kon.start) vetaKon = `Konzervatoře už ${terminUdalosti(kon)}.`;
  else if (dnes <= konec(kon)) vetaKon = `Přihlášky na konzervatoře právě běží (${terminUdalosti(kon)}).`;
  else vetaKon = `Přihlášky na konzervatoře už skončily (${terminUdalosti(kon)}).`;
  return `${vetaSs} ${vetaKon}`;
}

/** Nadpis upozornění pro konzervatoře na /prijimacky-2027 podle toho, co právě probíhá. */
export function nadpisKonzervatore(kalendar: Kalendar, dnes: string): string | null {
  const prihlasky = udalost(kalendar, 'kon-prihlasky');
  const zkousky = udalost(kalendar, 'kon-zkousky');
  const nahradni = udalost(kalendar, 'kon-nahradni');
  const vysledky = udalost(kalendar, 'kon-vysledky');
  if (!prihlasky || !zkousky || !nahradni || !vysledky) return null;
  if (dnes <= konec(prihlasky)) return `Konzervatoř? Přihlášku podej ${terminUdalosti(prihlasky)}.`;
  if (dnes <= konec(nahradni)) {
    return `Konzervatoř? Přihlášky skončily, talentové zkoušky jsou ${terminUdalosti(zkousky)}.`;
  }
  if (dnes < vysledky.start) return `Konzervatoře zveřejní výsledky prvního kola ${terminUdalosti(vysledky)}.`;
  return `Konzervatoře zveřejnily výsledky prvního kola ${terminUdalosti(vysledky)}.`;
}

/** Text o konzervatořích pod nadpisem; mezi koncem přihlášek a koncem náhradního termínu vysvětlí zkoušky. */
export function textKonzervatore(kalendar: Kalendar, dnes: string): string | null {
  const prihlasky = udalost(kalendar, 'kon-prihlasky');
  const nahradni = udalost(kalendar, 'kon-nahradni');
  const vysledky = udalost(kalendar, 'kon-vysledky');
  if (!prihlasky || !nahradni || !vysledky) return null;
  if (dnes <= konec(prihlasky) || dnes > konec(nahradni)) return null;
  return `Talentová zkouška, tedy zkouška nadání, kterou konzervatoř koná místo jednotné přijímací zkoušky: náhradní termín ${terminUdalosti(nahradni)}, výsledky ${terminUdalosti(vysledky)}. Přihlášky se podávaly ${terminUdalosti(prihlasky)}.`;
}

/**
 * Zobrazený název a poznámka události v kalendáři. Po skončení přihlášek na konzervatoře se výzva
 * „Podej přihlášky“ změní na oznámení, že přihlášky skončily; ostatní události zůstávají beze změny.
 */
export function zobrazeniUdalosti(u: { id: string; title: string; note: string }, kalendar: Kalendar, dnes: string): { title: string; note: string } {
  const prihlasky = udalost(kalendar, 'kon-prihlasky');
  if (u.id === 'kon-prihlasky' && prihlasky && dnes > konec(prihlasky)) {
    return { title: 'Přihlášky na konzervatoře skončily', note: 'Samostatný podzimní termín pro nástup v nadcházejícím školním roce už proběhl.' };
  }
  return { title: u.title, note: u.note };
}

/** Úvod skupiny konzervatoří: po skončení přihlášek bez výzvy, aby nic nevyzývalo k podání přihlášky. */
export function uvodSkupiny(skupinaId: string, uvod: string, kalendar: Kalendar, dnes: string): string {
  const prihlasky = udalost(kalendar, 'kon-prihlasky');
  if (skupinaId === 'konzervatore' && prihlasky && dnes > konec(prihlasky)) {
    const nahradni = udalost(kalendar, 'kon-nahradni');
    const vysledky = udalost(kalendar, 'kon-vysledky');
    const zaklad = `Přihlášky se podávaly ${terminUdalosti(prihlasky)}.`;
    if (nahradni && dnes <= konec(nahradni)) return `${zaklad} Teď následují talentové zkoušky a výsledky prvního kola.`;
    if (vysledky && dnes < vysledky.start) return `${zaklad} Talentové zkoušky proběhly, výsledky prvního kola se zveřejní ${terminUdalosti(vysledky)}.`;
    if (vysledky) return `${zaklad} Talentové zkoušky proběhly a výsledky prvního kola jsou zveřejněné.`;
    return zaklad;
  }
  return uvod;
}

/** Probíhá ještě sezóna veletrhů, tedy končí některá potvrzená akce dnes nebo později? */
export function veletrhyProbihaji(akce: { start: string | null; end?: string | null }[], dnes: string): boolean {
  return akce.some((a) => {
    const posledniDen = a.end || a.start;
    return posledniDen !== null && posledniDen >= dnes;
  });
}
