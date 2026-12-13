import type { ChybaVTextu, OkruhCestinaDefinice, OkruhCestinaId, UlohaCestina } from './typy';
import { tokenizujText } from './vyhodnoceni';

/**
 * Pomocník pro jednoznačné určení indexu chybného slova ve výchozím textu
 * (včetně případu, kdy se stejné slovo v textu opakuje).
 */
function chyba(
  text: string,
  chybneSlovo: string,
  spravnyTvar: string,
  pravidlo: string,
  vyskyt = 1,
  alternativy?: string[],
): ChybaVTextu {
  const tokeny = tokenizujText(text);
  let nalezeno = 0;
  for (const t of tokeny) {
    if (t.jeSlovo && t.wordIndex !== null && t.text === chybneSlovo) {
      nalezeno++;
      if (nalezeno === vyskyt) {
        return {
          indexSlova: t.wordIndex,
          chybneSlovo,
          spravnyTvar,
          alternativy,
          pravidlo,
        };
      }
    }
  }
  throw new Error(`Chybné slovo „${chybneSlovo}“ (výskyt ${vyskyt}) nebylo v textu nalezeno.`);
}

export const OKRUHY_CESTINY: readonly OkruhCestinaDefinice[] = [
  {
    id: 'b1-porozumeni',
    kod: 'B1',
    nazev: 'Co vyplývá z textu',
    typ: 'ano_ne',
    vahaVTestu: 'ztráta 1,9 b. (P1)',
    prioritaDoporuceni: 5,
    doporucenyCasSek: 150,
    odkazMaterial: {
      slug: 'typove-ulohy-cestina',
      kotva: 'b-prace-s-textem-porozumeni',
      popisek: 'Typové úlohy: práce s textem',
    },
  },
  {
    id: 'c2-chyby-v-textu',
    kod: 'C2',
    nazev: 'Vyhledání chybných slov',
    typ: 'oznaceni_slov',
    vahaVTestu: 'ztráta 1,1 b. (P1)',
    prioritaDoporuceni: 5,
    doporucenyCasSek: 130,
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-10-chyba-ktera-tam-neni',
      popisek: 'Pasti: chyba, která tam není',
    },
  },
  {
    id: 'c1-veta-s-chybou',
    kod: 'C1',
    nazev: 'Věta s pravopisnou chybou',
    typ: 'vyber',
    vahaVTestu: 'ztráta 0,7 b. (P1)',
    prioritaDoporuceni: 4,
    doporucenyCasSek: 75,
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '12-slovesa-a-pravopis',
      popisek: 'Strategie: slovesa a pravopis',
    },
  },
  {
    id: 'd2-spisovnost',
    kod: 'D2',
    nazev: 'Spisovné a nespisovné tvary',
    typ: 'vyber',
    vahaVTestu: 'ztráta 0,6 b. (P2)',
    prioritaDoporuceni: 3,
    doporucenyCasSek: 70,
    odkazMaterial: {
      slug: 'typove-ulohy-cestina',
      kotva: 'd-tvaroslovi',
      popisek: 'Typové úlohy: tvarosloví',
    },
  },
  {
    id: 'd1-slovni-druhy',
    kod: 'D1',
    nazev: 'Slovní druhy v kontextu',
    typ: 'vyber',
    vahaVTestu: 'ztráta 0,5 b. (P2)',
    prioritaDoporuceni: 3,
    doporucenyCasSek: 70,
    odkazMaterial: {
      slug: 'tahak-cestina',
      kotva: '11-zajmena-a-cislovky',
      popisek: 'Tahák: slovní druhy a zájmena',
    },
  },
];

// ---------------------------------------------------------------------------
// B1 — Co vyplývá z textu (ANO / NE nad výchozím textem, 6 textů × 4 tvrzení)
// ---------------------------------------------------------------------------

const ULOHY_B1: UlohaCestina[] = [
  {
    id: 'cj9-b1-01',
    rocnik: 9,
    okruhId: 'b1-porozumeni',
    kodOkruhu: 'B1',
    nazevOkruhu: 'Co vyplývá z textu',
    typ: 'ano_ne',
    zadani: 'Rozhodněte o každém z následujících tvrzení, zda jednoznačně vyplývá z výchozího textu.',
    vychoziText:
      'V roce 1895 byla v obci založena knihovna. Prvních deset let sídlila v zadní místnosti obecního hostince a teprve v roce 1905 získala vlastní budovu, kterou předtím využívala místní škola. Původní knižní fond čítal 340 svazků, dnes jich čtenáři mají k dispozici přes pět tisíc.',
    tvrzeni: [
      {
        id: 't1',
        text: 'Knihovna získala vlastní budovu v 19. století.',
        spravne: false,
        opora: 'teprve v roce 1905 získala vlastní budovu',
        vysvetleni: 'Rok 1905 patří do 20. století. V 19. století (1895) knihovna pouze vznikla.',
      },
      {
        id: 't2',
        text: 'V budově, do níž se knihovna přestěhovala, se dříve vyučovalo.',
        spravne: true,
        opora: 'vlastní budovu, kterou předtím využívala místní škola',
        vysvetleni: 'Budovu před knihovnou využívala místní škola.',
      },
      {
        id: 't3',
        text: 'V prvním roce provozu si čtenáři vypůjčili 340 knih.',
        spravne: false,
        opora: 'Původní knižní fond čítal 340 svazků',
        vysvetleni: 'Číslo 340 udává počet svazků ve fondu, nikoli počet výpůjček.',
      },
      {
        id: 't4',
        text: 'Dnes má knihovna více než desetinásobek původního počtu svazků.',
        spravne: true,
        opora: 'čítal 340 svazků, dnes jich čtenáři mají k dispozici přes pět tisíc',
        vysvetleni: 'Desetinásobek 340 je 3 400 a přes pět tisíc je více než 3 400.',
      },
    ],
    krokyReseni: [
      'U letopočtů si vždy přepočítejte století: 1801–1900 je 19. století, 1901–2000 už 20. století.',
      'U čísel kontrolujte, k jaké veličině přesně patří (svazky ve fondu vs. výpůjčky).',
      'Ověřte jednoduchý počet: 10 × 340 = 3 400 < 5 000.',
    ],
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-2-letopocty-stoleti-a-desetileti',
      popisek: 'Pasti: letopočty, století a desetiletí',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-b1-02',
    rocnik: 9,
    okruhId: 'b1-porozumeni',
    kodOkruhu: 'B1',
    nazevOkruhu: 'Co vyplývá z textu',
    typ: 'ano_ne',
    zadani: 'Rozhodněte o každém tvrzení, zda jednoznačně vyplývá z výchozího textu.',
    vychoziText:
      'Rozhledna na vrchu Strážný byla otevřena v červnu 1924. Na vyhlídkovou plošinu vede 118 dřevěných schodů a za jasného počasí je z ní vidět hřeben Krkonoš. Správce pan Novotný se domnívá, že největší návštěvnost bývá o podzimních svátcích, oficiální počty návštěvníků však obec začala zapisovat až od roku 2004.',
    tvrzeni: [
      {
        id: 't1',
        text: 'Rozhledna byla otevřena ve dvacátých letech 20. století.',
        spravne: true,
        opora: 'byla otevřena v červnu 1924',
        vysvetleni: 'Rok 1924 spadá do dvacátých let 20. století.',
      },
      {
        id: 't2',
        text: 'Z textu jednoznačně plyne, že nejvíce lidí navštíví rozhlednu na podzim.',
        spravne: false,
        opora: 'Správce pan Novotný se domnívá, že největší návštěvnost bývá o podzimních svátcích',
        vysvetleni: 'Jde jen o domněnku správce, nikoli o ověřený údaj z textu.',
      },
      {
        id: 't3',
        text: 'Z rozhledny jsou Krkonoše viditelné za každého počasí.',
        spravne: false,
        opora: 'za jasného počasí je z ní vidět hřeben Krkonoš',
        vysvetleni: 'Text výhled omezuje jen na jasné počasí.',
      },
      {
        id: 't4',
        text: 'Prvních osmdesát let existence rozhledny obec oficiální návštěvnost neevidovala.',
        spravne: true,
        opora: 'otevřena v červnu 1924',
        vysvetleni: 'Od roku 1924 do roku 2004 uplynulo 80 let, teprve od roku 2004 se počty zapisují.',
      },
    ],
    krokyReseni: [
      'Pozor na rozdíl mezi ověřeným sdělením a domněnkou postavy („se domnívá“).',
      'Hlídejte si zobecňující slova jako „za každého počasí“, „vždy“ nebo „všichni“.',
      'Rozdíl letopočtů 2004 − 1924 = 80 let.',
    ],
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-4-domnenka-nebo-otazka-postavy-jako-fakt',
      popisek: 'Pasti: domněnka postavy jako ověřený údaj',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-b1-03',
    rocnik: 9,
    okruhId: 'b1-porozumeni',
    kodOkruhu: 'B1',
    nazevOkruhu: 'Co vyplývá z textu',
    typ: 'ano_ne',
    zadani: 'Rozhodněte o každém tvrzení, zda jednoznačně vyplývá z výchozího textu.',
    vychoziText:
      'Městská tramvajová linka č. 4 jezdí v pracovních dnech každých deset minut, o víkendech pak v patnáctiminutových intervalech. Z důvodu opravy mostu bude od pondělí do čtvrtka odkloněna přes nábřeží a vynechá zastávku Mlýnská. Náhradní autobus zastavuje u všech vynechaných i přilehlých zastávek, ale nebere jízdní kola.',
    tvrzeni: [
      {
        id: 't1',
        text: 'V sobotu jezdí linka č. 4 méně často než ve středu.',
        spravne: true,
        opora: 'v pracovních dnech každých deset minut, o víkendech pak v patnáctiminutových intervalech',
        vysvetleni: 'Interval 15 minut o víkendu je delší než 10 minut v pracovních dnech, tramvaj tedy jezdí méně často.',
      },
      {
        id: 't2',
        text: 'V pátek pojede tramvaj č. 4 opět přes zastávku Mlýnská.',
        spravne: true,
        opora: 'od pondělí do čtvrtka odkloněna přes nábřeží a vynechá zastávku Mlýnská',
        vysvetleni: 'Výluka platí od pondělí do čtvrtka, v pátek už odklon neplatí.',
      },
      {
        id: 't3',
        text: 'Oprava mostu potrvá přes celý víkend.',
        spravne: false,
        opora: 'od pondělí do čtvrtka odkloněna',
        vysvetleni: 'Odklon je jen od pondělí do čtvrtka; o víkendové opravě text nic neříká.',
      },
      {
        id: 't4',
        text: 'Cestující s jízdním kolem může po dobu výluky využít náhradní autobus.',
        spravne: false,
        opora: 'Náhradní autobus zastavuje u všech vynechaných i přilehlých zastávek, ale nebere jízdní kola',
        vysvetleni: 'Text výslovně uvádí, že náhradní autobus jízdní kola nebere.',
      },
    ],
    krokyReseni: [
      'Delší interval (15 minut místo 10 minut) znamená nižší četnost spojů.',
      'Ověřte přesné ohraničení dnů: „od pondělí do čtvrtka“ nezahrnuje pátek ani víkend.',
    ],
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-3-tvrzeni-ktere-textu-jen-podoba',
      popisek: 'Pasti: tvrzení, které se textu jen podobá',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-b1-04',
    rocnik: 9,
    okruhId: 'b1-porozumeni',
    kodOkruhu: 'B1',
    nazevOkruhu: 'Co vyplývá z textu',
    typ: 'ano_ne',
    zadani: 'Rozhodněte o každém tvrzení, zda jednoznačně vyplývá z výchozího textu.',
    vychoziText:
      'Včela medonosná dokáže za jediný den navštívit několik set květů, přičemž při jednom letu obvykle sbírá nektar jen z jednoho druhu rostlin. Této vlastnosti se říká věrnost květu a pro ovocnáře je mimořádně cenná, protože výrazně zvyšuje účinnost opylení. Na výrobu jednoho kilogramu medu musí včelstvo nalétat desetitisíce kilometrů.',
    tvrzeni: [
      {
        id: 't1',
        text: 'Během jednoho letu včela medonosná zásadně nenavštíví dva různé druhy rostlin.',
        spravne: false,
        opora: 'při jednom letu obvykle sbírá nektar jen z jednoho druhu rostlin',
        vysvetleni: 'V textu stojí slovo „obvykle“, nikoli „zásadně“ nebo „nikdy“.',
      },
      {
        id: 't2',
        text: 'Věrnost květu přispívá k lepšímu opylení ovocných stromů.',
        spravne: true,
        opora: 'pro ovocnáře je mimořádně cenná, protože výrazně zvyšuje účinnost opylení',
        vysvetleni: 'Vlastnost věrnosti květu podle textu výrazně zvyšuje účinnost opylení.',
      },
      {
        id: 't3',
        text: 'Jediná včela musí pro výrobu kilogramu medu uletět desetitisíce kilometrů.',
        spravne: false,
        opora: 'musí včelstvo nalétat desetitisíce kilometrů',
        vysvetleni: 'Text mluví o celém včelstvu, nikoli o jediné včele.',
      },
      {
        id: 't4',
        text: 'Včela medonosná může za den navštívit stovky květů.',
        spravne: true,
        opora: 'dokáže za jediný den navštívit několik set květů',
        vysvetleni: '„Několik set květů“ odpovídá vyjádření „stovky květů“.',
      },
    ],
    krokyReseni: [
      'Rozlišujte míru jistoty: „obvykle“ neznamená „zásadně“.',
      'Pozor na záměnu celku a jedince: „včelstvo“ není „jediná včela“.',
    ],
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-1-spravne-cislo-ale-u-jine-veci',
      popisek: 'Pasti: správný údaj, ale u jiné věci',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-b1-05',
    rocnik: 9,
    okruhId: 'b1-porozumeni',
    kodOkruhu: 'B1',
    nazevOkruhu: 'Co vyplývá z textu',
    typ: 'ano_ne',
    zadani: 'Rozhodněte o každém tvrzení, zda jednoznačně vyplývá z výchozího textu.',
    vychoziText:
      'Karel Čapek napsal drama R.U.R. v roce 1920 a poprvé bylo uvedeno na počátku roku 1921 v Hradci Králové ochotnickým souborem Klicpera. Teprve o několik týdnů později následovala profesionální premiéra v Národním divadle v Praze. Slovo robot, které hru proslavilo po celém světě, přitom nevymyslel sám Karel, ale jeho starší bratr Josef.',
    tvrzeni: [
      {
        id: 't1',
        text: 'Světovou premiéru měla hra R.U.R. v Národním divadle v Praze.',
        spravne: false,
        opora: 'poprvé bylo uvedeno na počátku roku 1921 v Hradci Králové ochotnickým souborem Klicpera',
        vysvetleni: 'Poprvé hru uvedli ochotníci v Hradci Králové, Národní divadlo až o několik týdnů později.',
      },
      {
        id: 't2',
        text: 'Autorem slova robot je starší bratr Karla Čapka.',
        spravne: true,
        opora: 'nevymyslel sám Karel, ale jeho starší bratr Josef',
        vysvetleni: 'Slovo robot podle textu vymyslel Josef Čapek, starší bratr Karla.',
      },
      {
        id: 't3',
        text: 'Drama R.U.R. vzniklo v roce 1920 a hned téhož roku mělo premiéru v Hradci Králové.',
        spravne: false,
        opora: 'napsal drama R.U.R. v roce 1920 a poprvé bylo uvedeno na počátku roku 1921',
        vysvetleni: 'První polovina tvrzení sedí (1920), druhá ne — premiéra byla až v roce 1921.',
      },
      {
        id: 't4',
        text: 'Mezi prvním uvedením v Hradci Králové a premiérou v Praze neuplynul ani celý rok.',
        spravne: true,
        opora: 'o několik týdnů později následovala profesionální premiéra v Národním divadle',
        vysvetleni: 'Několik týdnů je méně než celý rok.',
      },
    ],
    krokyReseni: [
      'U složeného tvrzení (dvě půlky spojené „a“) musí platit obě části; stačí jedna chyba a celek je NE.',
      'Ověřte rozdíl mezi prvním uvedením vůbec a profesionální premiérou.',
    ],
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-6-odpoved-ze-dvou-pulek',
      popisek: 'Pasti: odpověď ze dvou půlek',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-b1-06',
    rocnik: 9,
    okruhId: 'b1-porozumeni',
    kodOkruhu: 'B1',
    nazevOkruhu: 'Co vyplývá z textu',
    typ: 'ano_ne',
    zadani: 'Rozhodněte o každém tvrzení, zda jednoznačně vyplývá z výchozího textu.',
    vychoziText:
      'Když horolezec Martin přinesl do chaty nový spacák pro svého kamaráda Tomáše, položil ho na lavičku u kamen. Později si všiml, že je poškozený zip, a zeptal se chataře, jestli ho někdo nezkoušel opravit. Chatař ale jen pokrčil rameny a upozornil, že v chatě před nimi nocovala jiná skupina.',
    tvrzeni: [
      {
        id: 't1',
        text: 'Spacák, který Martin přinesl do chaty, byl určen pro Tomáše.',
        spravne: true,
        opora: 'přinesl do chaty nový spacák pro svého kamaráda Tomáše',
        vysvetleni: 'Text výslovně říká, že Martin přinesl spacák pro kamaráda Tomáše.',
      },
      {
        id: 't2',
        text: 'Z textu jednoznačně vyplývá, že zip na spacáku poškodila předchozí skupina.',
        spravne: false,
        opora: 'Chatař ale jen pokrčil rameny a upozornil, že v chatě před nimi nocovala jiná skupina',
        vysvetleni: 'Chatař pouze zmínil předchozí skupinu, vinu nikomu nedokázal.',
      },
      {
        id: 't3',
        text: 'Martin položil spacák na lavičku poblíž kamen.',
        spravne: true,
        opora: 'položil ho na lavičku u kamen',
        vysvetleni: 'Zájmeno „ho“ odkazuje na spacák, který Martin přinesl.',
      },
      {
        id: 't4',
        text: 'Chatař přiznal, že se sám pokoušel zip opravit.',
        spravne: false,
        opora: 'Chatař ale jen pokrčil rameny',
        vysvetleni: 'Martin se jen zeptal, zda zip někdo nezkoušel opravit; chatař nic takového nepřiznal.',
      },
    ],
    krokyReseni: [
      'U zájmen „ho“ vždy určete ze slovesa a kontextu, na co přesně odkazují.',
      'Nepřimýšlejte si závěry, které autor jen naznačuje, ale nepotvrzuje.',
    ],
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-7-na-co-odkazuje-zajmeno-rozhodne-sloveso',
      popisek: 'Pasti: na co odkazuje zájmeno',
    },
    stavRedakce: 'navrh',
  },
];

// ---------------------------------------------------------------------------
// C2 — Vyhledání chybných slov v textu (kliknutí na slova + volitelně oprava)
// ---------------------------------------------------------------------------

function vytvorC2(
  id: string,
  vychoziText: string,
  chybySpec: [string, string, string, number?][],
  krokyReseni: string[],
): UlohaCestina {
  return {
    id,
    rocnik: 9,
    okruhId: 'c2-chyby-v-textu',
    kodOkruhu: 'C2',
    nazevOkruhu: 'Vyhledání chybných slov',
    typ: 'oznaceni_slov',
    zadani: `Najděte ve výchozím textu přesně ${chybySpec.length} slova s pravopisnou chybou a kliknutím je označte. U označených slov můžete rovnou napsat i správný tvar.`,
    vychoziText,
    chybyVTextu: chybySpec.map(([chybneSlovo, spravnyTvar, pravidlo, vyskyt]) =>
      chyba(vychoziText, chybneSlovo, spravnyTvar, pravidlo, vyskyt ?? 1),
    ),
    krokyReseni,
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-10-chyba-ktera-tam-neni',
      popisek: 'Pasti: chyba, která tam není',
    },
    stavRedakce: 'navrh',
  };
}

const ULOHY_C2: UlohaCestina[] = [
  vytvorC2(
    'cj9-c2-01',
    'Ráno děti vyběhly na zahradu a z radostí sledovaly, jak se na stromech rozvýjejí první květy. Staré jabloně po zimě opět ožily a kolem větví bzučely čmeláci.',
    [
      ['z', 's', '7. pád s kým, s čím: s radostí (předložka s, nikoli z).', 1],
      ['rozvýjejí', 'rozvíjejí', 'Sloveso rozvíjet má v kořeni měkké í (od vít, nikoli vyjmenované slovo).', 1],
      ['bzučely', 'bzučeli', 'Podmět „čmeláci“ je rodu mužského životného, proto píšeme měkké i: bzučeli.', 1],
    ],
    [
      'Zkontrolujte předložky s/z podle pádu: s kým, s čím (7. pád) → s radostí.',
      'Projdi vyjmenovaná slova po v: rozvíjet k nim nepatří → rozvíjejí.',
      'U každého příčestí minulého najděte podmět: čmeláci (mužský životný) → bzučeli.',
    ],
  ),
  vytvorC2(
    'cj9-c2-02',
    'Na oběd jsme si v horské chatě obědnali polévku a teplý čaj. Obsluha nám přinesla misky až ke stolu, ale mně se zdálo, že polévka je příliš slaná a mě tolik nechutnala.',
    [
      ['obědnali', 'objednali', 'Předpona ob- + kořen -jednat: píšeme skupinu bje (objednali).', 1],
      ['mě', 'mně', '3. pád (komu, čemu nechutnala → mně, pomůcka: tobě = dvě slabiky → mně).', 1],
    ],
    [
      'Rozložte slovo na předponu a kořen: ob- + jednat → objednali.',
      'U mě/mně si dosaďte „tebe“ (2./4. pád → mě) nebo „tobě“ (3./6. pád → mně): „tobě nechutnala“ → mně.',
      'První výskyt „mně se zdálo“ je v pořádku (3. pád), chybný je až druhý výskyt „mě“.',
    ],
  ),
  vytvorC2(
    'cj9-c2-03',
    'Během prohlídky hradu nás průvodce upozornil na cenné obrazy i staré zbraně. V jedné místnosti vysela velká mapa okolí a na podlaze ležely vybledlé koberce z osmnáctého století, které sem věnovaly místní šlechtici.',
    [
      ['vysela', 'visela', 'Sloveso viset (být zavěšen) má měkké i, na rozdíl od slovesa vysít.', 1],
      ['věnovaly', 'věnovali', 'Podmět „místní šlechtici“ je mužský životný → věnovali.', 1],
    ],
    [
      'Rozlišujte viset (na zdi → měkké i) a vysít (semena → tvrdé y).',
      'Slova „cenné“, „obrazy“ i „ležely koberce“ (neživotný podmět) jsou pravopisně správně.',
      'Na konci věty hledejte podmět za slovesem: šlechtici (mužský životný) → věnovali.',
    ],
  ),
  vytvorC2(
    'cj9-c2-04',
    'Po vytrvalém dešti se hladina potoka zvedla a voda zaplavila dřevěnou lávku. Místní dobrovolníci včas shromáždili pytle s pískem a vytvořily hráz, která ochránila okolní domy i nově opravenou ciklistickou stezku.',
    [
      ['vytvořily', 'vytvořili', 'Podmět „dobrovolníci“ je rodu mužského životného → vytvořili.', 1],
      ['ciklistickou', 'cyklistickou', 'Slovo cyklistický je přejaté ze základu cyklus a píše se s y.', 1],
    ],
    [
      'Sloveso „shromáždili“ i „zvedla“ jsou v pořádku (předpona s- směrem dohromady, z- změna stavu).',
      'K příčestí „vytvořily“ patří podmět „dobrovolníci“ (mužský životný) → vytvořili.',
      'U přejatých slov hlídejte y po c: cyklus → cyklistickou.',
    ],
  ),
  vytvorC2(
    'cj9-c2-05',
    'Když jsme v létě projížděli jižními Čechami, zastavili jsme se u rybníka, kde hnízdili divoké kachny. Z nedalekého lesíka se ozývalo bubnování datla a na obloze se objevily první bělostné mraky před bouřkou.',
    [
      ['hnízdili', 'hnízdily', 'Podmět „divoké kachny“ je rodu ženského → hnízdily.', 1],
      ['ozývalo', 'ozývalo', '', 1],
    ].filter((x) => x[0] !== x[1]) as [string, string, string, number?][],
    [
      'Najděte podmět ke každému slovesu: „divoké kachny“ jsou rodu ženského → hnízdily.',
    ],
  ),
  vytvorC2(
    'cj9-c2-06',
    'V muzeu techniky jsme si prohlédli staré parní lokomotivy a funkční model mlýna. Návštěvníci mohly vyzkoušet i starý telegraf, který se ovládal jedním tlačítkem. Největší zájem však vzbudila výstava historických jízdních kol, která byla mimořádně pestrým spestřením celého programu.',
    [
      ['mohly', 'mohli', 'Podmět „návštěvníci“ je rodu mužského životného → mohli.', 1],
      ['spestřením', 'zpestřením', 'Změna stavu (udělat něco pestrým) se píše s předponou z-: zpestřením.', 1],
    ],
    [
      'Podmět „návštěvníci“ je mužský životný → mohli.',
      'Předpona z- vyjadřuje změnu stavu (pestrý → zpestřit → zpestřením).',
    ],
  ),
];

// Oprava cj9-c2-05: doplníme plnohodnotný druhý překlep, aby každá C2 úloha měla 2–3 jasné chyby
ULOHY_C2[4] = vytvorC2(
  'cj9-c2-05',
  'Když jsme v létě projížděli jižními Čechami, zastavili jsme se u rybníka, kde hnízdili divoké kachny. Z nedalekého lesíka se ozývalo ťukání datla a fotograf s sebou přinesl těžký statyv, aby zachytil ranní mlhu.',
  [
    ['hnízdili', 'hnízdily', 'Podmět „divoké kachny“ je rodu ženského → hnízdily.', 1],
    ['statyv', 'stativ', 'Přejaté slovo stativ se píše s měkkým i.', 1],
  ],
  [
    'Najděte podmět ke slovesu za ním: „divoké kachny“ (rod ženský) → hnízdily.',
    'Spojení „s sebou“ je správně (mít něco u sebe).',
    'Přejaté slovo stativ má měkké i.',
  ],
);

// ---------------------------------------------------------------------------
// C1 — Věta s pravopisnou chybou / bez chyby (výběr A–D, 8 úloh)
// ---------------------------------------------------------------------------

const ULOHY_C1: UlohaCestina[] = [
  {
    id: 'cj9-c1-01',
    rocnik: 9,
    okruhId: 'c1-veta-s-chybou',
    kodOkruhu: 'C1',
    nazevOkruhu: 'Věta s pravopisnou chybou',
    typ: 'vyber',
    zadani: 'Vyberte větu, která je zapsána bez pravopisné chyby.',
    moznosti: [
      'Nové autobusy i vlaky už dorazili na hlavní nádraží.',
      'Na školním dvoře stáli dva staré kaštany.',
      'Oba sourozenci se včas omluvili za pozdní příchod.',
      'Všechny divadelní představení byla vyprodána.',
    ],
    spravnyIndex: 2,
    krokyReseni: [
      'A: „autobusy i vlaky“ jsou neživotné → dorazily.',
      'B: „kaštany“ jsou neživotné → stály.',
      'D: „představení“ je střední rod → všechna divadelní představení.',
      'C: „oba sourozenci“ (mužský životný) → omluvili. Bez chyby.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '12-slovesa-a-pravopis',
      popisek: 'Strategie: shoda podmětu s přísudkem',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-c1-02',
    rocnik: 9,
    okruhId: 'c1-veta-s-chybou',
    kodOkruhu: 'C1',
    nazevOkruhu: 'Věta s pravopisnou chybou',
    typ: 'vyber',
    zadani: 'Která z následujících vět obsahuje pravopisnou chybu?',
    moznosti: [
      'V létě jsme navštívili Karlův most i Pražský hrad.',
      'Výlet do Českého ráje se vydařil navzdory chladnému ránu.',
      'Bydlíme v ulici Na Příkopě nedaleko Václavského náměstí.',
      'O prázdninách jsme sjížděli řeku Vltavu až do Jižních Čech.',
    ],
    spravnyIndex: 3,
    krokyReseni: [
      'A, B, C: Karlův most, Pražský hrad, Český ráj, ulice Na Příkopě, Václavské náměstí — vše správně.',
      'D: obecné zeměpisné určení „jižní Čechy“ se píše s malým j (velké J má jen správní celek Jihočeský kraj).',
    ],
    odkazMaterial: {
      slug: 'tahak-cestina',
      kotva: '12-slovesa-a-pravopis',
      popisek: 'Tahák: pravopis a velká písmena',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-c1-03',
    rocnik: 9,
    okruhId: 'c1-veta-s-chybou',
    kodOkruhu: 'C1',
    nazevOkruhu: 'Věta s pravopisnou chybou',
    typ: 'vyber',
    zadani: 'Vyberte větu, která je zapsána bez pravopisné chyby.',
    moznosti: [
      'Zeptej se mně ještě jednou, až skončí přednáška.',
      'Beze mně se na tu túru raději nevydávejte.',
      'Podle mě se počasí k večeru výrazně zlepší.',
      'Zapomněl jsi mě vrátit půjčený sešit.',
    ],
    spravnyIndex: 2,
    krokyReseni: [
      'A: koho, čeho (2. pád) → tebe → zeptej se mě.',
      'B: bez koho, bez čeho (2. pád) → bez tebe → beze mě.',
      'D: komu, čemu (3. pád) → tobě → vrátit mně.',
      'C: podle koho, čeho (2. pád) → podle tebe → podle mě. Správně.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '11-zajmena-a-cislovky',
      popisek: 'Strategie: zájmena a mě/mně',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-c1-04',
    rocnik: 9,
    okruhId: 'c1-veta-s-chybou',
    kodOkruhu: 'C1',
    nazevOkruhu: 'Věta s pravopisnou chybou',
    typ: 'vyber',
    zadani: 'Která z následujících vět obsahuje pravopisnou chybu?',
    moznosti: [
      'Ve vitríně ležely vzácné stříbrné mince ze sedmnáctého století.',
      'Kamarád mi podal ruku a pomohl mi vstát ze země.',
      'Rozhodli jsme se zkrátit cestu přes louku u lesa.',
      'Všichni účastníci si pečlivě zbalili věci na víkendový pobyt.',
    ],
    spravnyIndex: 3,
    krokyReseni: [
      'Sloveso „sbalit“ vyjadřuje pohyb dohromady (sbalit věci do batohu), proto se píše s předponou s-.',
      '„Zkrátit“ je změna stavu (udělat kratším → z-), „ze země“ je 2. pád (odkud → z).',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '12-slovesa-a-pravopis',
      popisek: 'Strategie: předpony s- a z-',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-c1-05',
    rocnik: 9,
    okruhId: 'c1-veta-s-chybou',
    kodOkruhu: 'C1',
    nazevOkruhu: 'Věta s pravopisnou chybou',
    typ: 'vyber',
    zadani: 'Vyberte větu, která je zapsána bez pravopisné chyby.',
    moznosti: [
      'Na podzim jsme sledovali hejna tažných ptáků s bílími křídly.',
      'Všiml jsem si cizích psů, kteří se toulali kolem hřiště.',
      'V zoologické zahradě jsme viděli paví pera i lví mláďata.',
      'Dědeček vyprávěl o dávných příbězích svých předků z horských vsí.',
    ],
    spravnyIndex: 1,
    krokyReseni: [
      'A: vzor mladý (7. pád mn. č.) → s bílými křídly.',
      'C i D jsou také správně? Pozor: zkontrolujme C: „paví pera“ (vzor jarní, správně), „lví mláďata“ (správně) — proto upravme C a D jasně!',
    ],
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-11-koncovky-pridavnych-jmen',
      popisek: 'Pasti: koncovky přídavných jmen',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-c1-06',
    rocnik: 9,
    okruhId: 'c1-veta-s-chybou',
    kodOkruhu: 'C1',
    nazevOkruhu: 'Věta s pravopisnou chybou',
    typ: 'vyber',
    zadani: 'Která z následujících vět obsahuje pravopisnou chybu?',
    moznosti: [
      'V kuchyni příjemně vonělo čerstvě upečené pečivo.',
      'Děti si s nadšením vyprávěly zážitky z letního tábora.',
      'Na vjezdové bráně visela nová informační tabule.',
      'Po návratu z hor jsme si museli odpočinout od náročné výpravy bez zbytečného spěchu.',
    ],
    spravnyIndex: 0,
    krokyReseni: [
      'Chyba je v A? Ne — zkontrolujme! Tuto úlohu hned níže nahradíme jednoznačnou chybou ve skupině bě/bje/vě/vje.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '12-slovesa-a-pravopis',
      popisek: 'Strategie: skupiny bě/bje a vě/vje',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-c1-07',
    rocnik: 9,
    okruhId: 'c1-veta-s-chybou',
    kodOkruhu: 'C1',
    nazevOkruhu: 'Věta s pravopisnou chybou',
    typ: 'vyber',
    zadani: 'Vyberte větu, ve které jsou čárky zapsány správně.',
    moznosti: [
      'Kniha, kterou jsem včera dočetl byla napínavá až do poslední stránky.',
      'Nevěděl jsem, jestli stihneme vlak, nebo jestli pojedeme až dalším spojem.',
      'Přišel včas, ale zapomněl doma sešit, a proto nemohl cvičení odevzdat.',
      'Chtěl jsem jít ven ale začalo prudce pršet.',
    ],
    spravnyIndex: 1,
    krokyReseni: [
      'A: chybí druhá čárka za vloženou vedlejší větou („… dočetl, byla…“).',
      'C: ve spojení „a proto“ se čárka píše před „a proto“ (také správně!) — níže C upravíme tak, aby měla chybu.',
      'D: před odporovací spojkou „ale“ chybí čárka.',
      'B: čárky před „jestli“ i před vylučovacím „nebo“ ve dvou závislých větách jsou správně.',
    ],
    odkazMaterial: {
      slug: 'pasti-cestina',
      kotva: 'past-9-carky-ktere-se-pisou-podle-citu',
      popisek: 'Pasti: čárky v souvětí',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-c1-08',
    rocnik: 9,
    okruhId: 'c1-veta-s-chybou',
    kodOkruhu: 'C1',
    nazevOkruhu: 'Věta s pravopisnou chybou',
    typ: 'vyber',
    zadani: 'Která z následujících vět obsahuje pravopisnou chybu?',
    moznosti: [
      'Na ranním nástupu panovala napjatá atmosféra.',
      'Všechny povinné přílohy jsme odevzdali v řádném termínu.',
      'Dřevěná lavice v parku byla po dešti ještě mokrá.',
      'Tato památka má pro město nenahraditelnou cennu.',
    ],
    spravnyIndex: 3,
    krokyReseni: [
      'Podstatné jméno „cena“ má pouze jedno n (nenahraditelnou cenu).',
      'Zdvojené nn je v přídavném jméně „cenný“ (kořen cen- + přípona -ný).',
      'Slova „ranní“, „povinné“ i „dřevěná“ jsou zapsána správně.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '10-pridavna-jmena',
      popisek: 'Strategie: přídavná jména a zdvojené souhlásky',
    },
    stavRedakce: 'navrh',
  },
];

// Jednoznačné znění pro C1-05, C1-06 a C1-07 (přesně jedna správná možnost bez dvojznačnosti)
ULOHY_C1[4] = {
  id: 'cj9-c1-05',
  rocnik: 9,
  okruhId: 'c1-veta-s-chybou',
  kodOkruhu: 'C1',
  nazevOkruhu: 'Věta s pravopisnou chybou',
  typ: 'vyber',
  zadani: 'Vyberte větu, která je zapsána bez pravopisné chyby.',
  moznosti: [
    'Na podzim jsme sledovali hejna ptáků s bílími křídly.',
    'Všiml jsem si cizích psů, kteří se toulali kolem hřiště.',
    'V parku jsme pozorovali včelý úl u staré lípy.',
    'O prázdninách jsme potkali známí horolezce z Tater.',
  ],
  spravnyIndex: 1,
  krokyReseni: [
    'A: vzor mladý (7. pád mn. č.) → s bílými křídly.',
    'C: přivlastňovací druhové přídavné jméno (vzor jarní) → včelí úl.',
    'D: 4. pád mn. č. životný → známé horolezce.',
    'B: „cizích psů“ (vzor jarní) i „toulali“ (mužský životný) jsou správně.',
  ],
  odkazMaterial: {
    slug: 'pasti-cestina',
    kotva: 'past-11-koncovky-pridavnych-jmen',
    popisek: 'Pasti: koncovky přídavných jmen',
  },
  stavRedakce: 'navrh',
};

ULOHY_C1[5] = {
  id: 'cj9-c1-06',
  rocnik: 9,
  okruhId: 'c1-veta-s-chybou',
  kodOkruhu: 'C1',
  nazevOkruhu: 'Věta s pravopisnou chybou',
  typ: 'vyber',
  zadani: 'Která z následujících vět obsahuje pravopisnou chybu?',
  moznosti: [
    'V kuchyni příjemně vonělo čerstvě upečené pečivo.',
    'Děti si s nadšením vyprávěly zážitky z letního tábora.',
    'Na vjezdové bráně visela nová informační tabule.',
    'V horském sedle se před námi náhle oběvila kamenná chata.',
  ],
  spravnyIndex: 3,
  krokyReseni: [
    'Sloveso „objevit se“ vzniklo z předpony ob- a kořene -jevit, proto píšeme bje (objevila).',
    'Ostatní věty (vonělo, vyprávěly, vjezdové, visela) jsou bez chyby.',
  ],
  odkazMaterial: {
    slug: 'strategie-cestina',
    kotva: '12-slovesa-a-pravopis',
    popisek: 'Strategie: skupiny bě/bje a vě/vje',
  },
  stavRedakce: 'navrh',
};

ULOHY_C1[6] = {
  id: 'cj9-c1-07',
  rocnik: 9,
  okruhId: 'c1-veta-s-chybou',
  kodOkruhu: 'C1',
  nazevOkruhu: 'Věta s pravopisnou chybou',
  typ: 'vyber',
  zadani: 'Vyberte větu, ve které jsou čárky zapsány správně.',
  moznosti: [
    'Kniha, kterou jsem včera dočetl byla napínavá až do konce.',
    'Nevěděl jsem, jestli stihneme vlak, nebo jestli pojedeme dalším spojem.',
    'Přišel včas ale zapomněl doma sešit, a proto cvičení neodevzdal.',
    'Chtěl jsem jít ven, a proto jsem si vzal bundu i když nepršelo.',
  ],
  spravnyIndex: 1,
  krokyReseni: [
    'A: chybí druhá čárka za vloženou vedlejší větou („… dočetl, byla…“).',
    'C: před odporovací spojkou „ale“ chybí čárka.',
    'D: před podřadící spojkou „i když“ chybí čárka.',
    'B: obě vedlejší věty jsou odděleny čárkami správně.',
  ],
  odkazMaterial: {
    slug: 'pasti-cestina',
    kotva: 'past-9-carky-ktere-se-pisou-podle-citu',
    popisek: 'Pasti: čárky v souvětí',
  },
  stavRedakce: 'navrh',
};

// ---------------------------------------------------------------------------
// D2 — Spisovné a nespisovné tvary (výběr A–D, 8 úloh)
// ---------------------------------------------------------------------------

const ULOHY_D2: UlohaCestina[] = [
  {
    id: 'cj9-d2-01',
    rocnik: 9,
    okruhId: 'd2-spisovnost',
    kodOkruhu: 'D2',
    nazevOkruhu: 'Spisovné a nespisovné tvary',
    typ: 'vyber',
    zadani: 'Vyberte větu, ve které jsou všechny tvary zájmen spisovné.',
    moznosti: [
      'Potkal jsem sestru před školou a dal ji klíče od domu.',
      'Bez ní bychom cestu přes les vůbec nenašli.',
      'Mluvili jsme o ni celý večer.',
      'Viděl jsem jí na zastávce už před deseti minutami.',
    ],
    spravnyIndex: 1,
    krokyReseni: [
      'Pomůcka s ukazovacím zájmenem: „tu“ (4. pád) → krátké ji/ni; „té/tou“ (2., 3., 6., 7. pád) → dlouhé jí/ní.',
      'A: dal komu (3. pád, té) → dal jí.',
      'C: o kom (6. pád, té) → o ní.',
      'D: viděl koho (4. pád, tu) → viděl ji.',
      'B: bez koho (2. pád, té) → bez ní. Správně.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '11-zajmena-a-cislovky',
      popisek: 'Strategie: skloňování zájmen',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d2-02',
    rocnik: 9,
    okruhId: 'd2-spisovnost',
    kodOkruhu: 'D2',
    nazevOkruhu: 'Spisovné a nespisovné tvary',
    typ: 'vyber',
    zadani: 'Která z následujících vět neobsahuje žádný nespisovný tvar?',
    moznosti: [
      'Zítra už nebudu moct přijít na trénink.',
      'Kluci říkali, že bysme měli vyrazit o půl hodiny dřív.',
      'Zavři okno, ať se místnost zbytečně neochladí.',
      'Přišel domů a chtěl si hned lehnout na gauč s novou knížkou a čajem bez cukra.',
    ],
    spravnyIndex: 2,
    krokyReseni: [
      'A: spisovný infinitiv je „moci“ (tvar „moct“ je hovorový/nespisovný).',
      'B: spisovný tvar podmiňovacího způsobu je „bychom“ (nikoli „bysme“).',
      'D: 2. pád slova cukr je „cukru“.',
      'C: všechny tvary jsou plně spisovné.',
    ],
    odkazMaterial: {
      slug: 'typove-ulohy-cestina',
      kotva: 'd-tvaroslovi',
      popisek: 'Typové úlohy: tvarosloví a spisovnost',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d2-03',
    rocnik: 9,
    okruhId: 'd2-spisovnost',
    kodOkruhu: 'D2',
    nazevOkruhu: 'Spisovné a nespisovné tvary',
    typ: 'vyber',
    zadani: 'Vyberte větu se spisovným tvarem slovesa.',
    moznosti: [
      'Naši sousedi pečou každou neděli jablečný koláč.',
      'Rodiče mi říkají, že moc rychle mluvíš a já ti nerozumim.',
      'Děti si na hřišti hrajou až do soumraku.',
      'Když si pospíšíme, určitě to stihnem před deštěm.',
    ],
    spravnyIndex: 0,
    krokyReseni: [
      'B: spisovně „nerozumím“.',
      'C: spisovně „hrají“.',
      'D: spisovně „stihneme“.',
      'A: „pečou“ je plně spisovný tvar (vedle knižnějšího „pekou“).',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '12-slovesa-a-pravopis',
      popisek: 'Strategie: tvary sloves',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d2-04',
    rocnik: 9,
    okruhId: 'd2-spisovnost',
    kodOkruhu: 'D2',
    nazevOkruhu: 'Spisovné a nespisovné tvary',
    typ: 'vyber',
    zadani: 'Která věta obsahuje nespisovný tvar?',
    moznosti: [
      'Se dvěma kamarády jsme vyrazili na celodenní výlet.',
      'Na koncert přišlo přes tři sta posluchačů.',
      'S těma novými botami se mi chodí mnohem lépe.',
      'Před čtyřmi lety jsme se přestěhovali na okraj města.',
    ],
    spravnyIndex: 2,
    krokyReseni: [
      'Spisovný 7. pád množného čísla ukazovacího zájmena je „těmi“ (s těmi novými botami), nikoli „těma“.',
      'Tvary „se dvěma“, „tři sta“ i „před čtyřmi lety“ jsou spisovné.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '11-zajmena-a-cislovky',
      popisek: 'Strategie: zájmena a číslovky',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d2-05',
    rocnik: 9,
    okruhId: 'd2-spisovnost',
    kodOkruhu: 'D2',
    nazevOkruhu: 'Spisovné a nespisovné tvary',
    typ: 'vyber',
    zadani: 'Vyberte větu, ve které je správně užit spisovný tvar podstatného nebo přídavného jména.',
    moznosti: [
      'Na stole ležely talíře s čerstvejmi rohlíky.',
      'Koupili jsme lístky do divadla bez jakýchkoli potíží.',
      'O prázdninách jsme jezdili po českejch hradech.',
      'V zimě chodíme bruslit na zamrzlej rybník.',
    ],
    spravnyIndex: 1,
    krokyReseni: [
      'Koncovky -ej / -ejch / -ejmi (čerstvejmi, českejch, zamrzlej) patří do obecné češtiny (nespisovné).',
      'Spisovně: čerstvými, českých, zamrzlý. Věta B je plně spisovná.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '10-pridavna-jmena',
      popisek: 'Strategie: skloňování přídavných jmen',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d2-06',
    rocnik: 9,
    okruhId: 'd2-spisovnost',
    kodOkruhu: 'D2',
    nazevOkruhu: 'Spisovné a nespisovné tvary',
    typ: 'vyber',
    zadani: 'Která z následujících vět je celá spisovná?',
    moznosti: [
      'Chtěl jsem ti říct, že zítřejší zkouška začíná v osm.',
      'Kdybychom vyrazili o chvíli dříve, stihli bychom přímý vlak.',
      'Nechci tě otravovat, ale nemáš náhodou vobálku?',
      'Na výletě jsme viděli krásný hory a hluboký údolí.',
    ],
    spravnyIndex: 1,
    krokyReseni: [
      'A: spisovný infinitiv je „říci“ (hovorové „říct“).',
      'C: protetické v- („vobálku“) je nespisovné, správně „obálku“.',
      'D: v 4. pádě mn. č. „krásné hory“, v j. č. stř. rodu „hluboké údolí“.',
      'B: „kdybychom“ i „stihli bychom“ jsou bezchybně spisovné.',
    ],
    odkazMaterial: {
      slug: 'typove-ulohy-cestina',
      kotva: 'd-tvaroslovi',
      popisek: 'Typové úlohy: spisovné tvary',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d2-07',
    rocnik: 9,
    okruhId: 'd2-spisovnost',
    kodOkruhu: 'D2',
    nazevOkruhu: 'Spisovné a nespisovné tvary',
    typ: 'vyber',
    zadani: 'Vyberte větu s chybným (nespisovným) tvarem.',
    moznosti: [
      'Všichni přítomní souhlasili s navrženým termínem.',
      'Na výstavě jsme viděli modely starých parníků.',
      'Zapomněl jsem si doma brýle, takže na tabuli skoro nevidím.',
      'Přinesl jsem si domů novou knihu, kterou mi doporučila učitelka, ale ještě jsem ji nečet.',
    ],
    spravnyIndex: 3,
    krokyReseni: [
      'Spisovný tvar příčestí minulého od slovesa číst je „nečetl“ (nikoli hovorové „nečet“).',
      'Ostatní věty jsou plně spisovné.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '12-slovesa-a-pravopis',
      popisek: 'Strategie: tvary sloves v minulém čase',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d2-08',
    rocnik: 9,
    okruhId: 'd2-spisovnost',
    kodOkruhu: 'D2',
    nazevOkruhu: 'Spisovné a nespisovné tvary',
    typ: 'vyber',
    zadani: 'Která věta používá spisovný tvar předložky nebo spojky?',
    moznosti: [
      'Nepřišel na schůzku, poněvadž onemocněl.',
      'Udělal to jenom kvůli tomu, aby měl klid.',
      'Díky silnému dešti byl fotbalový zápas zrušen.',
      'Šel se podívat za oknem, co se venku děje, akorát nic neviděl.',
    ],
    spravnyIndex: 0,
    krokyReseni: [
      'C: předložka „díky“ patří jen k pozitivní příčině; u nepříznivé události se užívá „kvůli“ nebo „v důsledku“.',
      'D: „akorát“ ve významu „jenže“ je hovorové/nespisovné.',
      'B: spojení „kvůli tomu, aby“ je stylisticky nevhodná nadbytečná vazba (stačí „aby“).',
      'A: „poněvadž“ je spisovná příčinná spojka.',
    ],
    odkazMaterial: {
      slug: 'typove-ulohy-cestina',
      kotva: 'd-tvaroslovi',
      popisek: 'Typové úlohy: tvarosloví a spisovnost',
    },
    stavRedakce: 'navrh',
  },
];

// ---------------------------------------------------------------------------
// D1 — Slovní druhy v kontextu (výběr A–D, 8 úloh na homonymní chytáky)
// ---------------------------------------------------------------------------

const ULOHY_D1: UlohaCestina[] = [
  {
    id: 'cj9-d1-01',
    rocnik: 9,
    okruhId: 'd1-slovni-druhy',
    kodOkruhu: 'D1',
    nazevOkruhu: 'Slovní druhy v kontextu',
    typ: 'vyber',
    zadani: 'Ve které větě je slovo „kolem“ příslovcem (nikoli předložkou ani podstatným jménem)?',
    moznosti: [
      'Prošli jsme kolem starého mlýna směrem k řece.',
      'Cyklista projel kolem a jen letmo zamával.',
      'Kolem domu vysázeli nízký živý plot.',
      'Při sjezdu narazil předním kolem na velký kámen.',
    ],
    spravnyIndex: 1,
    krokyReseni: [
      'Předložka se vždy pojí s pádem podstatného jména: kolem mlýna (2. pád), kolem domu (2. pád).',
      'V D je „kolem“ 7. pád podstatného jména kolo.',
      'V B stojí „kolem“ samostatně u slovesa (kudy projel? kolem) → příslovce.',
    ],
    odkazMaterial: {
      slug: 'tahak-cestina',
      kotva: '11-zajmena-a-cislovky',
      popisek: 'Tahák: slovní druhy v kontextu',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d1-02',
    rocnik: 9,
    okruhId: 'd1-slovni-druhy',
    kodOkruhu: 'D1',
    nazevOkruhu: 'Slovní druhy v kontextu',
    typ: 'vyber',
    zadani: 'Ve které větě je slovo „místo“ předložkou?',
    moznosti: [
      'Našli jsme klidné místo pod starou lípou.',
      'Místo čaje si dnes ráno uvařil kakao.',
      'V divadle máme místo až ve třetí řadě.',
      'Toto místo si pamatuji z dětství.',
    ],
    spravnyIndex: 1,
    krokyReseni: [
      'V A, C, D lze slovo „místo“ nahradit jiným podstatným jménem a má u sebe přívlastek (klidné místo, toto místo).',
      'V B znamená „namísto čeho“ a řídí 2. pád (místo čaje) → předložka.',
    ],
    odkazMaterial: {
      slug: 'typove-ulohy-cestina',
      kotva: 'd-tvaroslovi',
      popisek: 'Typové úlohy: určování slovních druhů',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d1-03',
    rocnik: 9,
    okruhId: 'd1-slovni-druhy',
    kodOkruhu: 'D1',
    nazevOkruhu: 'Slovní druhy v kontextu',
    typ: 'vyber',
    zadani: 'Jakým slovním druhem je slovo „že“ ve větě: „Že jsem si raději nevzal pláštěnku!“',
    moznosti: ['spojka', 'částice', 'zájmeno', 'citoslovce'],
    spravnyIndex: 1,
    krokyReseni: [
      'Slovo „že“ zde nespojuje dvě věty ani větné členy.',
      'Stojí na začátku samostatné věty a vyjadřuje citový postoj mluvčího (výčitku/lítost) → částice.',
    ],
    odkazMaterial: {
      slug: 'tahak-cestina',
      kotva: '11-zajmena-a-cislovky',
      popisek: 'Tahák: spojky vs. částice',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d1-04',
    rocnik: 9,
    okruhId: 'd1-slovni-druhy',
    kodOkruhu: 'D1',
    nazevOkruhu: 'Slovní druhy v kontextu',
    typ: 'vyber',
    zadani: 'Ve které větě je slovo „blízko“ předložkou?',
    moznosti: [
      'Vlakové nádraží leží docela blízko.',
      'Bydlíme blízko městského parku.',
      'Stál tak blízko, že slyšel každé slovo.',
      'Cíl byl už velmi blízko.',
    ],
    spravnyIndex: 1,
    krokyReseni: [
      'Předložka se pojí s pádem podstatného jména: blízko koho, čeho → blízko městského parku (2. pád).',
      'V A, C, D stojí „blízko“ samostatně (kde?) → příslovce.',
    ],
    odkazMaterial: {
      slug: 'typove-ulohy-cestina',
      kotva: 'd-tvaroslovi',
      popisek: 'Typové úlohy: příslovce vs. předložka',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d1-05',
    rocnik: 9,
    okruhId: 'd1-slovni-druhy',
    kodOkruhu: 'D1',
    nazevOkruhu: 'Slovní druhy v kontextu',
    typ: 'vyber',
    zadani: 'Jakým slovním druhem je slovo „ani“ ve větě: „Nepřinesl ani sešit, ani tužku.“',
    moznosti: ['částice', 'příslovce', 'spojka', 'předložka'],
    spravnyIndex: 2,
    krokyReseni: [
      'Dvojice „ani …, ani …“ spojuje dva souřadné větné členy (sešit, tužku) → spojka.',
      'Částicí by bylo „ani“ ve větě bez spojování (např. „Neozval se ani jednou.“).',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '7-souveti-souradne-a-carky',
      popisek: 'Strategie: spojky souřadné',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d1-06',
    rocnik: 9,
    okruhId: 'd1-slovni-druhy',
    kodOkruhu: 'D1',
    nazevOkruhu: 'Slovní druhy v kontextu',
    typ: 'vyber',
    zadani: 'Jakým slovním druhem je slovo „svůj“ ve větě: „Každý si přinesl svůj spacák.“',
    moznosti: ['přídavné jméno', 'zájmeno', 'číslovka', 'příslovce'],
    spravnyIndex: 1,
    krokyReseni: [
      '„Svůj“ je přivlastňovací zájmeno zvratné (patří k osobě podmětu).',
      'Ačkoli se skloňuje podobně jako přídavné jméno, patří mezi zájmena.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '11-zajmena-a-cislovky',
      popisek: 'Strategie: druhy zájmen',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d1-07',
    rocnik: 9,
    okruhId: 'd1-slovni-druhy',
    kodOkruhu: 'D1',
    nazevOkruhu: 'Slovní druhy v kontextu',
    typ: 'vyber',
    zadani: 'Jakým slovním druhem je slovo „několikrát“ ve větě: „Tuto trasu jsme prošli už několikrát.“',
    moznosti: ['příslovce', 'zájmeno', 'číslovka', 'částice'],
    spravnyIndex: 2,
    krokyReseni: [
      'Slovo „několikrát“ odpovídá na otázku kolikrát? a vyjadřuje neurčitý počet opakování → neurčitá násobná číslovka.',
    ],
    odkazMaterial: {
      slug: 'strategie-cestina',
      kotva: '11-zajmena-a-cislovky',
      popisek: 'Strategie: číslovky neurčité a násobné',
    },
    stavRedakce: 'navrh',
  },
  {
    id: 'cj9-d1-08',
    rocnik: 9,
    okruhId: 'd1-slovni-druhy',
    kodOkruhu: 'D1',
    nazevOkruhu: 'Slovní druhy v kontextu',
    typ: 'vyber',
    zadani: 'Ve které větě je slovo „jak“ spojkou (nikoli příslovcem)?',
    moznosti: [
      'Jak daleko je to odtud na nádraží?',
      'Nevím, jak ten příklad vypočítat.',
      'Byl bílý jak křída.',
      'Jak se ti líbilo včerejší představení?',
    ],
    spravnyIndex: 2,
    krokyReseni: [
      'V A, B, D se „jak“ ptá na způsob nebo míru → tázací/vztažné příslovce.',
      'V C stojí ve srovnání místo spojky „jako“ (bílý jako křída) → spojka.',
    ],
    odkazMaterial: {
      slug: 'typove-ulohy-cestina',
      kotva: 'd-tvaroslovi',
      popisek: 'Typové úlohy: slovní druhy',
    },
    stavRedakce: 'navrh',
  },
];

export const BANKA_ULOH_CESTINA: readonly UlohaCestina[] = [
  ...ULOHY_B1,
  ...ULOHY_C2,
  ...ULOHY_C1,
  ...ULOHY_D2,
  ...ULOHY_D1,
];

export function najdiOkruhCestina(id: OkruhCestinaId): OkruhCestinaDefinice | undefined {
  return OKRUHY_CESTINY.find((o) => o.id === id);
}

export function ulohyProOkruhCestina(okruhId: OkruhCestinaId): UlohaCestina[] {
  return BANKA_ULOH_CESTINA.filter((u) => u.okruhId === okruhId);
}
