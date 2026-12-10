/**
 * 12 autorských parametrických generátorů matematických úloh k jednotné zkoušce
 * (4 pro 5. ročník, 4 pro 7. ročník, 4 pro 9. ročník).
 *
 * Hlavní výrazy zadání (`vyrazZadani`) jsou v čistém LaTeXu pro KaTeX; texty
 * zadání a kroky řešení používají inline matematiku `$...$` pro zlomky, rovnice
 * a mocniny v české učebnicové sazbě.
 */

import {
  latexCislo,
  latexKvadraticky,
  latexLinearni,
  latexZlomek,
} from './latex';
import { formatCislo, sklonuj, vytvorRng, type Rng } from './rng';
import type { GeneratorDefinice, Rocnik, Uloha } from './typy';
import {
  formatZlomek,
  nsd,
  odectiZlomky,
  sectiZlomky,
  vydelZlomky,
  vynasobZlomky,
  zkratZlomek,
} from './vyhodnoceni';

function sestrojVyber(
  rng: Rng,
  spravna: string,
  distraktory: string[],
  zalozni: () => string,
): { moznosti: string[]; spravnyIndex: number } {
  const unikatni = new Set<string>([spravna]);
  const vybrane: string[] = [spravna];
  for (const d of distraktory) {
    if (vybrane.length >= 4) break;
    if (d && !unikatni.has(d)) {
      unikatni.add(d);
      vybrane.push(d);
    }
  }
  let pokus = 0;
  while (vybrane.length < 4 && pokus < 50) {
    const z = zalozni();
    if (z && !unikatni.has(z)) {
      unikatni.add(z);
      vybrane.push(z);
    }
    pokus++;
  }
  const zamichane = rng.zamichej(vybrane);
  return { moznosti: zamichane, spravnyIndex: zamichane.indexOf(spravna) };
}

function formatLinearniVyraz(a: number, b: number, p: string): string {
  const casti: string[] = [];
  if (a !== 0) {
    if (a === 1) casti.push(p);
    else if (a === -1) casti.push(`−${p}`);
    else casti.push(`${formatCislo(a)}${p}`);
  }
  if (b !== 0) {
    if (casti.length === 0) {
      casti.push(formatCislo(b));
    } else if (b > 0) {
      casti.push(`+ ${formatCislo(b)}`);
    } else {
      casti.push(`− ${formatCislo(-b)}`);
    }
  }
  return casti.length ? casti.join(' ') : '0';
}

function formatKvadratickyVyraz(a: number, b: number, c: number, p: string): string {
  const casti: string[] = [];
  if (a !== 0) {
    if (a === 1) casti.push(`${p}²`);
    else if (a === -1) casti.push(`−${p}²`);
    else casti.push(`${formatCislo(a)}${p}²`);
  }
  if (b !== 0) {
    if (casti.length === 0) {
      if (b === 1) casti.push(p);
      else if (b === -1) casti.push(`−${p}`);
      else casti.push(`${formatCislo(b)}${p}`);
    } else if (b === 1) {
      casti.push(`+ ${p}`);
    } else if (b === -1) {
      casti.push(`− ${p}`);
    } else if (b > 0) {
      casti.push(`+ ${formatCislo(b)}${p}`);
    } else {
      casti.push(`− ${formatCislo(-b)}${p}`);
    }
  }
  if (c !== 0) {
    if (casti.length === 0) casti.push(formatCislo(c));
    else if (c > 0) casti.push(`+ ${formatCislo(c)}`);
    else casti.push(`− ${formatCislo(-c)}`);
  }
  return casti.length ? casti.join(' ') : '0';
}

// ============================================================================
// 5. ROČNÍK (osmiletá gymnázia)
// ============================================================================

const m5PoradiOperaci: GeneratorDefinice = {
  id: 'm5-poradi-operaci',
  rocnik: 5,
  okruh: 'pocetni-operace',
  nazevOkruhu: 'Pořadí početních operací',
  typ: 'cislo',
  vahaVTestu: '3–5 bodů v JPZ',
  prioritaDoporuceni: 5,
  doporucenyCasSek: 90,
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const b = rng.cele(3, 9);
    const c = rng.cele(4, 12);
    const d = rng.cele(2, 8);
    const e = rng.cele(2, 6);
    const podil = rng.cele(3, 12);
    const delenec = e * podil;
    const soucin = b * (c + d);
    const a = soucin + rng.cele(10, 45);
    const vysledek = a - soucin + podil;

    return {
      generatorId: this.id,
      seed,
      rocnik: 5,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: 'Vypočítejte hodnotu číselného výrazu:',
      vyrazZadani: `${a} - ${b} \\cdot (${c} + ${d}) + ${delenec} : ${e}`,
      spravnaOdpoved: formatCislo(vysledek),
      napovedaVstupu: 'Zadejte celé číslo.',
      krokyReseni: [
        `Nejdříve vypočítáme závorku: $${c} + ${d} = ${c + d}$.`,
        `Potom násobení a dělení: $${b} \\cdot ${c + d} = ${soucin}$ a $${delenec} : ${e} = ${podil}$.`,
        `Nakonec sčítáme a odčítáme zleva doprava: $${a} - ${soucin} + ${podil} = ${a - soucin} + ${podil} = ${vysledek}$.`,
      ],
    };
  },
};

const m5PrevodyJednotek: GeneratorDefinice = {
  id: 'm5-prevody-jednotek',
  rocnik: 5,
  okruh: 'prevody-jednotek',
  nazevOkruhu: 'Převody jednotek',
  typ: 'cislo',
  vahaVTestu: '2–4 body v JPZ',
  prioritaDoporuceni: 4,
  doporucenyCasSek: 75,
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const varianta = rng.cele(0, 2);

    if (varianta === 0) {
      const kmDesetiny = rng.cele(12, 65);
      const km = kmDesetiny / 10;
      const mPridano = rng.cele(2, 18) * 50;
      const vysledek = kmDesetiny * 100 + mPridano;
      return {
        generatorId: this.id,
        seed,
        rocnik: 5,
        okruh: this.okruh,
        nazevOkruhu: this.nazevOkruhu,
        typ: 'cislo',
        zadani: 'Převeďte na metry a vypočítejte výsledek:',
        vyrazZadani: `${latexCislo(km)}\\text{ km} + ${latexCislo(mPridano)}\\text{ m} = \\;?\\;\\text{m}`,
        jednotka: 'm',
        spravnaOdpoved: formatCislo(vysledek),
        napovedaVstupu: 'Zadejte počet metrů (jen číslo nebo s jednotkou m).',
        krokyReseni: [
          `$1\\text{ km} = 1\\,000\\text{ m}$, takže $${latexCislo(km)}\\text{ km} = ${latexCislo(kmDesetiny * 100)}\\text{ m}$.`,
          `Přičteme zbytek: $${latexCislo(kmDesetiny * 100)} + ${latexCislo(mPridano)} = ${latexCislo(vysledek)}\\text{ m}$.`,
        ],
      };
    }

    if (varianta === 1) {
      const tunyDesetiny = rng.cele(15, 55);
      const tuny = tunyDesetiny / 10;
      const kgOdecet = rng.cele(3, 12) * 50;
      const vysledek = tunyDesetiny * 100 - kgOdecet;
      return {
        generatorId: this.id,
        seed,
        rocnik: 5,
        okruh: this.okruh,
        nazevOkruhu: this.nazevOkruhu,
        typ: 'cislo',
        zadani: 'Převeďte na kilogramy a vypočítejte rozdíl:',
        vyrazZadani: `${latexCislo(tuny)}\\text{ t} - ${latexCislo(kgOdecet)}\\text{ kg} = \\;?\\;\\text{kg}`,
        jednotka: 'kg',
        spravnaOdpoved: formatCislo(vysledek),
        napovedaVstupu: 'Zadejte počet kilogramů.',
        krokyReseni: [
          `$1\\text{ t} = 1\\,000\\text{ kg}$, takže $${latexCislo(tuny)}\\text{ t} = ${latexCislo(tunyDesetiny * 100)}\\text{ kg}$.`,
          `Odečteme: $${latexCislo(tunyDesetiny * 100)} - ${latexCislo(kgOdecet)} = ${latexCislo(vysledek)}\\text{ kg}$.`,
        ],
      };
    }

    const hod = rng.cele(2, 5);
    const min = rng.cele(10, 50);
    const vysledek = hod * 60 + min;
    return {
      generatorId: this.id,
      seed,
      rocnik: 5,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: 'Vyjádřete časový údaj v minutách:',
      vyrazZadani: `${hod}\\text{ h } ${min}\\text{ min} = \\;?\\;\\text{min}`,
      jednotka: 'min',
      spravnaOdpoved: formatCislo(vysledek),
      napovedaVstupu: 'Zadejte počet minut.',
      krokyReseni: [
        `$1\\text{ hodina} = 60\\text{ min}$, proto $${hod}\\text{ h} = ${hod} \\cdot 60 = ${hod * 60}\\text{ min}$.`,
        `Přičteme zbývající minuty: $${hod * 60} + ${min} = ${vysledek}\\text{ min}$.`,
      ],
    };
  },
};

const m5ZlomekZCelku: GeneratorDefinice = {
  id: 'm5-zlomek-z-celku',
  rocnik: 5,
  okruh: 'zlomky-cast-celku',
  nazevOkruhu: 'Zlomek jako část celku',
  typ: 'cislo',
  vahaVTestu: '3–4 body v JPZ',
  prioritaDoporuceni: 4,
  doporucenyCasSek: 90,
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const jmenovatel = rng.vyber([4, 5, 6, 8, 9]);
    // Zlomek v zadání je v základním tvaru jako v testech CERMAT (žádné 2/8 ani 6/9).
    const nesoudelne = Array.from({ length: jmenovatel - 2 }, (_, i) => i + 2).filter(
      (c) => nsd(c, jmenovatel) === 1,
    );
    const citatel = rng.vyber(nesoudelne);
    const dil = rng.cele(4, 15);
    const celek = jmenovatel * dil;
    const precteno = citatel * dil;
    const zbyva = celek - precteno;
    const zlomekTex = `\\frac{${citatel}}{${jmenovatel}}`;
    const pribehy = [
      {
        text: `Kniha má celkem ${celek} stran. Petra z ní už přečetla $${zlomekTex}$. Kolik stran jí ještě zbývá přečíst?`,
        jednotka: sklonuj(zbyva, 'strana', 'strany', 'stran'),
        popisCasti: 'přečtených stran',
      },
      {
        text: `Na táborové trase dlouhé ${celek} km ušla skupina zatím $${zlomekTex}$ celé délky. Kolik kilometrů zbývá do cíle?`,
        jednotka: 'km',
        popisCasti: 'ujitých kilometrů',
      },
      {
        text: `V bedně bylo ${celek} jablek. Na koláče se spotřebovalo $${zlomekTex}$ z nich. Kolik jablek v bedně zůstalo?`,
        jednotka: sklonuj(zbyva, 'jablko', 'jablka', 'jablek'),
        popisCasti: 'spotřebovaných jablek',
      },
    ];
    const pribeh = rng.vyber(pribehy);

    return {
      generatorId: this.id,
      seed,
      rocnik: 5,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: pribeh.text,
      jednotka: pribeh.jednotka,
      spravnaOdpoved: formatCislo(zbyva),
      napovedaVstupu: 'Zadejte číslo.',
      krokyReseni: [
        `Jedna část ($\\frac{1}{${jmenovatel}}$) celku je $${celek} : ${jmenovatel} = ${dil}$.`,
        `Z toho $${zlomekTex}$ (${pribeh.popisCasti}) je $${citatel} \\cdot ${dil} = ${precteno}$.`,
        `Zbývá tedy $${celek} - ${precteno} = ${zbyva}$.`,
      ],
    };
  },
};

const m5SlovniDvoukrok: GeneratorDefinice = {
  id: 'm5-slovni-dvoukrok',
  rocnik: 5,
  okruh: 'slovni-ulohy',
  nazevOkruhu: 'Dvoukroková slovní úloha',
  typ: 'vyber',
  vahaVTestu: '4–6 bodů v JPZ',
  prioritaDoporuceni: 5,
  doporucenyCasSek: 110,
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const kusyA = rng.cele(3, 7);
    const cenaA = rng.cele(18, 45);
    const kusyB = rng.cele(2, 5);
    const cenaB = rng.cele(25, 65);
    const utrata = kusyA * cenaA + kusyB * cenaB;
    const platba = Math.ceil((utrata + 30) / 100) * 100;
    const zbytek = platba - utrata;

    const spravna = `${formatCislo(zbytek)} Kč`;
    const distraktory = [
      `${formatCislo(utrata)} Kč`,
      `${formatCislo(Math.max(5, platba - kusyA * cenaA - cenaB))} Kč`,
      `${formatCislo(zbytek + cenaB)} Kč`,
      `${formatCislo(Math.max(5, zbytek - 10))} Kč`,
    ];
    let posun = 15;
    const { moznosti, spravnyIndex } = sestrojVyber(rng, spravna, distraktory, () => {
      posun += 10;
      return `${formatCislo(zbytek + posun)} Kč`;
    });

    const slovoSesit = sklonuj(kusyA, 'sešit', 'sešity', 'sešitů');
    const slovoFix = sklonuj(kusyB, 'fix', 'fixy', 'fixů');

    return {
      generatorId: this.id,
      seed,
      rocnik: 5,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'vyber',
      zadani: `Lukáš koupil ${kusyA} ${slovoSesit} po ${cenaA} Kč a ${kusyB} ${slovoFix} po ${cenaB} Kč. Zaplatil bankovkou ${formatCislo(platba)} Kč. Kolik korun mu pokladní vrátila?`,
      spravnaOdpoved: spravna,
      moznosti,
      spravnyIndex,
      krokyReseni: [
        `Za ${sklonuj(kusyA, 'sešit', 'sešity', 'sešity')}: $${kusyA} \\cdot ${cenaA} = ${kusyA * cenaA}\\text{ Kč}$.`,
        `Za ${sklonuj(kusyB, 'fix', 'fixy', 'fixy')}: $${kusyB} \\cdot ${cenaB} = ${kusyB * cenaB}\\text{ Kč}$.`,
        `Celý nákup stál $${kusyA * cenaA} + ${kusyB * cenaB} = ${utrata}\\text{ Kč}$.`,
        `Pokladní vrátila $${latexCislo(platba)} - ${utrata} = ${zbytek}\\text{ Kč}$.`,
      ],
    };
  },
};

// ============================================================================
// 7. ROČNÍK (šestiletá gymnázia)
// ============================================================================

const m7ZlomkyVypocet: GeneratorDefinice = {
  id: 'm7-zlomky-vypocet',
  rocnik: 7,
  okruh: 'zlomky-vypocet',
  nazevOkruhu: 'Počítání se zlomky',
  typ: 'cislo',
  vahaVTestu: '4–5 bodů v JPZ',
  prioritaDoporuceni: 5,
  doporucenyCasSek: 100,
  odkazMaterial: {
    slug: 'tahak-matematika',
    kotva: '1-pocetni-operace-a-zlomky',
    popisek: 'Tahák: Početní operace a zlomky',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const dvojiceJmen: readonly [number, number][] = [
      [2, 3],
      [2, 5],
      [3, 4],
      [3, 5],
      [4, 6],
      [4, 8],
      [5, 6],
    ];
    const [j1, j2] = rng.vyber(dvojiceJmen);
    const c1 = rng.cele(1, j1 - 1);
    const c2 = rng.cele(1, j2 - 1);
    const c3 = rng.cele(2, 5);
    const j3 = rng.vyber([3, 4, 5, 6]);

    const z1 = zkratZlomek(c1, j1);
    const z2 = zkratZlomek(c2, j2);
    const z3 = zkratZlomek(c3, j3);
    const soucet = sectiZlomky(z1, z2);
    const vysledek = vynasobZlomky(soucet, z3);

    return {
      generatorId: this.id,
      seed,
      rocnik: 7,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: 'Vypočítejte a zapište výsledek jako zlomek v základním tvaru (nebo desetinné číslo):',
      vyrazZadani: `\\left(${latexZlomek(z1)} + ${latexZlomek(z2)}\\right) \\cdot ${latexZlomek(z3)}`,
      spravnaOdpoved: formatZlomek(vysledek),
      napovedaVstupu: 'Zlomek zapište s lomítkem, např. 5/6 nebo 1 1/2.',
      krokyReseni: [
        `Sečteme zlomky v závorce převedením na společného jmenovatele: $${latexZlomek(z1)} + ${latexZlomek(z2)} = ${latexZlomek(soucet)}$.`,
        `Výsledek závorky vynásobíme třetím zlomkem: $${latexZlomek(soucet)} \\cdot ${latexZlomek(z3)} = ${latexZlomek(vysledek)}$.`,
      ],
    };
  },
};

const m7ProcentaZaklad: GeneratorDefinice = {
  id: 'm7-procenta-zaklad',
  rocnik: 7,
  okruh: 'procenta-zaklad',
  nazevOkruhu: 'Procenta a původní cena',
  typ: 'cislo',
  vahaVTestu: '3–5 bodů v JPZ',
  prioritaDoporuceni: 5,
  doporucenyCasSek: 100,
  odkazMaterial: {
    slug: 'tahak-matematika',
    kotva: '4-procenta',
    popisek: 'Tahák: Procenta',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const sleva = rng.vyber([15, 20, 25, 30, 40]);
    const jednoProcento = rng.cele(6, 35);
    const puvodni = jednoProcento * 100;
    const zbytekProc = 100 - sleva;
    const poSleve = jednoProcento * zbytekProc;

    return {
      generatorId: this.id,
      seed,
      rocnik: 7,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: `Batoh po slevě ${sleva} % stojí ${formatCislo(poSleve)} Kč. Jaká byla jeho původní cena před slevou?`,
      jednotka: 'Kč',
      spravnaOdpoved: formatCislo(puvodni),
      napovedaVstupu: 'Zadejte cenu v korunách.',
      krokyReseni: [
        `Původní cena je $100\\,\\%$. Po slevě $${sleva}\\,\\%$ platíme $100\\,\\% - ${sleva}\\,\\% = ${zbytekProc}\\,\\%$.`,
        `$1\\,\\%$ původní ceny je $${latexCislo(poSleve)} : ${zbytekProc} = ${jednoProcento}\\text{ Kč}$.`,
        `Původní cena ($100\\,\\%$) byla $${jednoProcento} \\cdot 100 = ${latexCislo(puvodni)}\\text{ Kč}$.`,
      ],
    };
  },
};

const m7NeprimaUmernost: GeneratorDefinice = {
  id: 'm7-neprima-umernost',
  rocnik: 7,
  okruh: 'neprima-umernost',
  nazevOkruhu: 'Nepřímá úměrnost (stálý součin)',
  typ: 'cislo',
  vahaVTestu: '2–4 body v JPZ',
  prioritaDoporuceni: 4,
  doporucenyCasSek: 90,
  odkazMaterial: {
    slug: 'pasti-matematika',
    kotva: 'past-2-staly-soucin-clovekodny-svadlenohodiny-cena-krat-kusy',
    popisek: 'Past 2: Stálý součin',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const pary: readonly [number, number, number][] = [
      [4, 6, 3],
      [6, 8, 4],
      [5, 6, 3],
      [6, 10, 5],
      [4, 9, 6],
      [8, 6, 4],
      [3, 10, 5],
      [9, 4, 6],
    ];
    const [pocet1, cas1, pocet2] = rng.vyber(pary);
    const soucin = pocet1 * cas1;
    const cas2 = soucin / pocet2;
    const jeCerpadlo = rng.cele(0, 1) === 0;

    if (jeCerpadlo) {
      return {
        generatorId: this.id,
        seed,
        rocnik: 7,
        okruh: this.okruh,
        nazevOkruhu: this.nazevOkruhu,
        typ: 'cislo',
        zadani: `${pocet1} ${sklonuj(pocet1, 'stejné čerpadlo', 'stejná čerpadla', 'stejných čerpadel')} napustí bazén za ${cas1} ${sklonuj(cas1, 'hodinu', 'hodiny', 'hodin')}. Za kolik hodin napustí stejný bazén ${pocet2} ${sklonuj(pocet2, 'čerpadlo', 'čerpadla', 'čerpadel')}?`,
        jednotka: sklonuj(cas2, 'hodina', 'hodiny', 'hodin'),
        spravnaOdpoved: formatCislo(cas2),
        napovedaVstupu: 'Zadejte počet hodin.',
        krokyReseni: [
          'Jde o nepřímou úměrnost: méně čerpadel potřebuje více času, součin $(\\text{počet} \\cdot \\text{čas})$ zůstává stejný.',
          `Jedno čerpadlo by bazén napustilo za $${pocet1} \\cdot ${cas1} = ${soucin}$ hodin.`,
          `Pro ${pocet2} ${sklonuj(pocet2, 'čerpadlo', 'čerpadla', 'čerpadel')} je čas $${soucin} : ${pocet2} = ${cas2}$ ${sklonuj(cas2, 'hodina', 'hodiny', 'hodin')}.`,
        ],
      };
    }

    return {
      generatorId: this.id,
      seed,
      rocnik: 7,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: `Parta ${pocet1} brigádníků uklidí park za ${cas1} ${sklonuj(cas1, 'den', 'dny', 'dnů')}. Za kolik dnů ${sklonuj(pocet2, 'zvládne', 'zvládnou', 'zvládne')} stejnou práci ${pocet2} ${sklonuj(pocet2, 'brigádník', 'brigádníci', 'brigádníků')} při stejném tempu?`,
      jednotka: sklonuj(cas2, 'den', 'dny', 'dnů'),
      spravnaOdpoved: formatCislo(cas2),
      napovedaVstupu: 'Zadejte počet dnů.',
      krokyReseni: [
        'Celkový objem práce je stálý součin počtu pracovníků a dnů.',
        `Celkem je potřeba $${pocet1} \\cdot ${cas1} = ${soucin}$ pracovních dnů jednoho člověka.`,
        `Rozdělíme mezi ${pocet2}: $${soucin} : ${pocet2} = ${cas2}$ ${sklonuj(cas2, 'den', 'dny', 'dnů')}.`,
      ],
    };
  },
};

const m7MeritkoMapy: GeneratorDefinice = {
  id: 'm7-meritko-mapy',
  rocnik: 7,
  okruh: 'meritko-mapy',
  nazevOkruhu: 'Měřítko mapy',
  typ: 'cislo',
  vahaVTestu: '2–3 body v JPZ',
  prioritaDoporuceni: 3,
  doporucenyCasSek: 80,
  odkazMaterial: {
    slug: 'tahak-matematika',
    kotva: '6-meritko-mapy',
    popisek: 'Tahák: Měřítko mapy',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const meritka = [
      { popis: '1 : 50 000', tex: '1 : 50\\,000', kmNaCm: 0.5 },
      { popis: '1 : 25 000', tex: '1 : 25\\,000', kmNaCm: 0.25 },
      { popis: '1 : 100 000', tex: '1 : 100\\,000', kmNaCm: 1 },
      { popis: '1 : 200 000', tex: '1 : 200\\,000', kmNaCm: 2 },
      { popis: '1 : 500 000', tex: '1 : 500\\,000', kmNaCm: 5 },
    ];
    const m = rng.vyber(meritka);
    const naMapeCm = rng.cele(2, 12) * 2;
    const realitaKm = naMapeCm * m.kmNaCm;

    return {
      generatorId: this.id,
      seed,
      rocnik: 7,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: `Na turistické mapě v měřítku $${m.tex}$ měří přímá cesta mezi dvěma rozhlednami ${naMapeCm} cm. Kolik kilometrů měří tato cesta ve skutečnosti?`,
      jednotka: 'km',
      spravnaOdpoved: formatCislo(realitaKm),
      napovedaVstupu: 'Zadejte délku v kilometrech.',
      krokyReseni: [
        `V měřítku $${m.tex}$ odpovídá $1\\text{ cm}$ na mapě $${latexCislo(m.kmNaCm)}\\text{ km}$ ve skutečnosti ($1\\text{ km} = 100\\,000\\text{ cm}$, škrtneme 5 nul).`,
        `Pro $${naMapeCm}\\text{ cm}$ na mapě: $${naMapeCm} \\cdot ${latexCislo(m.kmNaCm)} = ${latexCislo(realitaKm)}\\text{ km}$.`,
      ],
    };
  },
};

// ============================================================================
// 9. ROČNÍK (čtyřleté maturitní obory)
// ============================================================================

const m9ProcentaPast: GeneratorDefinice = {
  id: 'm9-procenta-past',
  rocnik: 9,
  okruh: 'procenta-zmena-zakladu',
  nazevOkruhu: 'Procenta: změna základu',
  typ: 'vyber',
  vahaVTestu: '3–5 bodů v JPZ',
  prioritaDoporuceni: 5,
  doporucenyCasSek: 95,
  odkazMaterial: {
    slug: 'pasti-matematika',
    kotva: 'past-1-o-kolik-procent-vic-spatny-zaklad',
    popisek: 'Past 1: Špatný základ procent',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const pary: readonly { mene: number; vice: number; chytakA: number; chytakB: number }[] = [
      { mene: 20, vice: 25, chytakA: 20, chytakB: 80 },
      { mene: 50, vice: 100, chytakA: 50, chytakB: 150 },
      { mene: 60, vice: 150, chytakA: 60, chytakB: 40 },
      { mene: 75, vice: 300, chytakA: 75, chytakB: 25 },
      { mene: 80, vice: 400, chytakA: 80, chytakB: 20 },
    ];
    const par = rng.vyber(pary);
    const temata = [
      {
        text: `Mladších účastníků soustředění bylo o ${par.mene} % méně než starších. O kolik procent bylo starších účastníků více než mladších?`,
        velke: 'starších',
        male: 'mladších',
      },
      {
        text: `V zimě ujela cyklistka o ${par.mene} % méně kilometrů než v létě. O kolik procent kilometrů více ujela v létě než v zimě?`,
        velke: 'v létě',
        male: 'v zimě',
      },
    ];
    const tema = rng.vyber(temata);
    const spravna = `${par.vice} %`;
    const distraktory = [`${par.chytakA} %`, `${par.chytakB} %`, `${par.vice + 20} %`];
    let bonus = 10;
    const { moznosti, spravnyIndex } = sestrojVyber(rng, spravna, distraktory, () => {
      bonus += 15;
      return `${par.vice + bonus} %`;
    });

    const mensiCast = 100 - par.mene;
    return {
      generatorId: this.id,
      seed,
      rocnik: 9,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'vyber',
      zadani: tema.text,
      spravnaOdpoved: spravna,
      moznosti,
      spravnyIndex,
      krokyReseni: [
        `Zvolme si pro první základ (${tema.velke}) hodnotu $100$. Pak pro ${tema.male} platí $100 - ${par.mene} = ${mensiCast}$.`,
        `Pozor na změnu základu: otázka „o kolik procent více než ${tema.male}“ bere za $100\\,\\%$ menší hodnotu ($${mensiCast}$).`,
        `Rozdíl je $${par.mene}$. Poměr k novému základu: $\\frac{${par.mene}}{${mensiCast}} = ${latexCislo(par.vice / 100)} = ${par.vice}\\,\\%$.`,
      ],
    };
  },
};

const m9RovniceZlomky: GeneratorDefinice = {
  id: 'm9-rovnice-zlomky',
  rocnik: 9,
  okruh: 'linearni-rovnice',
  nazevOkruhu: 'Lineární rovnice se zlomky',
  typ: 'cislo',
  vahaVTestu: '4–6 bodů v JPZ',
  prioritaDoporuceni: 5,
  doporucenyCasSek: 120,
  odkazMaterial: {
    slug: 'tahak-matematika',
    kotva: '5-linearni-rovnice',
    popisek: 'Tahák: Lineární rovnice',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const koreny = [-6, -4, -3, -2, 2, 3, 4, 5, 6, 8];
    const x = rng.vyber(koreny);
    const dvojice: readonly [number, number][] = [
      [2, 3],
      [2, 5],
      [3, 4],
      [3, 6],
      [4, 6],
    ];
    const [d1, d2] = rng.vyber(dvojice);
    const a = rng.cele(2, 4);

    const k1 = rng.cele(1, 5);
    const b = k1 * d1 - a * x;
    const k2 = rng.cele(1, 4);
    const c = k2 * d2 - x;
    const prava = k1 - k2;

    const l1Tex = latexLinearni(a, b, 'x');
    const l2Tex = latexLinearni(1, c, 'x');
    const nsn = (d1 * d2) / (d1 === 3 && d2 === 6 ? 3 : d1 === 4 && d2 === 6 ? 2 : 1);
    const m1 = nsn / d1;
    const m2 = nsn / d2;
    const koefX = m1 * a - m2;
    const konst = m1 * b - m2 * c;
    const pravaNsn = prava * nsn;

    return {
      generatorId: this.id,
      seed,
      rocnik: 9,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: 'Vyřešte rovnici pro neznámou $x$:',
      vyrazZadani: `\\frac{${l1Tex}}{${d1}} - \\frac{${l2Tex}}{${d2}} = ${latexCislo(prava)}`,
      spravnaOdpoved: formatCislo(x),
      napovedaVstupu: 'Zadejte hodnotu x (např. 4 nebo −3).',
      krokyReseni: [
        `Celou rovnici vynásobíme společným jmenovatelem $${nsn}$: $${m1} \\cdot (${l1Tex}) - ${m2} \\cdot (${l2Tex}) = ${latexCislo(pravaNsn)}$.`,
        `Roznásobíme závorky (pozor na mínus před druhou závorkou): $${latexLinearni(koefX, konst, 'x')} = ${latexCislo(pravaNsn)}$.`,
        `Převedeme konstantu na pravou stranu: $${latexCislo(koefX)}x = ${latexCislo(pravaNsn - konst)}$.`,
        `Vydělíme koeficientem $${latexCislo(koefX)}$: $x = ${latexCislo(x)}$.`,
      ],
    };
  },
};

const m9UpravaVyrazu: GeneratorDefinice = {
  id: 'm9-uprava-vyrazu',
  rocnik: 9,
  okruh: 'upravy-vyrazu',
  nazevOkruhu: 'Úprava algebraického výrazu',
  typ: 'vyraz',
  vahaVTestu: '4–5 bodů v JPZ',
  prioritaDoporuceni: 5,
  doporucenyCasSek: 110,
  odkazMaterial: {
    slug: 'pasti-matematika',
    kotva: 'past-11-uprava-vyrazu-nejdriv-uklid-v-zavorce',
    popisek: 'Past 11: Úprava výrazu',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const varianta = rng.cele(0, 1);

    if (varianta === 0) {
      const a = rng.cele(2, 5);
      const b = rng.cele(1, 3);
      const c = rng.vyber([-4, -3, -2, 2, 3, 4]);
      const d = rng.cele(2, 4);
      const e = rng.cele(1, 3);
      const f = rng.vyber([-5, -3, -2, 2, 3, 5]);
      const koefX = a * b - d * e;
      const konst = a * c - d * f;
      const zadaniTex = `${a}(${latexLinearni(b, c, 'x')}) - ${d}(${latexLinearni(e, f, 'x')})`;
      const vysledek = formatLinearniVyraz(koefX, konst, 'x');
      const vysledekTex = latexLinearni(koefX, konst, 'x');

      return {
        generatorId: this.id,
        seed,
        rocnik: 9,
        okruh: this.okruh,
        nazevOkruhu: this.nazevOkruhu,
        typ: 'vyraz',
        zadani: 'Zjednodušte výraz (odstraňte závorky a sečtěte podobné členy):',
        vyrazZadani: zadaniTex,
        spravnaOdpoved: vysledek,
        vyzadujeRoznasobeni: true,
        napovedaVstupu: 'Zapište bez závorek, např. 3x - 4.',
        krokyReseni: [
          `Roznásobíme první závorku: $${a}(${latexLinearni(b, c, 'x')}) = ${latexLinearni(a * b, a * c, 'x')}$.`,
          `Roznásobíme druhou závorku včetně mínusu: $-${d}(${latexLinearni(e, f, 'x')}) = ${latexLinearni(-d * e, -d * f, 'x')}$.`,
          `Sečteme členy s $x$ a čísla zvlášť: $${vysledekTex}$.`,
        ],
      };
    }

    const a = rng.vyber([-5, -4, -3, -2, 2, 3, 4, 5]);
    const k = rng.vyber([1, 2]);
    const b = rng.vyber([-4, -3, -2, 2, 3, 4]);
    const zadaniTex =
      k === 1
        ? `(${latexLinearni(1, a, 'x')})^{2} - x(${latexLinearni(1, b, 'x')})`
        : b > 0
          ? `(${latexLinearni(1, a, 'x')})^{2} + ${latexLinearni(b, 0, 'x')}`
          : `(${latexLinearni(1, a, 'x')})^{2} - ${latexLinearni(-b, 0, 'x')}`;
    const koefX2 = k === 1 ? 0 : 1;
    const koefX = k === 1 ? 2 * a - b : 2 * a + b;
    const konst = a * a;
    const vysledek = formatKvadratickyVyraz(koefX2, koefX, konst, 'x');
    const vysledekTex = latexKvadraticky(koefX2, koefX, konst, 'x');

    return {
      generatorId: this.id,
      seed,
      rocnik: 9,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'vyraz',
      zadani: 'Upravte výraz na co nejjednodušší tvar bez závorek:',
      vyrazZadani: zadaniTex,
      spravnaOdpoved: vysledek,
      vyzadujeRoznasobeni: true,
      napovedaVstupu: 'Mocninu zapište jako x^2 nebo x² (např. x^2 + 6x + 9).',
      krokyReseni: [
        `Podle vzorce $(A \\pm B)^{2} = A^{2} \\pm 2AB + B^{2}$ rozepíšeme první člen: $${latexKvadraticky(1, 2 * a, a * a, 'x')}$.`,
        k === 1
          ? `Druhý člen po roznásobení s mínusem: $${latexKvadraticky(-1, -b, 0, 'x')}$.`
          : `Přičteme lineární člen $${latexLinearni(b, 0, 'x')}$.`,
        `Po sloučení podobných členů dostaneme: $${vysledekTex}$.`,
      ],
    };
  },
};

const m9GeometrieSlozene: GeneratorDefinice = {
  id: 'm9-geometrie-slozene',
  rocnik: 9,
  okruh: 'geometrie-slozene-utvary',
  nazevOkruhu: 'Obsah složeného útvaru (náčrtek)',
  typ: 'cislo',
  vahaVTestu: '3–4 body v JPZ',
  prioritaDoporuceni: 4,
  doporucenyCasSek: 100,
  odkazMaterial: {
    slug: 'tahak-matematika',
    kotva: '8-obvody-a-obsahy',
    popisek: 'Tahák: Obvody a obsahy',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const W = rng.cele(10, 18);
    const H = rng.cele(8, 14);
    const cw = rng.cele(3, W - 4);
    const ch = rng.cele(3, H - 3);
    const obsahVelky = W * H;
    const obsahVyrez = cw * ch;
    const obsah = obsahVelky - obsahVyrez;

    const x0 = 52;
    const y0 = 32;
    const skala = Math.min(200 / W, 130 / H);
    const sw = Math.round(W * skala);
    const sh = Math.round(H * skala);
    const scw = Math.round(cw * skala);
    const sch = Math.round(ch * skala);
    const body = [
      `${x0},${y0}`,
      `${x0 + sw - scw},${y0}`,
      `${x0 + sw - scw},${y0 + sch}`,
      `${x0 + sw},${y0 + sch}`,
      `${x0 + sw},${y0 + sh}`,
      `${x0},${y0 + sh}`,
    ].join(' ');

    const vnitrekSvg = [
      `<rect x="${x0 + sw - scw}" y="${y0}" width="${scw}" height="${sch}" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="1.5" />`,
      `<polygon points="${body}" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.2" />`,
      `<text x="${x0 + sw / 2}" y="${y0 + sh + 22}" text-anchor="middle" font-size="13" font-weight="600" fill="#0f172a">${W} cm</text>`,
      `<text x="${x0 - 10}" y="${y0 + sh / 2 + 4}" text-anchor="end" font-size="13" font-weight="600" fill="#0f172a">${H} cm</text>`,
      `<text x="${x0 + sw - scw / 2}" y="${y0 - 8}" text-anchor="middle" font-size="12" fill="#475569">${cw} cm</text>`,
      `<text x="${x0 + sw + 8}" y="${y0 + sch / 2 + 4}" text-anchor="start" font-size="12" fill="#475569">${ch} cm</text>`,
    ].join('');

    return {
      generatorId: this.id,
      seed,
      rocnik: 9,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: `Z obdélníku o rozměrech $${W}\\text{ cm} \\times ${H}\\text{ cm}$ byl v pravém horním rohu vystřižen menší obdélník o rozměrech $${cw}\\text{ cm} \\times ${ch}\\text{ cm}$ (viz náčrtek). Jaký je obsah vybarveného útvaru v $\\text{cm}^{2}$?`,
      nacrtek: {
        sirka: 320,
        vyska: 205,
        popis: `Náčrtek útvaru tvaru L: celková šířka ${W} cm, celková výška ${H} cm, vyříznutý pravý horní obdélník ${cw} cm × ${ch} cm.`,
        vnitrekSvg,
      },
      jednotka: 'cm²',
      spravnaOdpoved: formatCislo(obsah),
      napovedaVstupu: 'Zadejte obsah v cm².',
      krokyReseni: [
        `Obsah celého velkého obdélníku je $S_{1} = ${W} \\cdot ${H} = ${obsahVelky}\\text{ cm}^{2}$.`,
        `Obsah vystřiženého rohu je $S_{2} = ${cw} \\cdot ${ch} = ${obsahVyrez}\\text{ cm}^{2}$.`,
        `Obsah vybarveného útvaru je rozdíl: $S = ${obsahVelky} - ${obsahVyrez} = ${obsah}\\text{ cm}^{2}$.`,
      ],
    };
  },
};

const m9ZlomkyMocniny: GeneratorDefinice = {
  id: 'm9-zlomky-mocniny',
  rocnik: 9,
  okruh: 'zlomky-a-mocniny',
  nazevOkruhu: 'Zlomky a mocniny',
  typ: 'cislo',
  vahaVTestu: '3–4 body v JPZ',
  prioritaDoporuceni: 4,
  doporucenyCasSek: 105,
  odkazMaterial: {
    slug: 'tahak-matematika',
    kotva: '1-pocetni-operace-a-zlomky',
    popisek: 'Tahák: Početní operace a zlomky',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const varianta = rng.cele(0, 1);

    if (varianta === 0) {
      // (a/b - c/d) : (e/f)
      const [j1, j2] = rng.vyber([
        [2, 3],
        [3, 4],
        [2, 5],
        [3, 6],
        [4, 6],
      ] as readonly [number, number][]);
      const c1 = rng.cele(1, j1 + 2);
      const c2 = rng.cele(1, j2 - 1);
      const z1 = zkratZlomek(c1, j1);
      const z2 = zkratZlomek(c2, j2);
      const rozdil = odectiZlomky(z1, z2);
      const e = rng.cele(1, 5);
      const f = rng.vyber([2, 3, 4, 5]);
      const delitel = zkratZlomek(e, f);
      const vysledek = vydelZlomky(rozdil, delitel);

      return {
        generatorId: this.id,
        seed,
        rocnik: 9,
        okruh: this.okruh,
        nazevOkruhu: this.nazevOkruhu,
        typ: 'cislo',
        zadani: 'Vypočítejte a zapište výsledek jako zlomek v základním tvaru:',
        vyrazZadani: `\\left(${latexZlomek(z1)} - ${latexZlomek(z2)}\\right) : ${latexZlomek(delitel)}`,
        spravnaOdpoved: formatZlomek(vysledek),
        napovedaVstupu: 'Zapište zlomek např. 5/6 nebo celé číslo.',
        krokyReseni: [
          `Nejdříve upravíme závorku převedením na společného jmenovatele: $${latexZlomek(z1)} - ${latexZlomek(z2)} = ${latexZlomek(rozdil)}$.`,
          `Dělení zlomkem převedeme na násobení převráceným zlomkem: $${latexZlomek(rozdil)} \\cdot ${latexZlomek(zkratZlomek(delitel.j, delitel.c))} = ${latexZlomek(vysledek)}$.`,
        ],
      };
    }

    // (a/b)^2 + c/d
    const zaklad = rng.vyber([
      zkratZlomek(1, 2),
      zkratZlomek(2, 3),
      zkratZlomek(3, 4),
      zkratZlomek(3, 2),
      zkratZlomek(2, 5),
    ]);
    const mocnina = vynasobZlomky(zaklad, zaklad);
    const pridan = rng.vyber([
      zkratZlomek(1, 2),
      zkratZlomek(1, 3),
      zkratZlomek(1, 4),
      zkratZlomek(3, 4),
      zkratZlomek(2, 5),
    ]);
    const vysledek = sectiZlomky(mocnina, pridan);

    return {
      generatorId: this.id,
      seed,
      rocnik: 9,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: 'Vypočítejte a zapište výsledek jako zlomek v základním tvaru:',
      vyrazZadani: `\\left(${latexZlomek(zaklad)}\\right)^{2} + ${latexZlomek(pridan)}`,
      spravnaOdpoved: formatZlomek(vysledek),
      napovedaVstupu: 'Zapište zlomek např. 7/12.',
      krokyReseni: [
        `Nejdříve umocníme zlomek (čitatel i jmenovatel zvlášť): $\\left(${latexZlomek(zaklad)}\\right)^{2} = ${latexZlomek(mocnina)}$.`,
        `Poté přičteme druhý zlomek na společném jmenovateli: $${latexZlomek(mocnina)} + ${latexZlomek(pridan)} = ${latexZlomek(vysledek)}$.`,
      ],
    };
  },
};

const m9SlovniRovnice: GeneratorDefinice = {
  id: 'm9-slovni-rovnice',
  rocnik: 9,
  okruh: 'slovni-uloha-rovnice',
  nazevOkruhu: 'Slovní úloha na rovnici',
  typ: 'cislo',
  vahaVTestu: '4–6 bodů v JPZ',
  prioritaDoporuceni: 5,
  doporucenyCasSek: 130,
  odkazMaterial: {
    slug: 'pasti-matematika',
    kotva: 'past-3-treti-cast-slovni-ulohy-sestavit-rovnici-a-odpovedet-na-otazku',
    popisek: 'Past 3: Sestavit rovnici a odpovědět na správnou otázku',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const b = rng.cele(12, 35);
    const rozdil = rng.cele(4, 16);
    const nasobek = rng.vyber([2, 3]);
    const a = b + rozdil;
    const c = nasobek * b;
    const celkem = a + b + c;
    const ptaSeNaCyrila = rng.cele(0, 1) === 0;
    const vysledek = ptaSeNaCyrila ? c : a;
    const hledanaOsoba = ptaSeNaCyrila ? 'Cyril' : 'Adam';
    const koefSum = 2 + nasobek;

    return {
      generatorId: this.id,
      seed,
      rocnik: 9,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: `Tři kamarádi nasbírali dohromady ${celkem} kg papíru. Adam nasbíral o ${rozdil} kg více než Bára a Cyril nasbíral ${nasobek === 2 ? 'dvakrát' : 'třikrát'} tolik co Bára. Kolik kilogramů papíru nasbíral ${hledanaOsoba}?`,
      jednotka: 'kg',
      spravnaOdpoved: formatCislo(vysledek),
      napovedaVstupu: 'Pozor, na koho se úloha ptá. Zadejte kilogramy.',
      krokyReseni: [
        `Označíme množství Báry jako $x$. Pak Adam má $x + ${rozdil}$ a Cyril $${nasobek}x$.`,
        `Sestavíme rovnici z celkového součtu: $(x + ${rozdil}) + x + ${nasobek}x = ${celkem}$, tedy $${koefSum}x + ${rozdil} = ${celkem}$.`,
        `Vyřešíme pro $x$: $${koefSum}x = ${celkem - rozdil} \\Rightarrow x = ${b}\\text{ kg}$ (to je Bára).`,
        ptaSeNaCyrila
          ? `Úloha se ptá na Cyrila: $${nasobek} \\cdot ${b} = ${c}\\text{ kg}$.`
          : `Úloha se ptá na Adama: $${b} + ${rozdil} = ${a}\\text{ kg}$.`,
      ],
    };
  },
};

const m9PythagorovaVeta: GeneratorDefinice = {
  id: 'm9-pythagorova-veta',
  rocnik: 9,
  okruh: 'pythagorova-veta',
  nazevOkruhu: 'Pythagorova věta (náčrtek)',
  typ: 'cislo',
  vahaVTestu: '3–5 bodů v JPZ',
  prioritaDoporuceni: 4,
  doporucenyCasSek: 105,
  odkazMaterial: {
    slug: 'tahak-matematika',
    kotva: '8-obvody-a-obsahy',
    popisek: 'Tahák: Obvody, obsahy a Pythagorova věta',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const trojice: readonly [number, number, number][] = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [9, 12, 15],
      [8, 15, 17],
      [12, 16, 20],
    ];
    const [a, b, c] = rng.vyber(trojice);
    const hledaPreponu = rng.cele(0, 1) === 0;
    const vysledek = hledaPreponu ? c : b;

    const x0 = 64;
    const y0 = 165;
    const skala = Math.min(180 / b, 115 / a);
    const sb = Math.round(b * skala);
    const sa = Math.round(a * skala);
    const ax = x0;
    const ay = y0 - sa;
    const cx = x0 + sb;
    const cy = y0;

    const popisA = `${a} cm`;
    const popisB = hledaPreponu ? `${b} cm` : 'x = ?';
    const popisC = hledaPreponu ? 'c = ?' : `${c} cm`;

    const vnitrekSvg = [
      `<polygon points="${x0},${y0} ${cx},${cy} ${ax},${ay}" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2" />`,
      `<polyline points="${x0},${y0 - 14} ${x0 + 14},${y0 - 14} ${x0 + 14},${y0}" fill="none" stroke="#1d4ed8" stroke-width="1.6" />`,
      `<circle cx="${x0 + 6}" cy="${y0 - 6}" r="1.7" fill="#1d4ed8" />`,
      `<text x="${x0 - 10}" y="${y0 - sa / 2 + 4}" text-anchor="end" font-size="13" font-weight="600" fill="#0f172a">${popisA}</text>`,
      `<text x="${x0 + sb / 2}" y="${y0 + 20}" text-anchor="middle" font-size="13" font-weight="600" fill="${hledaPreponu ? '#0f172a' : '#b45309'}">${popisB}</text>`,
      `<text x="${x0 + sb / 2 + 16}" y="${y0 - sa / 2 - 8}" text-anchor="start" font-size="13" font-weight="600" fill="${hledaPreponu ? '#b45309' : '#0f172a'}">${popisC}</text>`,
    ].join('');

    return {
      generatorId: this.id,
      seed,
      rocnik: 9,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: hledaPreponu
        ? `Pravoúhlý trojúhelník na náčrtku má odvěsny dlouhé $${a}\\text{ cm}$ a $${b}\\text{ cm}$. Vypočítejte délku jeho přepony $c$ v centimetrech.`
        : `Pravoúhlý trojúhelník na náčrtku má přeponu dlouhou $${c}\\text{ cm}$ a jednu odvěsnu $${a}\\text{ cm}$. Vypočítejte délku druhé odvěsny $x$ v centimetrech.`,
      nacrtek: {
        sirka: 320,
        vyska: 195,
        popis: `Pravoúhlý trojúhelník s pravým úhlem vlevo dole, odvěsnou ${a} cm, druhou odvěsnou ${popisB} a přeponou ${popisC}.`,
        vnitrekSvg,
      },
      jednotka: 'cm',
      spravnaOdpoved: formatCislo(vysledek),
      napovedaVstupu: 'Zadejte délku v centimetrech.',
      krokyReseni: hledaPreponu
        ? [
            'Podle Pythagorovy věty platí pro přeponu $c^{2} = a^{2} + b^{2}$.',
            `Dosadíme odvěsny: $c^{2} = ${a}^{2} + ${b}^{2} = ${a * a} + ${b * b} = ${c * c}$.`,
            `Odmocníme: $c = \\sqrt{${c * c}} = ${c}\\text{ cm}$.`,
          ]
        : [
            'Hledáme odvěsnu, proto od čtverce přepony odečítáme čtverec známé odvěsny: $x^{2} = c^{2} - a^{2}$.',
            `Dosadíme: $x^{2} = ${c}^{2} - ${a}^{2} = ${c * c} - ${a * a} = ${b * b}$.`,
            `Odmocníme: $x = \\sqrt{${b * b}} = ${b}\\text{ cm}$.`,
          ],
    };
  },
};

const m9RostouciObrazec: GeneratorDefinice = {
  id: 'm9-rostouci-obrazec',
  rocnik: 9,
  okruh: 'rostouci-obrazec',
  nazevOkruhu: 'Rostoucí obrazec (posloupnost)',
  typ: 'cislo',
  vahaVTestu: '3–4 body v JPZ (úloha 16)',
  prioritaDoporuceni: 4,
  doporucenyCasSek: 120,
  odkazMaterial: {
    slug: 'pasti-matematika',
    kotva: 'past-7-rostouci-obrazce-obracena-otazka-kolikaty',
    popisek: 'Past 7: Rostoucí obrazce a obrácená otázka',
  },
  vytvor(seed) {
    const rng = vytvorRng(seed);
    const krok = rng.vyber([2, 3, 4]);
    const zaklad = rng.cele(1, 4);
    // Počet čtverečků v n-tém kroku: a_n = krok * n + zaklad
    const a1 = krok * 1 + zaklad;
    const a2 = krok * 2 + zaklad;
    const a3 = krok * 3 + zaklad;
    const obracena = rng.cele(0, 1) === 1;
    const cilN = rng.cele(8, 22);
    const cilPocet = krok * cilN + zaklad;
    const kosticek = (n: number) => `${n} ${sklonuj(n, 'kostičku', 'kostičky', 'kostiček')}`;

    // SVG ukázka 1., 2. a 3. obrazce jako sloupečků kostiček
    const velikost = 10;
    const castiSvg: string[] = [];
    const pocty = [a1, a2, a3];
    const ofsety = [22, 114, 214];
    pocty.forEach((pocet, idx) => {
      const ox = ofsety[idx];
      const sloupcu = Math.min(4, Math.ceil(pocet / 3));
      for (let i = 0; i < pocet; i++) {
        const col = i % sloupcu;
        const row = Math.floor(i / sloupcu);
        const rx = ox + col * (velikost + 2);
        const ry = 88 - (row + 1) * (velikost + 2);
        castiSvg.push(
          `<rect x="${rx}" y="${ry}" width="${velikost}" height="${velikost}" rx="1.5" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="1.2" />`,
        );
      }
      castiSvg.push(
        `<text x="${ox + (sloupcu * (velikost + 2)) / 2}" y="106" text-anchor="middle" font-size="11" font-weight="600" fill="#334155">${idx + 1}. (${pocet})</text>`,
      );
    });

    return {
      generatorId: this.id,
      seed,
      rocnik: 9,
      okruh: this.okruh,
      nazevOkruhu: this.nazevOkruhu,
      typ: 'cislo',
      zadani: obracena
        ? `Obrazce z kostiček rostou pravidelně: 1. obrazec má ${kosticek(a1)}, 2. obrazec má ${kosticek(a2)} a 3. obrazec má ${kosticek(a3)}. Kolikátý obrazec má celkem ${kosticek(cilPocet)}?`
        : `Obrazce z kostiček rostou pravidelně: 1. obrazec má ${kosticek(a1)}, 2. obrazec má ${kosticek(a2)} a 3. obrazec má ${kosticek(a3)}. Kolik kostiček bude mít ${cilN}. obrazec?`,
      nacrtek: {
        sirka: 320,
        vyska: 118,
        popis: `První tři obrazce složené ze čtverečků: 1. má ${kosticek(a1)}, 2. má ${kosticek(a2)}, 3. má ${kosticek(a3)}.`,
        vnitrekSvg: castiSvg.join(''),
      },
      jednotka: obracena ? undefined : 'kostiček',
      spravnaOdpoved: formatCislo(obracena ? cilN : cilPocet),
      napovedaVstupu: obracena ? 'Zadejte celé číslo n (např. 12).' : 'Zadejte počet kostiček.',
      krokyReseni: obracena
        ? [
            `Mezi každými dvěma sousedními obrazci přibudou vždy $${krok}$ kostičky ($${a2} - ${a1} = ${krok}$).`,
            `Obecný vzorec pro $n$-tý obrazec je $a_{n} = ${krok}n + ${zaklad}$ (kontrola: pro $n = 1$ je $${krok} \\cdot 1 + ${zaklad} = ${a1}$).`,
            `Dosadíme celkový počet: $${krok}n + ${zaklad} = ${cilPocet} \\Rightarrow ${krok}n = ${cilPocet - zaklad} \\Rightarrow n = ${cilN}$.`,
          ]
        : [
            `Mezi každými dvěma sousedními obrazci přibudou vždy $${krok}$ kostičky ($${a2} - ${a1} = ${krok}$).`,
            `Obecný vzorec pro $n$-tý obrazec je $a_{n} = ${krok}n + ${zaklad}$.`,
            `Pro $n = ${cilN}$ vypočítáme: $a_{${cilN}} = ${krok} \\cdot ${cilN} + ${zaklad} = ${krok * cilN} + ${zaklad} = ${cilPocet}$.`,
          ],
    };
  },
};

export const GENERATORY: readonly GeneratorDefinice[] = [
  m5PoradiOperaci,
  m5PrevodyJednotek,
  m5ZlomekZCelku,
  m5SlovniDvoukrok,
  m7ZlomkyVypocet,
  m7ProcentaZaklad,
  m7NeprimaUmernost,
  m7MeritkoMapy,
  m9ProcentaPast,
  m9RovniceZlomky,
  m9UpravaVyrazu,
  m9GeometrieSlozene,
  m9ZlomkyMocniny,
  m9SlovniRovnice,
  m9PythagorovaVeta,
  m9RostouciObrazec,
];

export const ROCNIKY_POPIS: Record<Rocnik, { nazev: string; zkraceny: string }> = {
  5: { nazev: 'Osmiletá gymnázia (5. ročník)', zkraceny: '5. ročník (8G)' },
  7: { nazev: 'Šestiletá gymnázia (7. ročník)', zkraceny: '7. ročník (6G)' },
  9: { nazev: 'Čtyřleté obory (9. ročník)', zkraceny: '9. ročník (4leté)' },
};

export function generatoryProRocnik(rocnik: Rocnik): GeneratorDefinice[] {
  return GENERATORY.filter((g) => g.rocnik === rocnik);
}

export function najdiGenerator(generatorId: string): GeneratorDefinice | undefined {
  return GENERATORY.find((g) => g.id === generatorId);
}

export function vygenerujUlohu(generatorId: string, seed: number): Uloha {
  const def = najdiGenerator(generatorId);
  if (!def) throw new Error(`Neznámý generátor úloh: ${generatorId}`);
  const uloha = def.vytvor(seed);
  return {
    ...uloha,
    vahaVTestu: def.vahaVTestu,
    prioritaDoporuceni: def.prioritaDoporuceni,
    odkazMaterial: def.odkazMaterial,
  };
}
