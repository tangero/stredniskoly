# Slovník ukazatelů

Verze 1.69 · 16. 12. 2026 · **Závazný soupis. Nový ukazatel se nezavádí bez zápisu sem.**

Každý ukazatel má jeden název, jednu definici a jeden způsob výpočtu. Když se veličina objeví na webu, v datech, v API nebo v dokumentaci, používá se jméno z tohoto soupisu. Když se způsob výpočtu změní, změní se tady a zároveň se přepíše verze.

Jakými slovy se o ukazatelích píše v textu stránky, určuje [slovník pojmů](slovnik-pojmu.md). Název ukazatele z tohoto soupisu platí v datech, kódu a API; na stránce se použije pojem odtamtud.

Pravidlo pro celý projekt: **údaj bez doloženého výpočtu se nezobrazuje.** Když nevíme, jak vznikl, patří do oddílu 5, ne na stránku.

## 1. Poptávka po oboru a pozice na přihlášce

### Kapacita míst
Počet míst, které škola pro obor v daném kole vypsala. Zdroj: CERMAT, sloupec `KAPACITA`. Pole `kapacita`.

**Platnost pro nabídky bez jednotné zkoušky** (issue #244, etapa 3a, návrh oddíl 10.1): beze změny názvu, vzorce i jednotky platí i pro učební obory a ostatní nabídky bez zkoušky *Kapacita míst*, *Přihlášky celkem*, *Přihlášky podle priority*, *První priority*, *Podíl prvních voleb*, *Přihlášky na místo*, *Tlak prvních voleb*, *Přijatí*, *Nepřijatí kvůli kapacitě*, *Nepřijatí pro nesplnění podmínek*, *Přijati na vyšší prioritu*, *Vzdali se přijetí*, *Soutěžící o obor*, *Podíl přijatých ze soutěžících* a *Obtížnost přijetí slovy* (s přísnějším pravidlem zobrazení u ní). Počítá je `scripts/build-obory-bez-jpz.py` stejnými vzorci jako souhrny 1. kola. Ukazatele postavené na bodech jednotné zkoušky (oddíl 10.2 návrhu) u nich nejsou. Pořadí v kraji podle zájmu u nich není. *Kohortu podle pozice na přihlášce* mají od etapy 6 (12. 10. 2026) učební obory H a umělecké obory M a L, viz u ukazatele; C, E, J a P ji nemají.

**Platnost pro nedenní nabídky** (projekt #593, etapa E1, [návrh](navrh-nedenni-formy-2027.md), oddíly 4 a 5.5): beze změny názvu, vzorce i jednotky platí i pro dálkovou, kombinovanou, distanční a večerní formu studia *Kapacita míst*, *Přihlášky celkem*, *Přijatí*, *Kapacita 2. kola*, *Přihlášky ve 2. kole* a *Přijatí ve 2. kole*, a to za jednu nabídku (pole `nedenni` v `src/data/obory-bez-jpz-2026.json`, generátor `scripts/build-obory-bez-jpz.py`). Jiné ukazatele se u nedenních nabídek nepočítají ani nezobrazují: body a percentily jednotné zkoušky, poměry (přihlášky na místo, podíly), obtížnost, pásma ani kohorta. **Neříká**, jak těžké je se na nedenní formu dostat, a nesrovnává se s denní formou téhož oboru: hlásí se jiná skupina uchazečů, často dospělí. Počty se nesčítají s denní formou ani do *Míst podle druhu studia*.

### Zbylá místa po 1. kole
`kapacita míst − přijatí` za nabídku a ročník. Pole `zbyla_mista` v `src/data/obory-bez-jpz-2026.json` (generátor `scripts/build-obory-bez-jpz.py`). Zdroj: CERMAT, sloupce `KAPACITA` a `PŘIJATÍ` souhrnů 1. kola. Jednotka: místa. Zavedeno s etapou 3a fáze 2 oborů bez jednotné zkoušky (issue #244, [návrh](navrh-obory-bez-jpz-2027.md), oddíl 14) a je **prvním údajem stránky učebního oboru** („Po 1. kole 2026 zbylo 5 míst ze 14“) a řádku oboru na stránce školy („Zbylá místa po 1. kole: 5 ze 14“).

Platí jen tam, kde jsou oba sloupce vyplněné; u nabídek bez čísel (53 z 2 902, převážně konzervatoře) se neukazuje a stránka řekne, že data počty neuvádějí. Po 1. kole 2026 zbyla místa u 1 372 z 1 776 učebních oborů H.

**Neříká, zda škola vypíše 2. kolo** ani kolik míst v něm nabídne: to říká až údaj o 2. kole. Neříká ani, že je o obor malý zájem: místa zůstávají i tam, kde uchazeči nesplnili podmínky školy nebo se dostali na obor výš na přihlášce.

### Místa podle druhu studia
Součet *Kapacity míst* 1. kola za město nebo kraj ve čtyřech skupinách podle toho, čím studium končí, v pevném pořadí přepínače na stránce školy a města (issue #393): S maturitou (kategorie KKOV K, M, L), S výučním listem (H, E), Po vyučení (nástavby L/5x), Ostatní (C, J, P). Vzorec: `Σ kapacita` nabídek skupiny; podíl skupiny = její místa / místa všech skupin. Zdroj: CERMAT, sloupec `KAPACITA` zobrazeného ročníku (souhrny 1. kola a `src/data/obory-bez-jpz-2026.json`). Jednotka: místa a podíl v procentech (pod 1 % se píše „méně než 1 %“). Počítá `mistaPodleDruhu` v `src/lib/smery-studia.ts`; zobrazuje se v záhlaví stránky města a kraje. Zavedeno 6. 10. 2026 (issue #244, etapa 3c-4, [návrh](navrh-obory-bez-jpz-2027.md), oddíly 14 a 16.9).

Na stránce města se sčítají jen obory vypsané v zobrazeném ročníku; obory, o kterých víme jen z přihlášek, místa nemají a do součtu nepatří. Obory bez kapacity se do součtu nepočítají a záhlaví řekne, u kolika oborů počet míst neznáme: chybějící údaj není nula.

Místa se na rozdíl od přihlášek sčítat smí, jeden uchazeč se v nich nepočítá víckrát. **Neříká**, kolik uchazečů se na skupinu hlásilo, kolik míst zbylo ani jak těžké bylo se dostat; nevypovídá ani o tom, které vzdělání je lepší. Nedenní formy studia a nástavby, které katalog nevede, v součtu nejsou.

### Přihlášky celkem
Součet přihlášek ze všech priorit. Zdroj: CERMAT, `PŘIHLÁŠKY CELKEM`. Pole `prihlasky`.

Není to počet uchazečů. Jeden uchazeč podává až tři přihlášky, takže se v součtech napříč obory objevuje víckrát.

### Přihlášky podle priority
Rozpad přihlášek na priority 1 až 5. Zdroj: CERMAT, `PŘIHLÁŠKY - PRIORITA 1` až `5`. Pole `prihlasky_priority`, v souboru přihlášek zkráceně `pp`.

### První priority
Přihlášky s prioritou 1, tedy kolik uchazečů si obor zapsalo jako nejžádanější volbu. První položka pole `prihlasky_priority`.

### Podíl prvních voleb
`přihlášky s prioritou 1 ÷ přihlášky celkem`. Jednotka je procento.

Odpovídá na jinou otázku než tlak prvních voleb. Tlak měří **konkurenci** a dělí kapacitou. Podíl měří **pozici oboru na přihlášce** a dělí počtem přihlášek: kolik z těch, kdo se sem přihlásili, sem chtělo nejvíc. Malá škola s pěti místy a velká se sto padesáti mohou mít týž podíl.

Rozdělení ročníku 2026 ze 3 091 nabídek: dolní čtvrtina 0,24, medián 0,34, horní čtvrtina 0,46.

Hodnota silně závisí na typu studia, takže se **nikdy nesrovnává napříč typy**. Medián podílu prvních voleb je u nástaveb 57 %, u osmiletých gymnázií 52 %, u lyceí 26 %.

Je to stabilní vlastnost oboru, ne výkyv ročníku. Na 1 508 nabídkách spárovaných mezi roky 2025 a 2026 je korelace 0,834 a medián absolutní změny 5,2 procentního bodu.

Neříká nic o tom, jak je těžké se dostat. Obor, který si skoro všichni dávají první, může mít volná místa.

### Kohorta podle pozice na přihlášce
Zařazení nabídky do tří skupin podle **percentilu podílu prvních voleb ve srovnatelné skupině** (oddíl 4):

| Kohorta | Percentil ve skupině | Význam |
|---|---|---|
| Škola první volby | nad 67. | uchazeči ji píší na přihlášku jako nejžádanější častěji než dvě třetiny obdobných oborů |
| Smíšená pozice | 33. až 67. | obvyklý poměr první volby a pojistky |
| Záložní volba | pod 33. | většina uchazečů si ji píše jako druhou nebo třetí |

Absolutní prahy se nepoužívají, protože se mezi typy studia neslučují: hranice horní třetiny je u lyceí 32 %, u nástaveb 66 %.

Kohorta je stabilní: mezi roky 2025 a 2026 zůstalo ve stejné třetině 64,5 % z 2 933 spárovaných nabídek proti 33 %, které by dala náhoda (`docs/podklady/overeni-srovnani-rocniku.json`, klíč `kohorta_pozice`). Dřívější údaj 66 % pocházel z párování bez mapy nabídek.

**Kde se počítá.** Od 23. 9. 2026 ji počítá `scripts/build-souhrny-kolo1.py` do souhrnů 1. kola: pole `podil_prvnich_voleb`, `percentil_podilu_prvnich_voleb` a `kohorta_pozice` v každém ročníku nabídky a rozdělení `skupiny.{rok}.{skupina}.podil_prvnich_voleb`. Percentil je podíl nabídek skupiny s hodnotou menší nebo rovnou (oddíl 4), prahy jsou ostré: nad 67 a pod 33. Dělba je stejná jako u obtížnosti přijetí: generátor nese hodnotu i ve skupině pod prahem, **práh 30 nabídek ve skupině uplatňuje `kohortaPozice` v `src/lib/obor-profil.ts`**. V ročnících 2025 a 2026 práh splňují všechny skupiny (nejmenší jsou šestiletá gymnázia se 71 nabídkami). Rozdělení 2026: 1 022 škol první volby, 1 061 smíšených, 1 008 záložních.

**Kde se zobrazuje:** přehled kraje a přehled města (odznak u nabídky, pruh a filtr v přehledu kraje) a stránka oboru (blok „Kam si obor uchazeči píší na přihlášku“, s předchozím ročníkem). Odznak má neutrální modrý obrys, nikdy semafor.

**Nabídky bez jednotné zkoušky** (issue #244, etapa 6, návrh oddíl 13). Učební obory H se srovnávají ve skupině **kategorie × první dvojčíslí KKOV** (`H_23` strojírenství, `H_65` gastronomie a cestovní ruch…), ne s obory se zkouškou: Kadeřník se nesrovnává se Zedníkem. Ze 18 skupin H splňuje práh 30 nabídek 11 (2025 i 2026). Umělecké obory M a L se řadí k rozdělení oborů se zkouškou své skupiny souhrnů (`SOS_4`, `SOU_4`). Obory C, E, J a P kohortu nemají (návrh, oddíl 17, O9; rozhodnutí z etapy 0). Počítá `scripts/build-obory-bez-jpz.py` (funkce `doplnit_kohorty`) stejným percentilem a prahy jako souhrny; rozdělení roku 2025 je z celého ročníku 2025, ne jen ze spárovaných nabídek. Do `src/data/obory-bez-jpz-2026.json` jde jen `skupina_kohorty`, `kohorta_pozice` (i v `rok_2025`) a velikosti skupin `skupiny_kohorty`; práh uplatňuje `kohortaZeSkupin` v `src/lib/obory-bez-jpz.ts`. Rozdělení 2026 nad prahem: H 570 škol první volby, 581 smíšených, 556 záložních; M a L 178, 42 a 25 (umělecké obory si uchazeči píší jako první volbu výrazně častěji než ostatní čtyřleté obory SOŠ). U nabídek bez zkoušky se zobrazuje na stránce oboru a v přehledu kraje.

**Neříká nic o kvalitě školy.** Záložní volba znamená, že si ji uchazeči píší jako pojistku, nikoli že je horší. Typicky jde o obory, které lidé volí podle dostupnosti.

Název „škola první volby“ je zavedený pro **nabídku**, ne pro celou školu; škola může mít obor první volby i záložní obor zároveň. Na stránce školy se proto uvádí u každého oboru zvlášť.

### Souběžné přihlášky
Na jaké jiné obory se hlásili titíž uchazeči. Pole `soubeh` v `public/soubeh_prihlasek_2025.json`, generuje `scripts/build-soubeh-prihlasek.py`.

Zdroj jsou údaje o jednotlivých uchazečích za rok 2025 (`PZ2025_kolo1_uchazeci_prihlasky_vysledky.xlsx`), kde je na jednom řádku až pět škol z jedné přihlášky. Podíl je `uchazečů se společnou přihláškou ÷ uchazečů o obor`.

Tři meze, které se musí uvést vždy:

1. **Rok 2025, finální revize.** Soubor je spočítaný z finální revize roku 2025, kterou CERMAT zveřejnil 20. 5. 2026 (PR #84); do té doby z předběžné verze s přihláškami k 13. 5. 2025. Předběžná data za rok 2026 vyšla současně a web je zatím nepřevzal; stav vede registr `public/stav_datovych_sad.json` u sady `cermat-uchazeci-kolo1`. Do 13. 9. 2026 tu stálo, že data za rok 2026 neexistují, což nebyla pravda. Souběh zatím web nezobrazuje.
2. **Bez zaměření.** Soubor nese jen REDIZO a KKOV, takže souběh platí za obor školy jako celek, ne za jednotlivé zaměření. Uchazeč s přihláškami do více zaměření téhož oboru se u oboru i u dvojice oborů počítá jednou (od verze 1.38).
3. **Nezveřejňuje se pod 10 uchazeči** o obor, aby nešlo dopočítat jednotlivce.

Do souboru se zapisuje šest nejčastějších souběhů. Názvy oborů bez jednotné zkoušky, tedy hlavně učebních, doplňuje rejstřík škol MŠMT.

Neříká, kam uchazeči nakonec nastoupili. Popisuje, co si psali na přihlášku.

### Okruh oborů
Obory, mezi kterými se uchazeči rozhodovali: obory, které měli titíž uchazeči často zároveň na přihlášce. Hledají se uvnitř *Oblasti přihlášek*, ne uvnitř hranic města (rozhodnutí vlastníka 3. 10. 2026); varianta uvnitř města slouží jako srovnání. Na webu se zatím nezobrazuje ([návrh](navrh-shluky-oboru-2027.md), issue #277). Rozbor počítá `scripts/rozbor-shluky-oboru.py`, pole `okruhy` v podkladu `docs/podklady/shluky-oboru-2026-10-03.json`; pro web `scripts/build-okruhy-oboru.py` do `public/okruhy_oboru_{rok}.json` (pole `mesta.{město}.okruhy`, u oboru `obory.{klíč}.okruh`), výpočet sdílí `scripts/okruhy_oboru.py`. Do souboru jdou jen okruhy, které se smějí zobrazit: ne okruh jedné školy, okruh pod 30 uchazeči ani okruhy města, které nesplní práh (aspoň 3 okruhy s aspoň 3 ukotvenými obory). Příslušnost oboru k okruhu (`obory.{klíč}.okruh`) se uvádí jen u zveřejněného okruhu.

Výpočet: graf, jehož uzly jsou obory školy (REDIZO_KKOV) téže oblasti přihlášek (ve srovnávací variantě téhož města podle indexu názvů) s aspoň 10 uchazeči, hrany dvojice oborů s aspoň 10 společnými uchazeči. Váha hrany je `společní uchazeči ÷ √(uchazeči oboru A × uchazeči oboru B)`. Rozdělení hledá Louvain s rozlišením 1,0 (nejlepší modularita ze 30 běhů); nesouvislá skupina se rozdělí na souvislé části. Okruh má aspoň 3 obory. Zdroj: data uchazečů 1. kola, denní nezkrácené studium, zaměření sloučená jako u souběžných přihlášek. Jednotka: příslušnost oboru k okruhu.

Stabilita: okruhy let 2024, 2025 a 2026 uvnitř oblastí se na oborech v okruzích mezi každou dvojicí let shodují s upraveným Randovým indexem 0,66–0,78 (obory Brna), 0,63–0,66 (Prahy) a 0,55–0,56 (zbytek země); náhodné přeřazení dává nejvýš 0,02. S okruhy počítanými jen uvnitř města se shodují na 0,94 (Brno) a 0,82 (Praha).

Obor z jiné obce se na stránce města v okruhu ukáže, jen když je **ukotvený**: má s některým oborem okruhu ve městě aspoň 10 společných uchazečů (pole `ukotven_k_mistu`). Jinak ho do okruhu mohl přivést jen řetěz slabších vazeb. Ročník 2024 je z dat uchazečů stažených 3. 10. 2026 se souhlasem vlastníka (issue #277).

**Neříká nic o kvalitě ani o obtížnosti** oborů v okruhu. Neříká, že obory jsou si obsahově podobné: spojuje je to, že se na ně hlásili titíž uchazeči. **Není to pevná kategorie**: obory na okraji okruhu se mezi ročníky přesouvají do sousedního. Za okruh se nezveřejňuje nic pod 10 uchazeči a všechny počty a podíly okruhu se posuzují společně, aby nešlo dopočítat skrytý malý obor (*Podíl prvních voleb v okruhu*).

### Jistota zařazení do okruhu
Jak pevně obor patří do svého *Okruhu oborů*: `počet převzorkování, ve kterých obor zůstal s aspoň polovinou oborů, se kterými sdílí okruh ÷ počet převzorkování`. Uchazeči zobrazeného roku se 100× losují s vracením (bootstrap), oblasti přihlášek zůstávají pevné a okruhy se v nich spočítají stejně jako ostrý výpočet. Pevné semínko (366) dělá výsledek deterministickým. Pole `jistota` u oboru okruhu v `public/okruhy_oboru_{rok}.json` (`mesta.{město}.okruhy[].obory[]`), výpočet `jistota_zarazeni` ve `scripts/okruhy_oboru.py` (issue #366, podnět uživatele s bootstrapem v síti brněnských oborů). Jednotka: podíl 0 až 1. Obor bez sousedů v okruhu se nepočítá.

Rok 2026, obory zveřejněných okruhů (2 957): pod 0,5 je 13 %, pod 0,6 21 %, pod 0,9 54 %. Dva výpočty s jiným semínkem se liší v mediánu o 0,02 (p95 o 0,11) a na stejné straně hranice 0,6 skončí 95 % oborů (u hranice 0,5 se shoda neměřila).

Na webu se zobrazuje jen pod **0,5** jako „na pomezí okruhů“: obor ve většině převzorkování skončil s většinou jiných oborů než ve svém okruhu. Nad touto hranicí se nic neukazuje. Nezveřejňuje počty, takže zveřejnění žádnou skupinu pod 10 uchazeči neprozradí.

**Neříká, že obor do okruhu nepatří** ani do kterého jiného patří, a nic o kvalitě ani obtížnosti oboru. Říká jen, jak citlivé je zařazení na náhodu v tom, kdo se v daném ročníku hlásil. Neříká nic o vývoji mezi ročníky (to popisuje *Přesun zájmu v okruhu*).

### Oblast přihlášek
Spádová oblast odhadnutá z přihlášek: skupina oborů v celé zemi, mezi kterými se uchazeči hlásí. Louvain (normovaná váha, γ = 1,0, nejlepší ze 30 běhů) nad grafem, ve kterém se přihlášky všech dostupných ročníků (dnes 2024–2026) sčítají; uzel a hrana aspoň 10 uchazečů jako u *Okruhu oborů*. Pole `oblast` jen uvnitř výpočtu, v podkladu varianty pod `bez_hranic.varianty_oblasti`. Jednotka: příslušnost oboru k oblasti.

Ročníky se sčítají, protože oblast je zeměpisná a odhad z jednoho ročníku posouval hranice (a s nimi okruhy). Oblast se odhaduje znovu s každým novým ročníkem. Rok 2026: 39 oblastí s aspoň 10 obory, uvnitř oblasti leží 84 % dvojic oborů na jedné přihlášce.

**Neříká nic o vzdálenosti ani dojezdu** a neodpovídá krajům ani okresům. Je to odhad z toho, kam se uchazeči hlásili. Na webu se nezobrazuje, je to krok výpočtu okruhů.

### Přednost v okruhu
`dvojice, kde měl uchazeč obor výš ÷ všechny dvojice oborů téhož okruhu na jedné přihlášce, ve kterých obor je`. Pole `prednost_v_okruhu`. Jednotka: podíl 0 až 1, nezveřejňuje se pod 10 dvojicemi. Zdroj: pořadí oborů na přihlášce v datech uchazečů.

Hodnota 0,5 znamená, že uchazeči měli obor výš i níž než ostatní obory okruhu stejně často. Čtyřletá gymnázia Brna 2026: od 0,67 (Gymnázium Matyáše Lercha) po 0,13 (Moravské gymnázium); mezi lety 2024 a 2026 se u většiny z nich hodnota měnila o méně než 0,1, u oborů se skokem v zájmu víc (Lercha 0,58, 0,73, 0,67).

Liší se od *Kohorty podle pozice na přihlášce*: ta srovnává podíl prvních voleb s obory stejného typu v celé zemi, přednost jen s obory, mezi kterými se titíž uchazeči skutečně rozhodovali.

**Neříká, jak těžké je se dostat**, ani že je obor lepší. Obor, který mají uchazeči spíš níž, může být těžký, protože ho mnoho lidí bere jako druhou možnost. Pořadí na přihlášce šanci na přijetí nemění.

### Podíl prvních voleb v okruhu
`uchazeči okruhu, kteří měli tento obor ze všech oborů okruhu na přihlášce nejvýš ÷ uchazeči okruhu`. Pole `podil_prvnich_voleb_v_okruhu`, zveřejňuje se jen jako podíl na dvě desetinná místa, nikdy jako počet: přesné počty oborů by se sečetly a odečetly od celku okruhu a prozradily obor pod mezí (review PR #284). Počet uchazečů okruhu se zveřejňuje zaokrouhlený dolů na desítky a podíl okruhu na uchazečích oblasti se počítá až z něj. Když by i tak šlo skrytý obor dopočítat v celých číslech, potlačí se u okruhu všechny podíly (`podily_potlaceny`). Uchazeči okruhu jsou různí uchazeči s aspoň jedním oborem okruhu. Nezveřejňuje se pod 10 uchazeči.

Liší se od *Podílu prvních voleb*: ten počítá 1. volbu na celé přihlášce, tento ukazatel nejvyšší volbu mezi obory okruhu. Uchazeč, který měl na prvním místě obor jiného okruhu, se tu počítá u oboru, který měl z tohoto okruhu nejvýš.

Neříká, kam uchazeč nastoupil. Je to podklad pro *Přesun zájmu v okruhu*.

### Podíl okruhu na uchazečích oblasti
`různí uchazeči s aspoň jedním oborem okruhu ÷ různí uchazeči s aspoň jedním oborem v oblasti přihlášek`, kde oblastí je oblast, do které patří většina oborů okruhu; ve srovnávací variantě uvnitř města je oblastí město. Pole `podil_okruhu_na_uchazecich_oblasti`, do verze 1.54 *Podíl okruhu na uchazečích města* (`podil_okruhu_na_uchazecich_mesta`). V městské variantě: Mezi lety 2024 a 2026 se změnil v Brně nejvýš o 1,3 procentního bodu, v Praze o 2,5 bodu (okruh s novými školami).

**Neříká, že titíž lidé odešli nebo přišli.** Každý rok se hlásí jiný ročník dětí, změna je posun poptávky mezi ročníky. Okruh se pro všechny ročníky bere z posledního roku.

### Přesun zájmu v okruhu
Jak velká část zájmu se mezi dvěma ročníky přesunula mezi obory okruhu: `½ × Σ |podíl prvních voleb v okruhu 2026 − podíl prvních voleb v okruhu 2025|` přes obory okruhu (vzdálenost rozdělení, *total variation*). Pole `presun_zajmu_v_okruhu` v `presun.{rok}-{rok}`. Jednotka: podíl 0 až 1. Okruh se pro všechny ročníky bere z posledního roku, obor nový v novějším roce má ve starším nulu.

Vždy se uvádí se šumem: kolik přesunu dá náhoda, když se oba ročníky losují ze stejného rozdělení se stejným počtem uchazečů (300 losování, pole `sum`). Přesun pod 95. percentilem šumu se nepopisuje jako posun. Přesun nad šumem byl mezi 2024 a 2025 v Brně u 8 ze 13 okruhů a v Praze u 14 z 21, mezi 2025 a 2026 u 4 a 16. Pole jsou v podkladu pod klíčem dvojice let (`presun.2025-2026`). Pole `podil_prvnich_voleb_na_nove_obory` říká, kolik z přesunu připadlo na obory nové v novějším roce.

**Neříká, proč se zájem přesunul**, ani zda se přesun zopakuje. Ze dvou ročníků se nemluví o trendu.

### Souběžné přihlášky podle obce
Pro stránku oboru: `uchazeči oboru, kteří měli na přihlášce i jiný obor v obci X ÷ uchazeči oboru`. Pole `obory.{klíč}.obce` v `public/okruhy_oboru_{rok}.json` (`scripts/build-okruhy-oboru.py`), v podkladu rozboru `kam_dal.{klíč}.obce`. Řádek obce se nezveřejní ani tehdy, když by ho šlo doplnit na skupinu 1 až 9 uchazečů počtem, který web ukazuje jinde: obory výš a níž na přihlášce (zvlášť i sečtené za týž obor) a souběžné přihlášky stránky školy. Jednotka: podíl. Zveřejňuje se jen tehdy, když obec i zbytek mají aspoň 10 uchazečů (`podil_nad_mezi`), jinak by věta „všichni kromě sedmi“ prozradila malou skupinu. Posuzuje se i společně s přesnými počty oborů téže obce: když by rozdíl obce a jejího oboru byl vždy 1 až 9 uchazečů, řádek obce se nezveřejní (`kontrola_kam_dal`, review PR #284). Obec oboru je obec školy podle indexu názvů. Počty se berou z obou stran dvojice: společní uchazeči oboru A a B jsou podmnožinou uchazečů obou, takže počet zveřejněný jen u B platí i pro obec B u oboru A.

Doplňuje *Souběžné přihlášky* tam, kde se zájem rozptyluje: uchazeči o čtyřleté gymnázium v Brandýse nad Labem měli v roce 2026 z 56 % na přihlášce i obor v Praze, ale do 40 různých pražských oborů, z nichž žádný nemá 10 společných uchazečů.

**Neříká, kam uchazeči nastoupili**, ani že je obec blízko: „v okolí“ znamená podle přihlášek. Podíly se nesčítají, jeden uchazeč může mít obory ve více obcích.

### Přihlášky na místo
`přihlášky celkem ÷ kapacita míst`. Pole `index_poptavky`.

**Počítá se výhradně za jednu nabídku, nikdy za školu.** Součet přihlášek za školu sčítá konkurzy pro různé ročníky základní školy a tentýž uchazeč se v něm počítá vícekrát. U Gymnázia Nad Štolou vychází za školu 9,4×, zatímco jednotlivé obory mají 2,5×, 8,9× a 24,0×. Školní číslo neodpovídá ničemu, k čemu se lze přihlásit.

Samotná hodnota nic neříká, dokud se neporovná se srovnatelnou skupinou; viz oddíl 4.

Přihlášky na místo navíc přeceňují skutečnou konkurenci. U 54 % nabídek roku 2026 by první volby nenaplnily ani kapacitu, přestože medián poptávky je 2,62 přihlášky na místo. Zbytek jsou pojistky uchazečů, kteří nastoupí jinam.

### Tlak prvních voleb
`přihlášky s prioritou 1 ÷ kapacita míst`. Pole `tlak_prvnich_voleb` v `public/souhrny_kolo1.json`.

Hodnota 1,0 znamená, že obor chtělo jako první volbu přesně tolik uchazečů, kolik má míst. Pod 1,0 se obor z prvních voleb nenaplní a bere i uchazeče, pro které byl druhou nebo třetí volbou.

**Toto je nejspolehlivější ukazatel toho, jak těžké je se na obor dostat**, a je ověřený. Spočítán z roku 2025 předpovídá, zda v roce 2026 zůstal někdo nepřijatý kvůli nedostatku míst, s AUC 0,870 na 1 580 spárovaných nabídkách. Celková poptávka dosáhne 0,801, průměr bodů 0,756. Ověření reprodukuje `python3 scripts/validate-indicators.py`, výstup je v [podkladu](podklady/overeni-ukazatelu-2025-2026.json).

Rozdělení ročníku 2026: dolní čtvrtina 0,50, medián 0,92, horní čtvrtina 1,40.

Neříká, jestli se dostane konkrétní uchazeč. Popisuje, jak silná byla poptávka těch, kdo obor chtěli nejvíc.

### Naplněnost
`přijatí ÷ kapacita míst`. Medián 2026 je 0,97, dolní čtvrtina 0,67.

### Přetlak
`nepřijatí kvůli kapacitě ÷ kapacita míst`. Kolik dalších míst by bylo potřeba, aby se vešli všichni, kdo splnili podmínky. Medián 2026 je 0,13.

## 2. Výsledek přijímacího řízení

### Přijatí
Počet přijatých uchazečů. Zdroj: CERMAT. Pole `prijati`, v kontextu přijetí `accepted`.

### Nepřijatí kvůli kapacitě
Uchazeči, kteří splnili podmínky, ale nevešli se. Pole `capacity_rejected`.

### Nepřijatí pro nesplnění podmínek
Pole `conditions_not_met`. Odlišné od předchozího: tady nerozhodovala kapacita.

**Co to znamená.** Podle [metodiky MŠMT k přijímacímu řízení 2026/2027](https://msmt.gov.cz/media/wp-content/uploads/2026/08/Metodika_prijimaci-rizeni_2026-2027.pdf) (oddíl o kritériích přijímání a oddíl Vyhodnocení výsledků prvního kola) smějí kritéria uchazeče vyloučit jen tam, kde to umožňuje předpis: nesplněná **hranice úspěšnosti** (v jednotné zkoušce, ve školní nebo talentové zkoušce, nebo v celkovém hodnocení), zdravotní způsobilost, doklady k pobytu, nedokončené předchozí vzdělávání. Takový uchazeč jde do seznamu bez pořadí s příznakem „nesplnil kritéria“. Kdo na jednotnou zkoušku nepřišel, dostane 0 bodů a mezi nesplněné podmínky se **nepočítá**. Nejde tedy o chybu v přihlášce; nedoložený doklad se podle metodiky projeví jen v hodnocení.

Na stránce se neříká „nesplnili podmínky“, ale „nedosáhli požadavku školy“, a kde to jde, jakého (odvozená hranice úspěšnosti). V roce 2026 šlo o 41 763 ze 424 353 přihlášek, 9,8 %; u 9 658 oborových záznamů (přihlášky jednoho uchazeče do více zaměření téhož oboru sloučené) uchazeč výsledek jednotné zkoušky nemá (`docs/podklady/rozbor-podminek-a-poradi-2026.json`).

### Odvozená hranice úspěšnosti
Nejnižší výsledek jednotné zkoušky, pod kterým v datech uchazečů leží všichni, kdo nesplnili podmínky, a nad kterým všichni soutěžící. Zkouší se součet bodů a slabší z obou testů. Pole `odvozena_hranice` s typem `soucet`, `slabsi_test`, nebo `nevysvetleno_vysledkem_jpz`. Počítá `scripts/rozbor-podminek-a-poradi.py`.

Počítá se jen u oborů s aspoň pěti nesplněnými s výsledkem a pěti soutěžícími. V roce 2026 z 1 134 takových oborů odpovídá hranici ve slabším testu 286, v součtu 187 a výsledkem zkoušky se nevysvětlí 661 (rozhodovala školní zkouška, prospěch nebo jiné kritérium).

Ověřeno proti kritériím školy: osmileté gymnázium J. S. Machara stanovilo pro rok 2026 minimum 20 bodů v každém testu; data dávají nejvýše 19 bodů u nesplněných a nejméně 20 u soutěžících.

**Je to odhad z jednoho ročníku, ne vyhlášené kritérium.** Na stránce se uvádí slovy „podle výsledků to odpovídá minimu X bodů ve slabším testu“ a vždy s odkazem na kritéria školy. Hranice se může mezi roky změnit; nová kritéria vyhlašuje škola.

### Výsledek uchazečů o obor
Kam se v 1. kole dostali všichni, kdo měli obor na přihlášce: sem, na obor výš na přihlášce, na obor níž, nebo nikam. Zdroj: data o uchazečích. Pole `vysledek_uchazecu`. Přijetí do kteréhokoli zaměření oboru je „sem“; výš a níž se porovnává přihláška, na kterou byl uchazeč přijat, s jeho první přihláškou na tento obor.

Osmileté gymnázium J. S. Machara 2026: z 233 uchazečů 30 sem, 37 výš, 25 níž, **141 nikam**. Čtyřleté gymnázium téže školy: z 94 uchazečů nikam 4.

**Neříká, jak dopadne konkrétní uchazeč** a nesmí se číst jako rada k pořadí; priorita šanci na přijetí nemění. Popisuje, jak často se uchazečům o tento obor nepodařilo najít místo v 1. kole vůbec, což je užitečný údaj pro sestavení celé přihlášky.

### Obory výš a níž na přihlášce
Souběžné přihlášky rozdělené podle toho, zda uchazeč měl druhý obor na přihlášce před tímto oborem, nebo za ním, s obtížností přijetí slovy u každého z nich. Pole `obory_vys`, `obory_niz`; stejné meze jako souběžné přihlášky, nezveřejňuje se pod 10 uchazeči.

Pořadí na přihlášce vyjadřuje, kam uchazeč chce víc, ne jak těžký obor je; u Machara se tatáž gymnázia objevují výš i níž. Srovnání obtížnosti je popis jednoho ročníku, ne žebříček.

### Přijati na vyšší prioritu
Uchazeči, kteří na tento obor přijati nebyli, protože byli přijati na obor uvedený na přihlášce výš. Zdroj: CERMAT, `NEPŘIJATI - PŘIJAT NA VYŠŠÍ PRIORITU`. Pole `higher_priority`, v datech uchazečů `prijato_na_vyssi_prioritu`.

**Neříká, že by se sem dostali.** Na tento obor se u nich přijetí nevyhodnocovalo. Do 13. 9. 2026 tu stálo, že jde o přijaté, kteří dali přednost jinému oboru; to bylo nesprávné.

### Přijatí podle priority
Rozpad přijatých podle toho, kolikátou volbou pro ně obor byl. Zdroj: CERMAT, souhrny 1. kola, `PŘIJATÍ – PRIORITA 1` až `5`. Pole `prijati_priority` v `public/souhrny_kolo1.json`.

Odpovídá na otázku, zda obor bere hlavně ty, kdo ho chtěli nejvíc. Obor s vysokým tlakem prvních voleb přijímá skoro jen první volby: osmileté gymnázium J. S. Machara v roce 2026 přijalo 28 z 30 uchazečů na první volbu.

**Neříká, kdo by se dostal.** Uchazeč přijatý na vyšší prioritu se na nižší už nevyhodnocuje, takže nízký počet přijatých na druhou volbu neznamená, že druhá volba nemá šanci. Součet se rovná přijatým.

### Vzdali se přijetí
Uchazeči, kteří byli přijati a přijetí se vzdali. Zdroj: CERMAT, `NEPŘIJATI – VZDAL SE PŘIJETÍ`. Pole `withdrawn`.

Spolu s přijatými, nepřijatými kvůli kapacitě, pro nesplnění podmínek a přijatými na vyšší prioritu dává součet všech přihlášek. Bývá malý; ukazuje se jen jako součást rozpadu přihlášek, ne samostatně.

### Průměrné percentilové umístění přijatých
Průměr celostátních percentilů výsledku ČJ+MA u přijatých uchazečů. Zdroj: CERMAT, souhrny 1. kola, `ČJ+MA – PERCENTIL – PRŮMĚR (PŘIJATI)`. Pole `prumerne_umisteni_prijatych`, rozsah 0 až 100.

**Slouží ke srovnání vstupní úrovně mezi ročníky místo bodů.** U 2 823 nabídek spárovaných mezi roky 2025 a 2026 se mění mediánově o −0,1 bodu, mezikvartilově od −5,0 do +4,9, zatímco průměr přijatých v bodech se posunul mediánově o +2,6 bodu, převážně kvůli jiné obtížnosti testu. Doklad: `docs/podklady/overeni-srovnani-rocniku.json`.

Není to percentil průměru přijatých, ale průměr percentilů; u šikmého rozdělení se ty dvě hodnoty liší. Popisuje, s jakými výsledky přicházejí spolužáci, ne náročnost studia ani kvalitu školy. Uvádí se jen u nabídek, kde přijatí zkoušku konali.

### Průměrné percentilové umístění uchazečů
Průměr celostátních percentilů výsledku ČJ+MA u všech, kdo se na obor hlásili a zkoušku konali. Zdroj: `ČJ+MA – PERCENTIL – PRŮMĚR`. Pole `prumerne_umisteni_uchazecu`.

Vedle umístění přijatých ukazuje, zda obor vybírá z uchazečů ty lepší. Hlásí se i uchazeči, pro které byl obor pojistkou, takže hodnota **nepopisuje konkurenci o místo**.

### Průměr JPZ přijatých
Průměrný výsledek přijatých uchazečů v jednotné přijímací zkoušce. Zdroj: CERMAT 2026, pole `cj_ma_prijati` (ČJ+MA), `cj_prijati` a `ma_prijati` (jednotlivé předměty).

Škála: procentní skór CERMAT dělený dvěma. ČJ+MA má rozsah 0–100, jednotlivý předmět 0–50. U upravených testů nejde o původní body.

**Není to hranice přijetí.** Neříká, kolik bodů měl poslední přijatý.

### Historický průměr JPZ 2025
Pole `cj_prumer` a `ma_prumer` v ročníku 2025, převedené na škálu předmětu funkcí `historicalSubjectAverage` v `src/lib/admission-metric.ts`: procentní hodnota krát 5, děleno 10, zaokrouhleno na desetinu.

**Nesmí se nazývat průměrem přijatých.** Zdroj nedokládá, které skupiny se průměr týká ani z kolika osob vznikl; kontrakt to nese v poli `population: 'not_documented'`. Průměr roku 2026 naproti tomu prokazatelně patří přijatým. Proto se obě čísla nedávají do jedné srovnávací tabulky.

**Ověření 13. 9. 2026:** hodnota v katalogu 2025 se od oficiálního průměru přijatých ze souhrnu 1. kola 2025 liší nejvýš o 0,5 bodu u 2 590 z 2 809 nabídek, medián rozdílu je 0,02 bodu (`docs/podklady/overeni-srovnani-rocniku.json`). Jde tedy téměř jistě o průměr přijatých ze starší revize. Pro srovnání ročníků se ale nepoužívá: rok 2025 se bere přímo ze souhrnu, pole `cj_ma_prijati` v `public/souhrny_kolo1.json`, a meziročně se srovnává průměrné percentilové umístění přijatých.

### Nejnižší výsledek JPZ mezi přijatými
Nejnižší součet bodů z češtiny a matematiky mezi uchazeči, kteří byli na obor **přijati a zařazeni**. Rozsah 0 až 100. Pole `jpz_min_actual`, doplňkově `cj_at_jpz_min` a `ma_at_jpz_min`, tedy body téhož uchazeče po předmětech.

Zdroj jsou data uchazečů CERMATu za 1. kolo 2025, kde je u každé volby příznak přijetí i výsledek testu. Počítá `scripts/enrich_schools_data.py`, mezivýsledek je v `data/jpz_stats_2025.json`. Filtr je `ss{n}_prijat == 1`; hodnota 2 znamená, že se uchazeč dostal jinam, a do minima nepatří. Procentní skór 0 až 200 se dělí dvěma.

**Není to hranice přijetí.** Je to nejnižší výsledek, se kterým se někdo dostal, tedy dolní mez toho, co stačilo. Skutečná hranice může být níž i výš, protože školy přidávají vlastní kritéria, například známky nebo talentovou zkoušku, a podle nich mohou přijmout uchazeče se slabším testem.

Čtyři omezení, která se musí uvést spolu s číslem:

1. **Rok 2025.** Počítá se z předběžné verze dat uchazečů za rok 2025. Novější data existují, viz sada `cermat-uchazeci-kolo1` v registru stavu datových sad; do jejich převzetí je hodnota v katalogu 2026 převzatá a označená polem `historicka_data_rok`.
2. **Bez zaměření.** Zdroj nese jen REDIZO a KKOV. U 213 z 2 558 kombinací sdílí několik zaměření jednu hodnotu.
3. **Malé počty.** 1 586 ze 4 350 oborů má méně než deset přijatých. Minimum je tam jednotlivý uchazeč, ne stabilní vlastnost oboru, a nezobrazuje se.
4. **Nepředpovídá příští rok.** Popisuje jeden ročník, nikoli požadavek školy.

**Řazení v Simulátoru přijímaček** (rozhodnutí zadavatele 29. 9. 2026, návrh simulátoru oddíl 12, bod 9): volba „od nejvyšší hranice přijetí“ řadí nabídky sestupně podle nejnižšího výsledku mezi přijatými z pásem přijetí roku podle registru (`min_prijaty`, index `public/simulator_pasma_{rok}.json`). Obory s méně než deseti přijatými (`MIN_PRIJATYCH_PRO_HRANICI`) a bez hodnoty se neřadí mezi ostatní, ale na konec, protože chybějící hodnota není nula. Na konec jdou i obory, kde hranice soutěže nevznikla nebo o ní nerozhodoval test: obory s talentovou zkouškou, obory, kde nikoho neodmítli kvůli počtu míst, a obory s rozporem počtů. U řazení stojí věta, že těžší přijetí neznamená lepší školu. Neřadí se podle vzdálenosti uchazečova výsledku od hranice ani podle pásma nejistoty.


**Meziroční posun** (doklad `docs/podklady/overeni-pasem-prijeti-2025-2026.json`, 2 315 oborů s aspoň deseti přijatými v obou ročnících 2025 a 2026): medián absolutní změny 5 bodů, změna o víc než 10 bodů u 16,4 % oborů, korelace 0,879. Tuto větu používá výhrada Simulátoru přijímaček „skupiny popisují 1. kolo, ne předpověď“ (slovy „typicky o 5 bodů, u šestiny oborů o víc než 10“). Návrh simulátoru uváděl 3 body; to je medián změny **šířky** pásma nejistoty, ne posunu hranice.
### Medián JPZ přijatých
Prostřední výsledek jednotné zkoušky mezi přijatými: polovina přijatých měla stejně nebo míň, polovina stejně nebo víc. Rozsah 0 až 100 bodů. Pole `median_prijatych` v `public/pasma_prijeti_{rok}.json`, generuje `scripts/build-pasma-prijeti.py`.

**Proč vedle průměru.** Rozdělení výsledků přijatých je šikmé doprava: pár výborných výsledků táhne průměr nahoru, takže průměr přeceňuje typického přijatého. Na 2 517 nabídkách roku 2026 s aspoň deseti přijatými leží medián **systematicky pod průměrem**, mediánově o 1,1 bodu (dolní čtvrtina −2,3, horní −0,1); rozdíl aspoň 2 body má 35 % oborů, aspoň 5 bodů 2,4 %. Jednotný záporný směr je ta šikmost.

**Tři meze, které platí spolu s číslem:**

1. **Aspoň deset přijatých.** Pod tím se nezobrazuje, stejně jako nejnižší výsledek mezi přijatými; je to pak údaj o jednotlivcích. Splňuje 2 517 z 2 879 oborů roku 2026.
2. **Bez zaměření.** Zdroj nese jen REDIZO a KKOV, takže u 440 z 3 091 nabídek (14,2 %) sdílí několik zaměření jednu hodnotu. Táž mez jako u nejnižšího výsledku mezi přijatými.
3. **Mezi ročníky se nesrovnává.** Body odrážejí obtížnost testu; k srovnání ročníků slouží průměrné percentilové umístění přijatých.

**Neříká nic o náročnosti studia ani o kvalitě výuky.** Popisuje, s jakými výsledky přicházejí spolužáci.

Nezaměňovat s **průměrem JPZ přijatých** z oddílu výše. Ten pochází z agregátů CERMATu a platí za nabídku **včetně zaměření**; tenhle za celý obor školy. Zobrazují se vedle sebe právě proto, že se liší, a rozdíl se nedopočítává.

**Nahrazuje pole `jpz_median` a `jpz_prumer_actual`** ze staršího katalogu (17. 9. 2026). Ta vznikala v `scripts/enrich_schools_data.py`, který čte sloupce podle pozice a od revize zdroje počítá chybně, a pocházela z předběžné verze dat za rok 2025. Na webu se nikdy nepoužila. Mezivýsledek `data/jpz_stats_2025.json` tím pozbyl roli; jeho pole `cj_at_jpz_min`, `ma_at_jpz_min`, `cj_min_independent` a `ma_min_independent` se **nepřebírají**, protože každé určuje jediný uchazeč a poslední dvě mohou pocházet od dvou různých lidí, takže vedle sebe popisují uchazeče, který nemusí existovat.

### Soutěžící o obor
Přijatí a ti, kdo se nevešli kvůli kapacitě, dohromady. Je to jmenovatel všech ukazatelů o hranici přijetí.

Na stránce se píše **„soutěžící uchazeči“** a při prvním výskytu v bloku se vysvětlí: „tedy ti, kdo splnili podmínky přijetí a nebyli přijati jinam podle vyšší priority na přihlášce“ ([slovník pojmů](slovnik-pojmu.md)). Samotné „soutěžící“ ani „uchazeči“ místo tohoto pojmu nestačí: uchazeči jsou všichni přihlášení.

Dvě skupiny do něj **nepatří** a při zobrazení se uvádějí zvlášť:

- **Přijati na vyšší prioritu**: byli přijati na obor uvedený na přihlášce výš, a o toto místo proto už nesoutěžili. Mají lepší výsledky než soutěžící, mediánově o 8,7 bodu u 97 % oborů, takže počty soutěžících nejsou všichni uchazeči s daným výsledkem.
- **Nesplnili podmínky**: vypadli na jiném kritériu než na výsledku testu.

U osmiletého gymnázia J. S. Machara bylo v roce 2025 soutěžících 67, ale nesplnilo podmínky 107 dalších uchazečů. Podíl přijatých ze soutěžících by bez této poznámky byl zavádějící.

**Počet soutěžících v pásmech se od souhrnů 1. kola liší a má se lišit.** Pásma, *Pořadí mezi soutěžícími* a kontext přihlášek počítají soutěžící z dat uchazečů (`soutezicich`), *Podíl přijatých ze soutěžících* z oficiálních souhrnů CERMAT za nabídku. Po omezení na denní nezkrácené studium (verze 1.40) se shoduje 1 677 z 2 830 oborů roku 2026 a 1 287 z 2 797 roku 2025. Součet absolutních rozdílů 2 762 osob (2026) a 4 263 (2025) se rozkládá takto (`docs/podklady/shoda-soutezicich-se-souhrny-2026-09-28.md`):

| Příčina | 2026 osob / oborů | 2025 osob / oborů | Povaha |
|---|---|---|---|
| Přihlášky uchazeče bez výsledku jednotné zkoušky (`c_m_procentni_skor` prázdné) | 1 243 / 725 | 3 168 / 1 295 | definice: pásma potřebují výsledek, souhrn počítá všechny |
| Vzdal se přijetí: souhrn ho vede ve sloupci „vzdal se“, pásma ho v obou ročnících počítají jako přijetí | 1 004 / 631 | 948 / 599 | pravidlo: data uchazečů 2026 vzdání se nerozlišují a vedou ho jako přijetí; data 2025 ho rozlišují (`vzdal_se_prijeti`, `vzdal_se_prijeti_po_terminu`) a počítá se také jako přijetí, aby ročníky byly srovnatelné (verze 1.42) |
| Víc přihlášek téhož uchazeče na obor (zaměření, den a den2) | 898 / 100 | 929 / 113 | definice: pásma počítají osoby (verze 1.37), souhrn přihlášky |
| Nevysvětlený zbytek | 147 / 73 | 98 / 54 | nesoulad dvou souborů CERMAT (například 600015629_78-42-M/08: data uchazečů 14 přijatých, souhrn 15) |

Co z toho plyne: *Podíl přijatých ze soutěžících* a počty soutěžících v pásmech se na jedné stránce nesmí vydávat za tutéž veličinu. Uchazeč, který se přijetí vzdal, je v pásmech obou ročníků mezi přijatými: v roce 2026 jinak nejde (data ho nerozlišují), v roce 2025 se tak počítá kvůli srovnatelnosti ročníků. Počet přijatých v pásmech proto neříká, kolik uchazečů na obor nakonec nastoupilo.


**Kde se zobrazuje: Simulátor přijímaček** jako podmínka skupin (rozpor počtů soutěžících, přijatých a nevešlých vede do „bez srovnání“).
### Podíl přijatých ze soutěžících
`přijatí ÷ (přijatí + nepřijatí kvůli kapacitě)` za nabídku a ročník. Zdroj: CERMAT, souhrny 1. kola. Pole `podil_prijatych_ze_soutezicich` v `public/souhrny_kolo1.json`.

Odpovídá přímo na otázku „jak těžké je se sem dostat“ ve tvaru, kterému rozumí každý: z uchazečů, kteří splnili podmínky školy a o místo tu opravdu soutěžili, se dostal každý kolikátý. U osmiletého gymnázia J. S. Machara v roce 2026 30 ze 112, zhruba každý čtvrtý; v roce 2025 29 ze 67.

Do jmenovatele **nepatří** uchazeči, kteří nesplnili podmínky, a ti, kdo byli přijati na obor výš na přihlášce; oba počty se uvádějí vedle, protože bez nich by podíl vypadal příznivěji, než jaký byl celý průběh (viz soutěžící o obor). Když nikdo nebyl odmítnut kvůli kapacitě, podíl je 1 a o přijetí rozhodovaly jen podmínky školy.

Rozdělení 2026 u 1 736 nabídek s aspoň jedním odmítnutým: dolní čtvrtina 0,46, medián 0,61, horní čtvrtina 0,78. Mezi roky 2025 a 2026 u 1 913 nabídek s aspoň 20 soutěžícími v obou letech korelace 0,727 a medián změny 9,3 procentního bodu (`docs/podklady/overeni-srovnani-rocniku.json`). S tlakem prvních voleb souhlasí pořadím (Spearman −0,76), tlak ale zůstává ověřeným ukazatelem pro předpověď dalšího roku.

**Neříká, jakou šanci má konkrétní uchazeč**, ani jak se to změní příští rok. Soutěžící nejsou náhodný vzorek: kdo se dostal výš, sem nesoutěžil, a ti mívají lepší výsledky.

### Obtížnost přijetí slovy
Slovní zařazení nabídky podle podílu přijatých ze soutěžících v jednom ročníku. Pole `zarazeni_obtiznosti`.

| Hodnota | Podmínka | Věta na stránce | Nabídek 2026 |
|---|---|---|---:|
| `kapacita_nerozhodovala` | nikdo nebyl odmítnut kvůli kapacitě | Místo bylo pro všechny, kdo splnili podmínky školy | 1 355 |
| `vetsina_uspela` | podíl aspoň 2/3 | Dostala se většina soutěžících | 739 |
| `stredne_tezke` | 1/2 až 2/3 | Dostat se sem je středně těžké | 476 |
| `tezke` | 1/3 až 1/2 | Dostat se sem je těžké | 353 |
| `velmi_tezke` | méně než 1/3 | Dostat se sem je velmi těžké | 168 |

Prahy jsou zlomky, které se dají říct slovy (třetina, polovina, dvě třetiny), ne kvantily; vycházejí z otázky rodiče, ne z rozdělení. Mezi roky 2025 a 2026 zůstalo zařazení stejné u 48,9 % a posunulo se nejvýš o stupeň u 90,3 % nabídek s aspoň 20 soutěžícími, **proto se věta vždy doplňuje podílem a předchozím ročníkem**, například „zhruba každý čtvrtý; rok předtím skoro každý druhý“.

Zařazení se nezobrazuje pod 10 soutěžícími (jeden uchazeč by přehodil stupeň) a u oborů s talentovou zkouškou se doplňuje větou, že rozhodovala i ona.

**Práh je pravidlo zobrazení, ne součást definice.** Datové pole `zarazeni_obtiznosti` v `public/souhrny_kolo1.json` proto nese hodnotu **i pro obory pod prahem** a kdokoli ho čte přímo, musí práh uplatnit sám. Od 17. 9. 2026 platí dělba: veličinu počítá `scripts/build-souhrny-kolo1.py`, práh uplatňuje `zarazeniObtiznosti` v `src/lib/obor-profil.ts`. Do té doby si zařazení počítaly obě strany zvlášť a lišily se právě o tenhle práh; ověřeno, že sjednocení nezměnilo ani jeden z 6 150 zobrazovaných záznamů.

**Nabídky bez jednotné zkoušky** (issue #244, etapa 3a, návrh oddíl 10.1): výpočet je stejný (`scripts/build-obory-bez-jpz.py` volá `zarazeni_obtiznosti` ze souhrnů), pravidlo zobrazení přísnější. Práh 10 soutěžících platí **i pro stupeň `kapacita_nerozhodovala`**, protože u malých učebních oborů by „místo pro všechny“ vycházelo z hrstky uchazečů; uplatňuje ho `obtiznostBezJpz` v `src/lib/obory-bez-jpz.ts`. U kategorií C, E, J a P se zařazení nezobrazuje vůbec (C a E jako citlivá skupina, J a P rozhodnutím vlastníka z 2. 10. 2026). Učební obory H 2026, jak je stránky ukážou: místo pro všechny 574, dostala se většina 302, středně těžké 164, těžké 78, velmi těžké 17; u ostatních 642 nabídek H se zařazení neuvádí.

**Kde se zobrazuje: simulátor** (issue #244, etapa 5, [doplněk návrhu simulátoru](navrh-simulator-doplnek-ucebni-obory.md)). Stupeň `kapacita_nerozhodovala` s prahem 10 soutěžících určuje u učebních oborů (H a E) **pojistku bez bodů**: učební obor, kde v 1. kole nikoho neodmítli kvůli počtu míst, splní v kontrole přihlášky požadavek pojistky. Počítá `vyhodnotUcebniObor` v `src/lib/ucebni-pojistka.ts` z počtů nabídky (po celém id včetně zaměření), ne z pole `zarazeni_obtiznosti`. Odznak ani slovní stupeň se v simulátoru nezobrazuje, věta mluví o místech („nikoho neodmítli kvůli počtu míst“), ne o obtížnosti, a „místo pro všechny“ se nepíše, protože u pojistky by znělo jako záruka. Pojistek 2026: H 574, E 71 (doklad `docs/podklady/mereni-obory-bez-jpz-2026.json`, `soutezici_prahy`).

**Není to hodnocení školy** a nesmí se používat k řazení škol. Nahrazuje zamítnutý index obtížnosti (oddíl 6) popisem jednoho ročníku, který jde ověřit ze zdroje. Podmínky školy mohou být hlavní překážkou i tam, kde kapacita nerozhodovala; proto se počet nesplněných podmínek uvádí vedle, kdykoli dosáhne počtu přijatých nebo 20 % přihlášek.

### Podíl přijatých podle bodového pásma
Pro každý obor rozdělení soutěžících do pásem po pěti bodech a podíl přijatých v každém pásmu. Pole `pasma` v `public/pasma_prijeti_2025.json`, generuje `scripts/build-pasma-prijeti.py`.

Zdroj jsou data uchazečů CERMATu za 1. kolo 2025 ve finální revizi ze 20. 5. 2026, **jen obory s povinnou jednotnou zkouškou**. Nejnižší výsledek JPZ mezi přijatými v katalogu (`jpz_min_actual`) se zatím počítá z předběžné verze, takže se od dolní meze pásma může lišit. U ostatních oborů mají výsledek jen uchazeči, kteří test psali kvůli jiné přihlášce.

Jednotka jsou body: součet češtiny a matematiky, každý předmět nejvýš 50 bodů, lepší z obou pokusů. Zdroj nese procentní skór 0 až 200 %, který se dělí dvěma a u běžného testu se tím rovná bodům. U upravených testů se procentní výsledek s body neshoduje.

Pásmo s méně než pěti soutěžícími se slučuje se sousedním, aby „1 z 1“ nevypadalo jako spolehlivých 100 %. Pásma se počítají jen u oborů s aspoň 30 soutěžícími, z nichž aspoň jeden byl odmítnut kvůli kapacitě; těch je 1 496.

Obory, kde nikdo odmítnut nebyl, pásma nemají: každé by vyšlo na 100 % a tabulka by vypadala jako záruka přijetí. Místo ní platí pole `nikdo_neodmitnut_pro_kapacitu`.

**Není to šance konkrétního uchazeče.** Popisuje, jak dopadli loňští uchazeči s podobným výsledkem. Kritéria, kapacita i složení uchazečů se mezi roky mění, takže formulace musí být v minulém čase o roce 2025.

Platí za celý obor školy bez rozlišení zaměření, viz omezení u nejnižšího výsledku JPZ mezi přijatými. Popisuje jen 1. kolo; druhé kolo zpracované není.

Doklady k tomuto a následujícím ukazatelům reprodukuje `scripts/validate-pasma-prijeti.py` do `docs/podklady/overeni-pasem-prijeti-2024-2025.json`.

### Rozhodl test
Pravděpodobnost, že náhodně vybraný přijatý měl lepší výsledek jednotné zkoušky než náhodně vybraný uchazeč, který se nevešel kvůli kapacitě. Plocha pod ROC křivkou. Pole `rozhodl_test`.

Hodnota 1,0 znamená, že o přijetí rozhodl výhradně výsledek testu. Hodnota 0,5 znamená, že výsledek nerozhodoval vůbec.

Ukládá se zaokrouhlené na tři desetinná místa. Počítá se u oborů s aspoň deseti přijatými a pěti odmítnutými kvůli kapacitě, v pásmech 2026 u 1 406. Medián je 0,980, hodnotu 1,000 má 13,6 % oborů, aspoň 0,85 má 92,8 %.

Na stránce se zobrazuje jedna ze tří vět podle hodnoty: 0,97 a výš, 0,85 až 0,97, pod 0,85. Z pásem přijetí 2026 (zobrazený ročník) mezi 1 393 obory s hodnotou `rozhodl_test` a bez talentové zkoušky (`talentova_zkouska` nepravdivé) připadá na první 59,2 % (825), na druhou 34,1 % (475) a na třetí 6,7 % (93). V roce 2025 to bylo 1 420 oborů a 52,3 / 42,1 / 5,6 %.

**Mezi ročníky je stabilní jen hrubě.** Na 1 166 oborech spárovaných mezi roky 2025 a 2026 je korelace **0,636** a medián absolutní změny 0,01. Hodnoty se drží blízko sebe, ale pořadí oborů v úzkém pásmu kolem 0,97 se mění. Proto se neřadí a nezobrazuje jako číslo, jen jako tři kategorie.

Na dvojici 2024–2025 vycházela korelace 0,725 na 1 158 oborech, takže **novější dvojice ročníků vyšla hůř**. Zařazení do tří kategorií se přitom mezi roky 2025 a 2026 mění u 307 z 1 166 oborů, tedy u 26 %. Je to důvod tuto míru dál nezobrazovat jako číslo a nepoužívat k řazení, ne důvod ji zrušit: medián změny zůstává 0,01 a věta o tom, co rozhodlo, popisuje jeden ročník. Starší hodnoty: do verze 1.6 tu stála korelace 0,783, spočítaná včetně oborů bez povinné zkoušky, které ji uměle zvyšovaly; do verze 1.11 korelace 0,673 na 1 149 oborech z předběžné verze dat 2025; do verze 1.39 korelace 0,667 na 1 171 oborech (včetně nedenních forem studia); do verze 1.37 korelace 0,672 na 1 173 oborech se započtenými duplicitními zaměřeními. Doklad: `docs/podklady/overeni-pasem-prijeti-2025-2026.json`.

**Slepé místo: kritéria, která test jen převažují.** Ukazatel měří shodu pořadí podle *součtu* obou testů s výsledkem přijímání. Kritérium, které jeden předmět váží víc, pořadí podle součtu skoro nezmění — a ukazatel ho neuvidí. Doložený protipříklad (22. 9. 2026, podnět čtenáře): Gymnázium Christiana Dopplera má `rozhodl_test` 0,994 (čtyřleté) a 0,981 (osmileté), a přitom počítá 125 bodů = 50 ČJ + 50 M + 25 za jeden z testů × 0,5 — matematiku u čtyřletého, u osmiletého podle oboru M nebo ČJ (zdroj: gchd.cz/pro-uchazece/prijimaci-rizeni/). Věta na kartě proto nesmí tvrdit, že „rozhodl test“; smí říct jen, že pořadí podle součtu odpovídalo výsledku, a musí slepé místo pojmenovat.

Jak velké slepé místo je, měří **předmětový sklon** (`scripts/predmetovy-sklon.py`, doklad `docs/podklady/predmetovy-sklon-2026.json`): mezi soutěžícími se stejným součtem (pětibodová pásma) rozdíl průměrné matematiky přijatých a odmítnutých kvůli kapacitě. Na 337 oborech s aspoň 20 soutěžícími v překrývajících se pásmech má nápadný sklon (aspoň 2 body a |z| ≥ 2,5) **70 oborů, tedy 21 %** — 44 ve prospěch matematiky, 26 ve prospěch češtiny (od verze 1.40 jen denní nezkrácené studium; ve verzi 1.38 71 z 345, dřív 73 z 354). **Netýká se jen výběrových gymnázií:** podíl roste s výběrovostí (16 % v dolní třetině podle mediánu přijatých, 25 % v horní) a je nejvyšší u víceletých gymnázií (39–40 %), ale nápadný sklon má i 23 oborů SOŠ, 4 SOU a 4 nástavby. Osmileté gymnázium Dopplera je nejvýraznější případ v zemi (sklon −5,1 bodu, z = −9,7). Čtyřleté do měření nevstoupilo, protože pásmo 85–87 skoro nemá překryv — **u velmi těsných pásem metoda mlčí**, což není potvrzení, že kritérium chybí.

Předmětový sklon **není** ukazatel k zobrazení, je to prověrka. Neříká, jaké kritérium škola má, jen že s pořadím hýbe jeden předmět. Kritéria patří od školy; portál na ně má pole `odkaz_kriteria` a `kriteria_vlastnimi_slovy`.

**Neměří kvalitu ani spravedlnost.** Nízká hodnota znamená, že škola vážila i něco jiného než test, například prospěch nebo vlastní zkoušku, což je legitimní.

**Název je zkratka, ne důkaz příčiny.** Míra popisuje shodu pořadí podle testu s výsledkem přijímání. Škola, která řadí podle prospěchu, dosáhne vysoké hodnoty také, protože prospěch s výsledkem testu souvisí. Vysoká hodnota tedy neznamená, že jiné kritérium použito nebylo, jen že s testem nešlo do rozporu.

**Číslo se nezobrazuje**, zobrazuje se věta o tom, co znamená. Projekt si na této míře už jednou vylámal zuby: AUC 0,870 bylo v dřívějším textu nesprávně popsáno jako „správně odhadlo 87 % oborů“.

Nezobrazuje se u oborů s talentovou zkouškou (`talentova_zkouska`): uměleckých oborů skupiny 82 a gymnázií se sportovní přípravou 79-42. Místo ní stojí věta, že o přijetí rozhoduje i talentová zkouška, o které údaje nemáme. U sportovních gymnázií je medián 0,78 proti 0,976 u ostatních.

U záznamů sdílených víc zaměřeními nebo nabídkami (`vice_zamereni`) je medián 0,929 a nad čísly stojí upozornění. Příznak se počítá z vyššího z počtů zaměření v katalogu 2025 a nabídek téže kombinace školy a oboru v roce 2026.

### Pásmo nejistoty
Rozsah od nejnižšího výsledku mezi přijatými k nejvyššímu mezi nepřijatými kvůli kapacitě. Pole `pasmo_nejistoty`, obsazenost `v_pasmu_nejistoty`, přesné počty uvnitř `pasmo_nejistoty_soutezilo` a `pasmo_nejistoty_prijato`. Věta „z N uchazečů v tomto rozmezí se dostalo M“ smí použít jen přesné počty, nikdy součet pětibodových pásem. Dolní mez se na webu neukazuje u oborů s méně než deseti přijatými, stejně jako nejnižší výsledek mezi přijatými; konstanta `MIN_PRIJATYCH_PRO_HRANICI`.

Uvnitř tohoto rozsahu rozhodovala o přijetí i jiná kritéria než test. Pod ním se loni nedostal nikdo, nad ním se dostali všichni.

Medián podílu soutěžících v pásmu je 26,4 %.

Meze se dosazují do vět **každá zvlášť**: pod dolní mezí se nedostal nikdo, nad horní se dostali všichni. U 8,2 % z 1 439 oborů jsou obě meze shodné a platí třetí věta, že přesně s tímto výsledkem se někdo dostal a někdo ne. U 7,8 % je horní mez nižší než dolní a mezi nimi nespadl nikdo.

**Je to popis loňska, ne míra.** Oba konce určuje jediný uchazeč, takže se **nepoužívá k porovnávání oborů ani k řazení**. Šířka pásma je navíc mezi ročníky nestabilní: na 1 166 oborech spárovaných mezi roky 2025 a 2026 korelace 0,697 a medián změny 3 body proti mediánové šířce 6 bodů (na dvojici 2024–2025 to bylo 0,692, 4 body a šířka 7 bodů). Ve verzi 1.4 tu stál ukazatel „překryv u hranice přijetí“, který z těchto dvou hodnot dělal měřítko; při záměně krajních hodnot za devadesátý a desátý percentil se u 41 % oborů obracel verdikt, a proto byl nahrazen mírou *rozhodl test*.


**Kde se zobrazuje: Simulátor přijímaček** jako meze skupin *Poloha vůči pásmu*; samotné meze se v seznamu nevypisují a neřadí se podle nich.
### Poloha vůči pásmu
Kam padá výsledek uchazeče (převedený výsledek testu, u více testů **nejhorší** z nich) proti pásmu 1. kola jednoho oboru. Kategorie, ne číslo. Funkce `polohaVuciPasmu` v `src/lib/poloha-vuci-pasmu.ts`, data z indexu `public/simulator_pasma_{rok}.json` (pásma přijetí, sada `cermat-uchazeci-kolo1`). Zobrazuje se jen v Simulátoru přijímaček.

| Kategorie | Podmínka (B = výsledek uchazeče) |
|---|---|
| nad pásmem | B nad horní mezí *Pásma nejistoty* |
| v pásmu | dolní mez ≤ B ≤ horní mez; při shodných mezích jen B rovno mezi |
| pod pásmem | B pod dolní mezí, tedy pod *Nejnižším výsledkem JPZ mezi přijatými*; u oboru bez pásma (málo nevešlých) B pod nejnižším přijatým |
| obory, kde nikoho neodmítli | `nikdo_neodmitnut_pro_kapacitu`; bez ohledu na B a počet přijatých |
| bez srovnání | talentový obor, obor přijímající podle jiného druhu testu, méně než `MIN_PRIJATYCH_PRO_HRANICI` přijatých, obor bez pásma s B nad nejnižším přijatým, chybějící údaj, rozpor počtů (soutěžící ≠ přijatí + nevešlí, v pásmu přijato > soutěžilo) |

Horní mez pod dolní (7,8 % oborů s pásmem): B od dolní meze nad pásmem, B do horní meze pod pásmem, mezi nimi v pásmu s větou, že hranice ležela právě tady a s takovým výsledkem nesoutěžil nikdo. Chybějící údaj se nikdy nepočítá jako „pod pásmem“.

**Co neříká:**
- Není pravděpodobnost přijetí ani předpověď; popisuje jedno 1. kolo.
- Nepoužívá se k řazení oborů (řadí se podle dojezdu nebo podle *Nejnižšího výsledku JPZ mezi přijatými*, nikdy podle vzdálenosti B od hranice).
- Platí za obor školy bez zaměření (REDIZO_KKOV).
- U výsledku bez převodu platí jen pro stejně těžký test jako ostrý test roku pásem.

### Percentil nejnižšího přijatého
Kolik ze 100 uchazečů v celé zemi mělo stejný nebo horší výsledek než nejnižší přijatý na obor. Pole `min_prijaty_percentil`.

Počítá se z řádků souboru uchazečů, kde je každý uchazeč jednou bez ohledu na počet přihlášek. Do 13. 9. 2026 se počítal přes záznamy uchazeč krát obor, takže uchazeč s třemi přihláškami vážil trojnásobně.

Odstraňuje vliv obtížnosti testu. Mezi roky 2025 a 2026 stoupl medián výsledku uchazečů ze 46 na 49 bodů a nejnižší přijatý v bodech se posunul mediánově o +1 bod, kdežto jeho percentil o −0,11 bodu. Týž jev opačným směrem byl mezi roky 2024 a 2025: medián klesl z 54 na 46 bodů, hranice v bodech o 3 body dolů, percentil o +1,7 bodu nahoru. **Nezpřesňuje ale predikci**: korelace mezi roky 2025 a 2026 je 0,883 u percentilu proti 0,879 u bodů (2024–2025: 0,867 proti 0,859).

Souhrny CERMATu nesou oficiální variantu po nabídkách, `ČJ+MA – PERCENTIL – MIN (PŘIJATI)`, pole `min_prijaty_percentil_souhrn`, vyplněné jen při aspoň deseti přijatých s výsledkem. U oborů s jedinou nabídkou se s hodnotou z dat uchazečů shoduje do 2 bodů u 2 039 z 2 278 v roce 2025 a u 2 182 z 2 286 v roce 2026; percentilovou základnu legenda souhrnu neuvádí. Na stránce se používá jedna z nich a vždy se jménem tohoto ukazatele.

### Převedený výsledek testu
Body, které by v roce zobrazených pásem přijetí měl uchazeč na **stejném místě v pořadí**, na jakém by s výsledkem cvičného testu stál mezi všemi, kdo ten test psali v ostrém termínu. Pole `druhy.{4|6|8}.terminy[].celkem.body_cil` (součet češtiny a matematiky, 0–100) a `terminy[].cj` / `.ma` (předmět zvlášť, 0–50) v `public/prevod_testu_{rok}.json`; index pole jsou body z testu. Jednotka body cílového roku.

Výpočet (ekvipercentilové převádění, `scripts/build-prevod-testu.py`): pořadí výsledku mezi řešiteli daného termínu se středním pořadím, (horších + polovina shodných) / všech; pak hodnota se stejným podílem v rozdělení cílového roku s lineární interpolací. Zdroj testu: položková data JPZ roku testu, `dt_body`, součet jen u uchazečů, kteří v tomtéž termínu psali oba testy (párování podle `id`). Zdroj cíle: data uchazečů cílového roku, `c_m_procentni_skor` / 2, tedy tatáž definice jako u pásem přijetí (lepší z pokusů), **jen uchazeči, kteří psali tentýž druh testu**. Druhy jsou tři: čtyřleté obory a nástavby (test pro 9. třídu), šestiletá gymnázia (7. třída, obory K/61) a osmiletá gymnázia (5. třída, K/81); druh uchazeče se určí z oborů na přihlášce. Do 28. 9. 2026 se čtyřletý test převáděl proti všem uchazečům včetně 25 400 uchazečů o víceletá gymnázia, kteří psali jiný test. Rok testu určuje sada `cermat-prevod-testu`, cílový rok sada `cermat-uchazeci-kolo1`.

Proč: obtížnost se liší i mezi termíny téhož roku. 50 bodů z 1. řádného termínu 2024 odpovídá 53 bodům roku 2026, stejných 50 bodů z 2. řádného termínu 48 bodům; u 80 bodů je rozdíl 81 proti 75.

**Co neříká:**
- Neříká, jak by uchazeč dopadl u zkoušky. Předpokládá, že cvičný test psal celý, na čas, bez oprav a poprvé; TAU opravy dovoluje a doma se píše bez stresu, takže převedený výsledek spíš nadhodnocuje.
- Předpokládá, že se pořadí mezi ročníky zachovává, ne že jsou testy stejně těžké. Populace uchazečů se mezi roky mění málo, ale mění.
- Cílové rozdělení je **lepší ze dvou pokusů**, převáděný výsledek jeden pokus. Pořadí jednoho pokusu se tak mapuje na body lepšího pokusu na stejném místě; u uchazeče, kterému se jeden pokus nepovedl, to jeho skutečný lepší výsledek podhodnotí.
- **Náhradní termíny** (2024: 486 a 794 řešitelů obou testů) psala malá a jiná skupina, hlavně nemocní z řádného termínu. Jejich pořadí převod zkresluje, u 40 bodů o +14 bodů proti řádným termínům. Pole `spolehlive` je u nich `false` a na webu se nenabízejí, nebo jen s výhradou.
- Výsledek testu, který není v tabulkách (jiný rok, škola, soukromý test), převést nejde. Takové číslo se porovnává přímo s body cílového roku s výhradou, že platí jen pro stejně těžký test.

**Kde se zobrazuje:** stránka oboru, důkaz „S kolika body se kdo dostal a kde byste stáli vy“ (komponenta `KdeStojim`, jen u oboru, kde se soutěžící uchazeči nevešli), a prototyp `/prototyp/pasma`; Simulátor přijímaček (`/simulator`: krok 1, skupiny a výhrady v kroku 3).

**Údaj od školy (portál, pilot):** formulář `/pro-skoly/kriteria` počítá týž ukazatel ze strukturovaného zadání školy (`src/lib/kriteria-struktura.ts`, `souhrnBodovani`): maximum JPZ = (max ČJL × váha ČJL + max MAT × váha MAT) × přepočet / 100, podíl = maximum JPZ / (maximum JPZ + součet kladných maxim dalších bodů). Srážky (záporné maximum) se do celku nepočítají; chybí-li u některé složky maximum, podíl je neznámý. Zobrazuje se jen škole ve formuláři jako kontrola součtu, uchazečům zatím ne.

### Pořadí mezi soutěžícími
Kolik soutěžících uchazečů o obor mělo v roce pásem **vyšší** výsledek než zadaný, a kolik stejný. Soutěžící uchazeči jsou přijatí a ti, kdo se nevešli kvůli kapacitě (tatáž množina jako `soutezicich` v pásmech přijetí). Zdroj `public/pozice_soutezicich_{rok}.json` (`scripts/build-pozice-soutezicich.py`): u každého oboru počet soutěžících s každým výsledkem, každý uchazeč u oboru jednou, i když se hlásil do více zaměření téhož oboru; součty sedí se `soutezicich` v pásmech přijetí. Jednotka uchazeči. Obory s méně než deseti soutěžícími se nevedou (`MIN_PRIJATYCH`).

Věta: „Mezi 88 soutěžícími uchazeči roku 2026 mělo vyšší výsledek 30.“ Vždy s počtem přijatých, ať je vidět, kolik míst bylo.

**Co neříká:** Neříká, jestli by se uchazeč dostal: soutěžící jsou jen ti, kdo splnili podmínky a nedostali se výš na přihlášce, a o pořadí u škol s dalším bodováním rozhodovalo i něco jiného než test. Počítá se ze součtu testů; u školy, která váží předměty, je pořadí jiné (viz *Rozhodl test*, slepé místo). Popisuje jeden ročník.

**Kde se zobrazuje:** stránka oboru, důkaz „S kolika body se kdo dostal a kde byste stáli vy“ (komponenta `KdeStojim`, jen u oboru, kde se soutěžící uchazeči nevešli), a prototyp `/prototyp/pasma`. V Simulátoru přijímaček se neukazuje (návrh simulátoru oddíl 8).

### Nejslabší přijatý v předmětu
Výsledky **jednoho skutečného přijatého** s nejnižším výsledkem v daném předmětu, vždy s oběma jeho předměty. Pole `nejslabsi_cj` a `nejslabsi_ma` v `public/pasma_prijeti_{rok}.json`, každé jako `{cj, ma}`. Jednotka body 0 až 50 za předmět.

**Výpočet.** Mezi přijatými a zařazenými se najde uchazeč s nejnižší češtinou a uchazeč s nejnižší matematikou; při shodě rozhoduje druhý předmět. Zapisují se oba jeho výsledky, ne jen ten nejnižší. **Může jít o téhož člověka** a stránka to pak řekne jako jednu větu, ne jako dva údaje.

**Proč takhle.** Dvě samostatná minima, každé z jiného člověka, by vedle sebe popisovala uchazeče, který nemusí existovat; taková pole (`cj_min_independent`, `ma_min_independent`) slovník zamítl ve verzi 1.22. Dvojice s oběma předměty téhož člověka popisuje kombinaci, která opravdu nastala, a odpovídá na otázku, jestli jde slabší předmět dohnat tím druhým.

**Co neříká.** Je to údaj o jednotlivci: příští ročník ho nezopakuje a **k porovnávání ani řazení oborů se nepoužívá**. Není to hranice ani doporučení. Zobrazuje se jen při aspoň 10 přijatých s výsledkem obou testů.

### Podlaha slabšího předmětu
Nejnižší hodnota **slabšího z obou předmětů** mezi přijatými: pro každého přijatého se vezme menší ze dvojice čeština a matematika a z nich minimum. Pole `podlaha_slabsiho`, jednotka body 0 až 50.

**K čemu je.** Říká, jak hluboko smí jít jeden předmět, když druhý vyjde. Měření na 2 757 oborech s aspoň deseti přijatými (1. kolo 2026; doklad `docs/podklady/rozbor-skaly-a-predmetu.json`) ukazuje plynulý přechod podle obtížnosti přijetí: medián podlahy je 23 bodů u oborů, kam je velmi těžké se dostat, 16 u těžkých, 13 u středně těžkých, 10 tam, kde se dostala většina, a 7 tam, kde kapacita nerozhodovala.

**Co neříká.** Také ji určuje jediný uchazeč, takže se mezi ročníky nemusí opakovat a **nepoužívá se k řazení**. Neříká, že s vyšší hodnotou je přijetí jisté: škola má i vlastní kritéria.

### Nevyrovnaní přijatí
Kolik přijatých mělo mezi češtinou a matematikou rozdíl **aspoň 10 bodů**, a z kolika přijatých. Pole `nevyrovnanych` a `nevyrovnanych_z`, jednotka počet.

**Výpočet.** Podíl přijatých s `|čeština − matematika| ≥ 10` na škále 0 až 50 za předmět. Práh je v generátoru konstanta `NEVYROVNANY_ROZDIL`.

**Proč je z trojice nejdůležitější.** Jako jediný z rozboru předmětů **má jmenovatel**, takže snese slovní výklad i srovnání. Měření 1. kola 2026 (týž doklad): i na oborech, kam je velmi těžké se dostat, mělo takový rozdíl 23 % přijatých, u ostatních zhruba 37 %. Nevyrovnanost sama tedy překážkou není; překážkou je jeden opravdu slabý předmět.

**Co neříká.** Nic o konkrétním uchazeči a nic o tom, že by škola nevyrovnané výsledky zvýhodňovala nebo znevýhodňovala. Zobrazuje se jen při aspoň 10 přijatých s výsledkem obou testů.

### Celostátní medián uchazečů
Kolik bodů měl prostřední uchazeč v celé zemi v daném ročníku 1. kola. Pole `celostatni_median_uchazecu` v hlavičce `public/pasma_prijeti_{rok}.json`, vedle něj `celostatne_uchazecu` jako velikost populace. Jednotka body 0 až 100.

**Výpočet.** Medián výsledků všech uchazečů ze souboru dat uchazečů CERMATu; řádek souboru je jeden uchazeč, takže každý se počítá jednou bez ohledu na počet přihlášek. Počítá ho `scripts/build-pasma-prijeti.py` ze stejného rozdělení, ze kterého se berou percentily, takže obě čísla popisují tutéž populaci. Hodnoty: 2025 = 46,0 bodu ze 119 588 uchazečů, 2026 = 49,0 bodu ze 119 206.

**K čemu je.** Je to měřítko obtížnosti testu, bez kterého se **bodové výsledky dvou ročníků nesmí postavit vedle sebe**. Posun mezi roky 2025 a 2026 o +3 body udělala celá země, ne školy: průměr přijatých se posunul mediánově o +2,6 bodu, zatímco percentilové umístění přijatých o −0,1. Stránka oboru proto u každého roku uvádí i tohle číslo a čtenáře vede porovnat rozdíl oboru s posunem země, ne s nulou.

**Co neříká.** Nic o jednotlivé škole ani oboru. Není to hranice, práh ani doporučený počet bodů. Není to ani úplná náprava nesrovnatelnosti: k meziročnímu srovnání jedním číslem dál slouží percentilová umístění, ne body.

### Hustota u hranice
Podíl soutěžících, jejichž výsledek leží do pěti bodů od nejnižšího přijatého. Pole `hustota_u_hranice`.

Medián je 27,9 %, takže u poloviny oborů se kolem hranice tísní víc než čtvrtina uchazečů a rozhoduje jediný bod. Nízká hodnota znamená, že hranice leží v řídkém místě a jeden bod nic nemění.

### Hranice přijetí
**Nemáme a mít nebudeme.** CERMAT nezveřejňuje, kolik bodů měl poslední přijatý podle kritérií školy, a z průměru se to spočítat nedá. Nejbližší doložený údaj je nejnižší výsledek JPZ mezi přijatými výše, který je dolní mezí, ne hranicí.

Do 13. 9. 2026 tu stálo, že nemáme ani to minimum. Bylo to nesprávné: pole `jpz_min_actual` existuje v katalogu od začátku a počítá ho `scripts/enrich_schools_data.py`.

### Kapacita 2. kola
Počet míst, která škola vypsala ve 2. kole přijímacího řízení. Zdroj: CERMAT, `PZ{rok}_kolo2_skolobory_vysledky.xlsx`, sloupec `KAPACITA`. Pole `kapacita` v ročníku souboru `public/druhe_kolo.json`, generuje `scripts/build-druhe-kolo.py`.

**Nedá se dopočítat z 1. kola.** Rozdílu kapacity a přijatých z 1. kola se rovná jen u 46 % nabídek roku 2026, protože se do ní promítají uchazeči, kteří se přijetí vzdali, a rozhodnutí školy. Zobrazuje se jen zveřejněná hodnota.

Popisuje nabídku v jednom roce. Neříká, zda škola 2. kolo vypíše příště.

### Přihlášky ve 2. kole
Počet přihlášek podaných na nabídku ve 2. kole. Sloupec `PŘIHLÁŠKY CELKEM`, pole `prihlasky`.

Nesčítá se s přihláškami 1. kola; jde o jiné řízení s jinými uchazeči.

### Přijatí ve 2. kole
Počet přijatých ve 2. kole. Sloupec `PŘIJATÍ`, pole `prijati`. V roce 2026 obsadilo 2. kolo 4 946 z 12 034 vypsaných míst.

### Nepřijatí kvůli kapacitě ve 2. kole
Uchazeči, kteří ve 2. kole splnili podmínky, ale nevešli se. Sloupec `NEPŘIJATI - NEDOSTATEČNÁ KAPACITA`, pole `neveslo_se`. V roce 2026 se to stalo u 199 z 1 060 nabídek.

Ukazuje, že ani 2. kolo nemusí být jistota.

### Nejnižší výsledek přijatých ve 2. kole
Oficiální nejnižší součet bodů z češtiny a matematiky mezi přijatými ve 2. kole. Sloupec `ČJ+MA - % SKÓR - MIN (PŘIJATI)` dělený dvěma, škála 0 až 100 bodů. Pole `min_prijaty`, počet přijatých s výsledkem zkoušky `prijatych_s_vysledkem`.

**Zobrazuje se jen při aspoň deseti přijatých s výsledkem zkoušky**, stejně jako nejnižší výsledek JPZ mezi přijatými v 1. kole. V roce 2026 to splní 133 nabídek.

Není to hranice přijetí; škola mohla vážit i jiná kritéria.

### Nevypsané 2. kolo u nenaplněného oboru
Nabídka, která má ve výsledcích 1. kola méně přijatých uchazečů než míst a 2. kolo nevypsala. Kombinuje souhrn výsledků 1. kola se souhrnem 2. kola téhož roku. Pole `stav` s hodnotou `nenaplneno_bez_2_kola`.

V roce 2026 platí pro 37 % oborů, které ve výsledcích 1. kola mají méně přijatých než míst (618 nabídek; u 295 z nich je přijatých o jednoho méně než míst). Věta na webu proto varuje, že méně přijatých po 1. kole neznamená 2. kolo.

**Co neříká:** Souhrn 1. kola je stav k datu výsledků. Nezachycuje, jak škola místa obsadila potom, takže neříká, že místa zůstala neobsazená, ani proč škola 2. kolo nevypsala. Věta na webu proto popisuje čísla ze souhrnu a škole nic nepřisuzuje.

### Podíl přijímaček na bodování
Kolik procent bodů celkového hodnocení tvořila v kritériích přijetí jednotná přijímací zkouška. Zdroj `public/kriteria_prijeti_{rok}.json` (`scripts/build-kriteria-prijeti.py`), pracovní přepis PDF kritérií z DiPSy: u strojového přepisu podíl, který PDF deklaruje, jinak maximum za JPZ po přepočtu děleno součtem kladných maxim všech složek (srážky, například za sníženou známku z chování, se nepočítají); když přepis uvádí přijímačky i mezi složkami (bonus za předmět, přepočet celku, váha pořadí), podíl se z maxim nedopočítává: platí jen podíl výslovně uvedený v PDF, bez dalších kritérií 100 %, jinak se neuvádí; u „bodují jen přijímačky“ 100. Jednotka procenta, zaokrouhleno na celá. Bez známých maxim všech složek se neuvádí.

**Co neříká:** Není ověřený: přepis dělá model nebo člověk z PDF a může obsahovat chybu, i když mechanická kontrola citací nic nenašla. Kontrola 30 vzorků (28. 9. 2026, `docs/podklady/dipsy-kriteria-kontrola-30-2026-09-28.md`) našla podstatnou chybu zhruba u každého desátého přepisu, nejčastěji záměnu oboru ve společném PDF. Platí pro rok kritérií (2026), ne pro nové přijímací řízení; školy kritéria mění. Neříká, jak moc další složky **rozhodovaly**: složka s velkým maximem, kterou všichni dostanou plnou, pořadí nemění. Nepoužívá se k řazení ani k výpočtu bodů uchazeče.

**Kde se zobrazuje:** stránka oboru, důkaz „S kolika body se kdo dostal a kde byste stáli vy“ (komponenta `KdeStojim`, jen u oboru, kde se soutěžící uchazeči nevešli), a prototyp `/prototyp/pasma`; Simulátor přijímaček (`/simulator`: krok 1, skupiny a výhrady v kroku 3). Blok kritérií jen tam, kde podle přepisu nerozhodovala jen JPZ; jinak věta, že škola přijímala podle jednotné přijímací zkoušky.

### Body talentové zkoušky konzervatoře
Části talentové zkoušky, které konzervatoř vyhlásila v kritériích přijetí, s **nejvyšším počtem bodů** a **minimem** pro postup nebo úspěch, jak je uvádí dokument školy; k tomu podmínka úspěchu a způsob pořadí slovy. Zdroj `src/data/kriteria-konzervatori-2027.json` (pole `kriteria`), přepis textu stránek a PDF škol skriptem `scripts/kriteria-konzervatori-prepis.py` a ruční kontrola každého údaje proti dokumentu školy ([zdroje dat](zdroje-dat.md), oddíl 2.13a). Nic se nedopočítává: číslo je opsané z dokumentu, jednotkou jsou body té školy (desetinné hodnoty jen tam, kde je škola uvádí). Rozsah: konzervatoře z rejstříku, obory 82-44-P až 82-47-P, školní rok podle registru (sada `kriteria-konzervatori-odkazy`).

**Neříká:** Body různých škol nejsou srovnatelné (každá škola má vlastní stupnici, některé hodnotí známkou nebo slovně). Minimum není hranice přijetí: o přijetí rozhoduje pořadí a kapacita. Přepis je zkrácený (bez příloh přihlášky, posudků a úprav pro uchazeče se speciálními potřebami) a škola může dokument po kontrole změnit; platí znění školy. Nepoužívá se k řazení škol ani k výpočtu bodů uchazeče.

**Kde se zobrazuje:** `/prijimacky-2027`, oddíl konzervatoří, rozbalovací blok „Jak škola hodnotí talentovou zkoušku“ u školy.

## 3. Kohorty přijatých

Devět skupin přijatých podle úrovně a vyváženosti výsledku, například „Výborný matematik“ nebo „Slabší humanitní“. Definice hranic je v `public/cohort_meta.json`.

Normalizace ročníku 2025: čeština průměr 27,87 a směrodatná odchylka 10,11, matematika průměr 19,71 a odchylka 9,97. Úroveň je průměr obou z-skóre, vyváženost jejich rozdíl.

Popisují složení přijatých, ne šanci konkrétního uchazeče.

## 4. Zařazení do srovnatelné skupiny

Aby číslo něco znamenalo, porovnává se s rozdělením téhož ukazatele v ročníku.

**Srovnatelná skupina** je dvojice typ školy a délka studia, například čtyřleté gymnázium nebo dvouletá nástavba. Napříč typy se neporovnává; medián přihlášek na místo je u osmiletých gymnázií 3,31, u učebních oborů 2,04, a rozdíl nevypovídá o náročnosti, ale o tom, že jde o jiné vzdělávání.

**Percentil ve skupině** je podíl nabídek ve skupině s hodnotou menší nebo rovnou dané hodnotě. Vyjadřuje se slovy: „vyšší poptávka než u čtyř pětin čtyřletých gymnázií“.

Rozdělení se počítá z aktuálního ročníku, nikdy se nezadává ručně, a přepočítává se s každým importem.

### Percentil ve srovnatelné skupině
Podíl nabídek téže srovnatelné skupiny a téhož ročníku s hodnotou ukazatele menší nebo rovnou hodnotě nabídky, v procentech. Rozdělení tlaku prvních voleb nese `public/souhrny_kolo1.json` v `skupiny.{rok}.{typ_délka}`; skupiny se počítají ze souhrnu každého ročníku zvlášť.

Formulace na stránce: „vyšší nebo stejný jako u 94 ze 100 osmiletých gymnázií“. Ve skupině s méně než 30 nabídkami se percentil nezobrazuje, jen poloha na tečkovém grafu.

**Neříká nic o kvalitě.** Popisuje polohu v rozdělení jednoho ukazatele v jednom roce.

### Pořadí v kraji
Pořadí nabídky mezi nabídkami téže srovnatelné skupiny (typ školy a délka studia) ve stejném kraji a ročníku. Praha je samostatný kraj. Počítá se ze souhrnů 1. kola ve `src/lib/souhrny-kolo1.ts` podle dvou ukazatelů a nikdy z jejich kombinace:

| Pořadí | Ukazatel | Směr | Stabilita 2025→2026 |
|---|---|---|---|
| **podle zájmu** | tlak prvních voleb | vyšší hodnota = vyšší pořadí | ve stejné třetině pořadí 66,4 %, medián posunu 5 míst |
| **podle výsledků přijatých** | průměrné percentilové umístění přijatých | vyšší hodnota = vyšší pořadí | ve stejné třetině pořadí 68,1 %, medián posunu 5 míst |

Stabilita měřena na 2 757 a 2 723 spárovaných nabídkách ve skupinách s aspoň 10 nabídkami v obou letech. Shodná hodnota dává shodné pořadí („2.–3.“).

**Nezobrazuje se ve skupině s méně než 10 nabídkami** (19 z 96 skupin kraj × typ v roce 2026, například osmiletá gymnázia v Karlovarském kraji: 7). **Podle obtížnosti přijetí se neřadí**: pořadí podle podílu přijatých ze soutěžících uchazečů se mezi roky přehazuje, u osmiletého gymnázia J. S. Machara ze 7. na 17. místo z 32.

Na stránce vždy s ukazatelem, skupinou, krajem, rokem a předchozím rokem: „2. z 32 osmiletých gymnázií ve Středočeském kraji podle výsledků přijatých (2026; v roce 2025 také 2.)“. **Neříká, která škola je lepší.** Pořadí podle výsledků přijatých popisuje, s jakými výsledky sem uchazeči přicházejí, ne kvalitu výuky. Hranice kraje neodpovídá tomu, kam se uchazeči skutečně hlásí (u Machara je zhruba polovina oborů výš a níž na přihlášce v Praze), proto pořadí doplňuje, ale nenahrazuje obory výš a níž na přihlášce.

### Změna mezi ročníky
Rozdíl hodnoty ukazatele v zobrazeném ročníku a v předchozím ročníku téže nabídky. Počítá se jen u nabídek spárovaných podle `docs/grafy-skoly-a-oboru-2027.md`, pravidlo 7: shodný klíč nabídky, pár z mapy nabídek ročníku (`public/offer_mapping_{rok}.json`, na které stojí i stránky nabídek), nebo jediná nabídka téže školy a oboru v obou ročnících. Způsob párování nese pole `parovani`. Mezi roky 2025 a 2026 je spárováno 2 934 z 3 091 nabídek: 2 315 shodným klíčem, 543 jako jediná nabídka téže školy a oboru, 61 jednoznačnou shodou textu zaměření a 15 ručně ověřenými páry.

Srovnávat mezi ročníky se smí kapacita, přihlášky na místo, tlak a podíl prvních voleb a průměrné percentilové umístění přijatých. **Body JPZ se mezi ročníky nesrovnávají**, posun odráží obtížnost testu.

Typická změna mezi 2025 a 2026, dolní čtvrtina / medián / horní čtvrtina: přihlášky na místo −0,48 / −0,04 / +0,40, tlak prvních voleb −0,23 / −0,03 / +0,20, podíl prvních voleb −5,9 / −0,2 / +5,1 procentního bodu, kapacita beze změny u většiny nabídek.

**Neříká, proč se zájem změnil**, ani zda změna vydrží. Ze dvou ročníků nejde mluvit o trendu; slovo „trend“ se nepoužívá, dokud řada nemá aspoň tři doložené ročníky.

## 5. Maturitní výsledky

Analytický návrh je schválený v [maturitní výsledky a kvalita školy](maturitni-vysledky-a-kvalita-skoly-2027.md). Od 14. 9. 2026 vzniká soubor `public/maturita_skoly.json` skriptem `scripts/build-maturita-skoly.py` přes datovou linku (sada `cermat-maturita`); pole mají názvy z kontraktu níže. Od 14. 9. 2026 je sada přepnutá na jaro 2026 a **web soubor čte na stránce školy** (`src/lib/skola-profil-data.ts`).

### Granularita, která rozhoduje o všem
CERMAT zveřejňuje maturitu za právnickou osobu (`redizo`) a za školu ve skupině oborů (`redizo_smo16`). Skupina `SMO16` **není** kód oboru `KKOV`.

Z toho plyne tvrdé pravidlo: školní agregát se nikdy nezobrazí jako výsledek konkrétního oboru. Když přesný oborový výsledek nemáme, nadpis zní „výsledek školy ve skupině oborů“.

### Úspěšnost maturity
Podíl úspěšných **z přihlášených** ke společné části, jak ho počítá CERMAT ve sloupci `PODÍL ÚSPĚŠNÝCH (%)`. Pole `passRate`. Vždy se jmenovatelem vedle podílu, a to se **stejným** jmenovatelem, ze kterého je podíl spočítaný: „maturitu udělalo 45 ze 47 přihlášených“.

Doprovodná pole ze stejného bloku: `registered` přihlášení, `took` konající, `passed` úspěšní, `failed` neúspěšní, `absent` nekonající, `nonParticipationRate` neúčast z přihlášených, `grossFailureRate` hrubá neúspěšnost z přihlášených.

Podíl z těch, kdo zkoušku skutečně konali, je samostatný ukazatel *Úspěšnost maturity z konajících* (od 17. 10. 2026); `passRate` se kvůli němu nemění.

**Změna výpočtu 17. 9. 2026 (dřív podíl z konajících).** Do té doby tenhle soupis tvrdil, že `passRate` je podíl z konajících, a stránka školy vedle procenta vypisovala počet konajících. Vznikl z toho nesoulad: „98,2 %“ vedle „55 z 55“. Zjištěno při revizi maturitního oddílu po zpětné vazbě na Gymnáziu Nad Štolou 14. 9. 2026. Doklad z `public/maturita_skoly.json`: škola s `registered` 47, `took` 46, `passed` 45 má `passRate` 95,74, což je 45/47; z konajících by vyšlo 97,83. Souhlasí i se soupisem zdrojů, oddíl 2.11, kde je `PODÍL ÚSPĚŠNÝCH (%)` definovaný jako úspěšní z přihlášených. **Hodnoty v datech se nemění**, mění se jejich výklad a jmenovatel uváděný na stránce.

**Neříká**, kolik žáků školu dokončí: kdo k maturitě vůbec nešel, je v `absent`, a škola může úspěšnost zvýšit tím, že slabé žáky ke zkoušce nepustí. Proto se vedle podílu uvádí i počet nekonajících, viz Neúčast u maturity.

### Úspěšnost maturity z konajících
Podíl úspěšných ze žáků, kteří společnou část maturity v jarním období **skutečně konali**: `passed / took · 100`, tedy `USPĚLI / KONALI`. Jednotka procenta, rozsah 0 až 100. Zdroj: CERMAT, `MZ{rok}j_SC_skolobory.xlsx`, blok společné části, sloupce `KONALI` a `USPĚLI` (pole `took` a `passed` v `public/maturita_skoly.json`). Platí pro skupinu oborů školy (`redizo_smo16`) i pro maturitu za celou školu (`CELKEM`).

**Kde se počítá.** V datech se neukládá; počítá ho při zobrazení funkce `passRateOfTakers` v `src/lib/skola-vyklad.ts` z počtů, které soubor nese vždy. Je to doplněk sloupce `ČISTÁ NEÚSPĚŠNOST (%)` do sta (ten CERMAT počítá z konajících, viz [soupis zdrojů](zdroje-dat.md), oddíl 2.11); dopočet z počtů je stejný jako u ostatních podílů ověřených v `docs/podklady/overeni-sloupcu-maturity.json`, proto se sloupec nepřebírá a generátor ani data se kvůli němu nemění.

**Meze zveřejnění** jsou tytéž jako u *Úspěšnosti maturity*: při příznaku `counts_only` (méně než 10 konajících) a `unavailable` se podíl nezobrazuje a zůstanou jen počty; při `small_sample` (10 až 29 konajících) se zobrazí a stránka ročník označí jako malý.

**Na stránce** (rozhodnutí vlastníka 17. 10. 2026, issue #375) stojí vždy **vedle** *Úspěšnosti maturity* z přihlášených, nikdy místo ní, a vždy se svým jmenovatelem: „Z těch, kdo ke zkoušce skutečně šli, ji udělalo 40 z 54, tedy 74,1 %.“ Ukazuje se jen tam, kde se počet konajících liší od počtu přihlášených; jinak jsou obě čísla stejná. Stránka školy: souhrnná věta za celou školu a řádek každé skupiny oborů v oddílu Jak si škola vede.

**Neříká**, kolik přihlášených maturitu udělalo, ani kolik žáků školu dokončí: kdo ke zkoušce nešel (`absent`), ve jmenovateli není. Škola, která slabé žáky ke zkoušce nepustí, má tenhle podíl vysoký, i když velká část ročníku maturitu neudělala; proto se nikdy neukazuje bez úspěšnosti z přihlášených. Neříká ani výsledek podzimního termínu nebo opravných zkoušek; data jsou jen za jaro.

### Neúčast u maturity
Podíl přihlášených ke společné části, kteří zkoušku **nekonali**, jak ho počítá CERMAT ve sloupci `NEÚČAST (%)`: `NEKONALI / PŘIHLÁŠENI`. Pole `nonParticipationRate`, počet `absent`, jednotka procenta, rozsah 0 až 100. Zdroj: CERMAT, `MZ{rok}j_SC_skolobory.xlsx`, jen blok společné části; předmětové bloky sloupec nemají. Vzorec ověřen dopočtem z počtů ve všech řádcích ročníků 2021 až 2026 (`docs/podklady/overeni-sloupcu-maturity.json`).

**Na stránce** jen jako důkaz: sloupec „ke zkoušce nešlo“ v tabulce po letech na stránce školy, vždy počet a vedle něj podíl („2 (3,9 %)“). Při méně než deseti konajících se podíl nezveřejňuje a zůstane jen počet. Pojem pro text je „ke zkoušce nešlo“ podle [slovníku pojmů](slovnik-pojmu.md), nikdy „neúčast“ ani „absence“.

**Neříká důvod.** Za nekonáním může být nemoc, neuzavřený ročník i odklad na podzimní termín; data rozdíl neznají. Proto se u čísla nikdy neuvádí výklad a proto je v důkazní tabulce, ne v hlavní kartě: jeden rok je u malé školy jeden člověk. Smysl dává až opakovaně vysoká hodnota napříč roky (maturitní návrh, §5.1, metrika 5).

### Maturita za celou školu
Společná část za právnickou osobu bez rozdělení na skupiny oborů: `skoly[redizo].roky[rok].CELKEM`, v souboru CERMATu třídění `redizo`. Stejná pole jako u skupiny oborů.

**Na stránce** slouží jen souhrnné větě za školu („maturitu v roce 2026 udělalo 146 ze 148 přihlášených maturantů“). Podle pravidla o granularitě se **nikdy** nezobrazí jako výsledek oboru ani skupiny oborů.

### Střed podobných škol
**Medián průměrných procentních skórů z češtiny** přes všechny školy téže skupiny oborů `SMO16`, téhož roku a jarního období, které mají aspoň 10 konajících; každá škola jeden hlas. Jde o **tutéž veličinu, proti které se počítá zařazení**: pole `cj.groupComparison.medianPercentScore` u roku školy, souhrnně `skupiny[rok][SMO16].medianPercentScore`.

**Na stránce** stojí vedle průměrného procentního skóru školy: v kartě oboru, v tabulce po letech a jako osa grafu, kde každá tečka je jedna podobná škola. Pojem v textu je „střed podobných škol“ podle [slovníku pojmů](slovnik-pojmu.md).

**Sjednoceno 17. 9. 2026.** Do té doby se zobrazoval `medianPercentile`, tedy medián průměrných percentilů, zatímco zařazení se počítalo proti mediánu skórů. Čtenář tak viděl dvě čísla z různých veličin a vedle nich nálepku odvozenou z třetí. Kontrola nad `public/maturita_skoly.json` ukázala, že zařazení si s percentilem v žádném z 8 145 srovnání neodporovalo ve směru (0 případů „nad středem“ pod mediánem percentilů a naopak), ale u 4 470 srovnání bylo „nerozlišitelné“, přestože čísla vedle sebe rozdíl ukazovala. Od té doby se vše, co porovnává školu s podobnými školami, počítá i zobrazuje v průměrném procentním skóru.

`medianPercentile` a `percentiles` v souboru zůstávají, web je nepoužívá.

### Umístění maturantů v celé zemi
Průměrný percentil maturantů školy v předmětu, pole `averagePercentile`. Na stránce „v celé zemi lépe než 84 ze 100 maturantů“.

**Je to jiné srovnání než střed podobných škol**: porovnává maturanty školy se všemi maturanty v zemi, ne školu se školami téhož typu. Proto se nikdy neuvádí jako důvod zařazení a v textu se od srovnání s podobnými školami odděluje slovy „v celé zemi“.

### Frekvence let nad středem podobných škol
Slovní souhrn toho, jak často měla škola v češtině zařazení `above`, spočítaný **přes všechny skupiny oborů školy dohromady**: podíl = počet hodnocení skupiny oborů v roce se zařazením `above` děleno počtem všech dostupných hodnocení. Prahy: 1 při jediném hodnocení „v roce 2025“ (uvádí se skutečný rok hodnocení; bez něj „v jediném hodnoceném roce“), 1 při více hodnoceních „ve všech hodnoceních“, od 0,75 „v téměř všech hodnoceních“, nad 0,5 „ve většině hodnocení“, právě 0,5 „v polovině hodnocení“, nad 0 „jen v některých hodnoceních“, 0 „v žádném hodnocení“. Počítá se při zobrazení z `public/maturita_skoly.json` (`src/lib/skola-vyklad.ts`, `jakCastoNadStredem`).

Roky bez zařazení se do jmenovatele nepočítají, stejně jako u ukazatele Počet let nad skupinou oborů, který zůstává výchozím tvarem pro jednu skupinu oborů.

**Okno jsou čtyři roky a zůstávají čtyři** (`pocet = 4` v `shrnutiMaturity`). Delší okno se 18. 9. 2026 měřilo a zamítlo: většinové zařazení z jednoho roku trefí následující ročník v 62,1 %, ze dvou v 65,6 %, ze tří v 65,7 %, ze čtyř v 64,8 % a z pěti v 66,2 %; u malých škol pod 30 konajícími 61,2 / 65,1 / 64,6 / 64,9 / 65,4 %. Přínos končí u druhého roku, zatímco šestileté okno by změnilo znění u 403 z 1 627 škol ve skupině oborů a o 156 zmenšilo pokrytí. Doklad `docs/podklady/delka-rady-maturity.json`, počítá `scripts/delka-rady-maturity.py`.

**Neříká** nic o vývoji v čase: je to podíl, ne trend. U školy s více skupinami oborů sčítá hodnocení různých skupin v každém roce. Text proto mluví o hodnoceních, ne o všech čtyřech letech; jeden dostupný rok se nesmí označit „každý rok“.

### Průměrný procentní skór maturity
Průměrný výsledek v didaktickém testu daného předmětu. Pole `averagePercentScore`, rozptyl `standardDeviation`, percentil `averagePercentile`.

Vždy s uvedením předmětu, roku, období a velikosti vzorku.

### Období
`jaro` nebo `stav_po_podzimu`. Soubor `jap` je stav po podzimním období, ne samostatný podzimní termín. **Obě období se nesčítají a nepřekrývají v grafu.**

### Stav maturity po podzimním období
Počty společné části maturity po jarním i podzimním zkušebním období téhož roku dohromady, jak je CERMAT zveřejňuje v souboru `MZ{rok}jap_SC_skolobory.xlsx` (list s nadpisem „VÝSLEDKY PO PODZIMNÍM ZKUŠEBNÍM OBDOBÍ“). Pole `stav_po_podzimu.skoly[redizo].roky[rok][SMO16 nebo CELKEM].spolecna_cast` v `public/maturita_skoly.json`: `registered` přihlášení, `took` konající, `passed` úspěšní, `failed` neúspěšní, `absent` nekonající, `passRate` úspěšní z přihlášených (`PODÍL ÚSPĚŠNÝCH (%)`), `grossFailureRate`, `nonParticipationRate`. Jednotka: počet osob, podíly v procentech 0 až 100. Sada `cermat-maturita-podzim`, generátor `scripts/build-maturita-skoly.py --podzim` (od 13. 11. 2026, issue #584).

**Meze zveřejnění** jako u jara: pod 10 konajícími jen počty (`counts_only`), 10 až 29 s příznakem `small_sample`. Zařazení proti skupině oborů, čeština a matematika se pro tento stav nepočítají.

**Na stránce školy** jen pro týž rok jako nejnovější jarní výsledky a jen po přepnutí sady v registru: věta za celou školu v hlavní kartě a tabulka „Stav po podzimním období“ po skupinách oborů; jarní věta pak nese „v jarním období“. Do grafu ani do tabulky po letech se nekreslí. Pojem v textu je „stav po podzimním období“ ([slovník pojmů](slovnik-pojmu.md)).

**Neříká**, jak dopadl samotný podzimní termín, ani kolik žáků maturitu opakovalo: soubor je kumulativní stav po obou termínech. Nesčítá se s jarní řadou a nesrovnává se s jarem jako zlepšení školy; rozdíl jara a stavu po podzimu ukazuje jen to, kolik maturantů zkoušku dokončilo na podzim. Populace přihlášených se od jara může lišit.

### Odchylka od očekávaného výsledku
Výzkumný ukazatel, který by zohlednil vstupní úroveň žáků. **Zatím neexistuje a bez validace se nepublikuje.** Nesmí se nazývat kvalitou školy ani přidanou hodnotou.

Vysoký maturitní výsledek může být důsledkem toho, kdo do školy nastoupil. Bez vstupního kontextu se nečte jako zásluha školy.

### Zařazení proti skupině oborů
Pole `cj.groupComparison` u školy ve skupině oborů: `state` (`above`, `indistinguishable`, `below`), `interval`, `medianPercentScore`, `schools`.

**Výpočet.** Referencí je medián průměrných skórů z češtiny všech škol téže skupiny oborů `SMO16`, téhož roku a jarního období, které mají aspoň 10 konajících; každá škola jeden hlas. U školy s aspoň 10 konajícími se spočítá směrodatná chyba `SE = standardDeviation / √took` a interval `averagePercentScore ± 1,96 · SE`. Interval celý nad mediánem je `above`, celý pod ním `below`, jinak `indistinguishable`. Zdroj: CERMAT, `MZ{rok}j_SC_skolobory.xlsx`. Návrh §5.2.

**Na stránce:** „nad středem podobných škol“, „nerozlišitelné od středu“, „pod středem podobných škol“ (slovník pojmů 1.4). Jen u češtiny, protože jen ji píše celý ročník.

**Jedna veličina pro celé srovnání.** Zobrazený střed podobných škol, hodnota školy i osa grafu jsou od 17. 9. 2026 v průměrném procentním skóru, tedy v téže veličině, ze které se počítá zařazení (`medianPercentScore`). Zůstává jediný rozdíl, který musí text vysvětlit: zařazení navíc bere v úvahu velikost ročníku, takže u malé školy vyjde `indistinguishable`, i když se obě čísla vedle sebe liší. Percentil se u srovnání s podobnými školami nepoužívá, patří ukazateli Umístění maturantů v celé zemi.

**Neříká**, jak dobře škola učí: výsledek ovlivňuje hlavně to, koho škola přijala. U malé školy skončí většina výsledků jako nerozlišitelné, což je správně. **Stabilita:** mezi jary 2025 a 2026 stejné zařazení u 63,1 % škol s aspoň 30 maturanty, přeskok mezi krajními stavy u 9 z 928 ([stránka školy](stranka-skoly-2027.md), oddíl 4.2). Proto se na stránce neukazuje jeden rok, ale počet let nad skupinou.

### Počet let nad skupinou oborů
Počet jarních období z posledních čtyř zveřejněných, kdy měla škola ve skupině oborů zařazení `above`. Počítá se při zobrazení z `public/maturita_skoly.json`; roky bez zařazení (méně než 10 konajících, škola ve skupině nebyla) se uvádějí zvlášť, ne jako „ne nad skupinou“.

**Neříká**, že se škola zlepšuje nebo zhoršuje; ze čtyř bodů jde nanejvýš říct „v posledních dvou letech nad skupinou, předtím pod ní“.

Souhrn za celou školu, tedy přes všechny její skupiny oborů, vede ukazatel Frekvence let nad středem podobných škol.

### Podíl volby předmětu u maturity
Pole `ma.subjectChoiceShare`: podíl maturantů, kteří si ve společné části zvolili matematiku místo cizího jazyka, jak ho zveřejňuje CERMAT. Zveřejňuje se i u méně než 10 konajících matematiku, protože se počítá z celého ročníku.

**Na stránce vždy ve dvojici** s průměrným percentilem z matematiky: „matematiku volilo 48 % maturantů, jejich percentil 64“. Samotný percentil z matematiky **neříká** nic o ročníku, když ji volí jen nejlepší žáci (návrh §5.1).

### Meze zveřejnění
Při počtu maturantů pod 10 se zveřejňují jen počty, mezi 10 a 29 s upozorněním, od 30 běžně. U malých skupin se nedopočítávají podíly, které by rekonstruovaly skryté údaje. V `public/maturita_skoly.json` pole `quality`: `complete` (aspoň 30 konajících), `small_sample` (10 až 29), `counts_only` (pod 10, jen počty a podíl volby předmětu), `unavailable`.

## 6. Údaje sklizené z novinek škol

Údaje, které nevznikají výpočtem z datové sady, ale **čtením toho, co škola sama napsala** na svůj web. Zdroj: [RSS/Atom feedy školních webů](zdroje-dat.md#214-rssatom-feedy-školních-webů). Pravidla: `scripts/novinky_klasifikace.py`, verze pravidel se ukládá ke každé položce.

### Důležitost zprávy z webu školy
**Definice.** Zda je zpráva z kanálu novinek školy pro rozhodování o přijímačkách důležitá (`karta`), souvisí s nimi okrajově (`odkaz`), nebo se jich netýká (`seznam`).

**Jak vzniká.** Rozhodnutí `rozhodni_publikaci()` v `scripts/novinky_klasifikace.py`. `karta` vyžaduje obojí zároveň: aspoň jednu třídu s **vysokou jistotou** a stav sdělení `oznameno` — zrušená, změněná ani nejistá zpráva se nezvýrazňuje. Pozvánka na akci, jejíž všechny přečtené termíny už proběhly, klesá na `odkaz`.

**Jednotka.** Kategorie. **Zdroj.** Titulek, perex a rubriky zprávy. **Platnost.** Podle třídy, oddíl 3.4 [návrhu](skolske-novinky-rss-2027.md).

**Co neříká.** Neříká, že je zpráva pravdivá nebo aktuální — to tvrdí škola, ne my. Neříká ani, že škola nic dalšího neoznámila: čte se jen kanál novinek, a 51 % škol ho nemá vůbec.

### Pokrytí zpráv z webů škol
**Definice.** Kolik škol ve vybrané oblasti (kraj, obec, celá země) má ve sběru zprávu vydanou za posledních 30 dní, rozděleno podle zdroje: kanál novinek (RSS/Atom, průběžná sklizeň) a výpis aktualit (průběžná sklizeň, jinak jednorázová sonda).

**Jak vzniká.** Jmenovatel: školy katalogu (unikátní REDIZO z `school_analysis.json`) s obcí a krajem z katalogu. Kanál novinek: škola s aktivním záznamem v `skola_feed` typu `rss`/`atom` a aspoň jednou nezneplatněnou zprávou s `publikovano` za posledních 30 dní k času dotazu; školy vypnuté přepínačem se nepočítají (`stavSkol()` v `src/lib/cim-skoly-ziji.ts`). Výpis aktualit: škola s aktivním záznamem v `skola_feed` typu `html` nebo `tinyfish` a zprávou za 30 dní stejně jako u kanálu; dokud ji sklizeň nezapsala, škola bez kanálu, u které sonda `scripts/sonda-mimo-rss.py` přečetla aspoň tři položky, a z nich aspoň jednu s datem do 30 dní před dnem sondy.

**Jednotka.** Počet škol, podíl ze všech škol oblasti v %. **Zdroj.** `skola_feed`, `skola_novinka`; `data/sondy/mimo-rss-20261001.json`. **Platnost.** Ze sklizně k okamžiku zobrazení; ze sondy ke dni sondy (1. 10. 2026), neobnovuje se.

**Kde se používá.** Jen nezalistovaný prototyp `/prototyp/cim-skoly-ziji`.

**Co neříká.** Neříká, že škola bez zprávy nic nepíše: o školách, jejichž web nečteme, nevíme nic. Neříká nic o tom, kolik zpráv škola vydala, ani zda jsme přečetli všechny. U výpisu aktualit jsou titulky a data přečtené obecnou čtečkou bez ruční kontroly (chybovost v [sondě](sonda-mimo-rss-2026.md), oddíl 2).

### Termín akce ze zprávy školy
**Definice.** Datum, o kterém je doloženo, že v článku školy označuje konání akce školy pro uchazeče (den otevřených dveří, přijímačky nanečisto, setkání s uchazeči, přípravný kurz, talentová zkouška, náhradní termín).

**Jak vzniká.** Ve třech krocích, které se nesmějí zaměnit:

1. **Kód najde data.** `pozice_dat()` sbírá z textu kalendářně platná data **s rokem** (rok se nikdy nedohaduje) a zapamatuje si, kde v textu leží. Chybí-li datum v titulku i perexu, stáhne se stránka článku (`scripts/novinky_clanek.py`).
2. **Model odpoví, co datum znamená.** Pro každé datum zvlášť (nejvýš dvanáct na položku, aby stažená stránka s kalendářem nenafoukla volání) dostane [rozhodovací model](skolske-novinky-rss-2027.md) kartu položky a jednu větu, ve které datum leží, a vybírá z předložených možností: která akce, nebo lhůta, nebo registrace, nebo nic z toho. Model **negeneruje text**; vrací volbu s pravděpodobností, bere se od 0,5.
3. **Kód složí větu.** `slozeni_souhrnu()` vyplní šablonu podle druhu akce a počtu termínů („Škola pořádá dny otevřených dveří {termíny}."). Společný čas se vytkne („9. 12. 2026 a 7. 1. 2027 od 17:00"), různé časy zůstanou u svých dat. **Nad čtyři termíny** se vyjmenují první tři a za ně jde „další termíny do <poslední datum>": přípravný kurz o dvanácti středách by jinak dal větu, kterou na kartě nikdo nepřečte.

**Strážní podmínky.** Termín starší než článek není pozvánka. Aspoň jeden termín musí být v budoucnu — jinak věta nevznikne. Platnost se počítá **znovu při každém čtení stránky**, ne jen při sklizni: uložená věta zmizí i s kartou, jakmile poslední jmenovaný termín proběhne.

**Jednotka.** Datum (ISO), volitelně čas. **Zdroj.** Titulek, perex a rubriky zprávy; u pozvánky bez data v nich i text stránky článku.

**Kde se používá.** Věta na kartě novinky na stránce školy (`souhrn` v odpovědi API), konec platnosti položky (poslední termín + 3 dny), sestup pozvánky na proběhlou akci mezi ostatní zprávy a dohled v administraci `/admin/skolni-novinky`.

**Co neříká.** **Neříká, že škola pořádá jen tyhle termíny**, ani že se nezměnily — vyjmenovává data, která škola k té akci uvedla v jednom článku. U série termínů může jmenovat i ten, který už proběhl, dokud aspoň jeden další platí, a u série delší než čtyři termíny **nejmenuje všechny** — vypíše první tři a datum posledního; podrobnosti, čas začátku a případné přihlášení jsou v článku školy, na který karta odkazuje. Neříká nic o akcích škol, které kanál novinek nemají (51 %), ani o akcích, které škola v kanálu neoznámila. **Neříká, že termín ověřil někdo jiný než škola.**

**Pokrytí (měřeno 21. 9. 2026 na 300 živých feedech).** Z 23 pozvánek na akci školy dostalo větu 11 (48 %), z toho 4 až po stažení stránky článku. Ze zbylých dvanácti čtyři stránky termín opravdu neuvádějí, jedna oznamuje, že se kurzy **nekonají**, u tří jde jen o datum vydání v hlavičce a jedna stránka byla nedostupná.

**Proč se to smí zobrazit, když se 20. 9. 2026 rozhodlo opačně.** Tehdejší rozhodnutí bylo o něčem jiném: plochý seznam dat z celého článku bez vazby na událost. U školy 600005399 v něm stálo osm dat, z toho tři lhůty a šest termínů MŠMT. Tahle vazba teď doložená je, protože se na ni model ptá **datum po datu** nad jednou větou, a lhůty se do věty nedostanou (vedou se zvlášť v `lhuty`). Původní rozhodnutí samo podmínku pojmenovalo: „vrátit datum na stránku má smysl až s klasifikací po jednotlivých datech (P6)."

### Třída zprávy, jistota a stav sdělení
**Definice.** Tři vlastnosti zprávy, kterými se rozhoduje, jak se zobrazí. **Třída** je téma (`dod`, `prijimacky_nanecisto`, `setkani_uchazecu`, `pripravny_kurz`, `vysledky_prijm`, `kriteria`, `prijimaci_rizeni`, `volna_mista`, `talentove_zkousky`, `nahradni_termin`, `terminy_jpz`, `prihlaska`); na stránce z ní vzniká **štítek** karty podle slovníku pojmů. **Jistota** (`vysoka`, `stredni`, `zadna`) říká, jak jednoznačně zpráva k třídě patří. **Stav sdělení** (`oznameno`, `zmeneno`, `zruseno`, `nejiste`) se rozhoduje po klauzulích, ne za celý článek.

**Jednotka.** Kategorie. **Zdroj.** Titulek, perex a rubriky zprávy.

**Co neříkají.** Nejsou to hodnocení školy ani zprávy. Vysoká jistota znamená jednoznačný přijímací kontext, ne ověřený obsah. Měřená přesnost 102/109 párů třída×zásah platí pro vzorek 80 feedů z 19. 9. 2026, ze kterého pravidla vznikla; **úplnost, tedy kolik relevantních zpráv pravidla přehlédla, měřená není**.

### Hlášený stav volných míst
**Definice.** To, co škola k danému dni o volných místech napsala.

**Co neříká.** **Neříká, že škola volná místa má.** Karta zní „škola {datum} hlásila volná místa", nikdy „škola má volná místa"; platnost je 7 dní od vydání zprávy a je to limit stáří sdělení, ne potvrzení dostupnosti. „Zdroj naposledy ověřen" znamená, že se podařilo přečíst kanál novinek, ne že škola dostupnost potvrdila.

## 6a. Veletrhy a přehlídky středních škol

### Počet akcí v kraji
Počet veletrhů a přehlídek středních škol, které se v kraji teprve budou konat nebo právě probíhají. Zdroj: tabulka `veletrh_akce` (sada `veletrhy-skol`, vlastní rešerše pořadatelů; od 26. 9. 2026, dříve a při výpadku databáze snímek `src/data/veletrhy-2027.json`). Výpočet: záznamy s `terminPotvrzen = true` a `end ≥ dnešní den` v českém čase, sečtené podle `krajKod`; `end` je inkluzivní, u jednodenní akce rovné `start`. Online akce se počítá v kraji, jehož pořadatel ji vypsal (`krajKod` záznamu). Čip „Všechny kraje“ ukazuje součet téhož ukazatele přes vykreslené kraje — není to samostatný ukazatel a v registru sad se nevede zvlášť; počítá se ze stejné množiny a se stejnými výhradami. Jednotka: akce. Platí od sezóny 2027; počítá se při čtení stránky (revalidace po hodině, klient přepočítá po půlnoci), ne při sestavení dat.

Zobrazuje se na `/veletrhy` v čipech krajů, ve štítcích mapy krajů (stejná funkce `seskupPodleKraje` jako čipy; bublina „Olomoucký kraj: 10 akcí s potvrzeným termínem“), v nadpisu oddílu („Jihočeský kraj“ a vedle „6 akcí“) a ve větě „Víme jen o těchto 6 akcích s potvrzeným termínem“ — věta musí nést množinu, ze které se číslo počítá, protože soubor zná i akce bez potvrzeného termínu, které se nepočítají.

Neříká, kolik akcí se v kraji koná. Říká, o kolika víme a máme u nich potvrzený termín; záznamy bez potvrzeného termínu se nepočítají a rešerše nepokrývá všechno (docs/veletrhy-skol-2027.md § 5.4). Kraj s jednou akcí není kraj s málo veletrhy, je to kraj, kde jsme jednu dohledali. Proto stojí u každého oddílu výzva k nahlášení, ne pořadí krajů podle počtu.

## 6b. Balíčky dat pro novináře

Ukazatele, které vznikly pro balíčky ke stažení na `/pro-novinare` (`scripts/build-pro-novinare.py`, výstup `public/pro-novinare/`, [návrh](navrh-pro-novinare-2027.md)). Balíčky používají i ukazatele z oddílů 1, 2 a 6a pod jejich jmény; tady jsou jen ty, které jinde nejsou.

### Výsledek uchazeče v 1. kole
Kam se uchazeč v 1. kole dostal: přijat na 1., 2., nebo 3. a další volbu z přihlášky, nebo **nepřijat nikam**. Jednotkou je **uchazeč**, ne přihláška: řádek dat uchazečů CERMAT (`PZ{rok}_kolo1_uchazeci_prihlasky_vysledky.xlsx`). Počítá se uchazeč s aspoň jednou přihláškou do denního nezkráceného studia mimo nástavbu (kategorie L5); kdo se hlásí jen na dálkové, kombinované, distanční, večerní či zkrácené studium nebo jen na nástavbu, není žák základní školy a uvádí se zvlášť (2026: 5 468 a 8 046). Přijetí se bere ze všech jeho přihlášek včetně oborů bez jednotné zkoušky a nedenních forem. Volba je pořadí mezi vyplněnými přihláškami (`ss1_` až `ss5_`), přijetí podle `byl_prijat()` ve `scripts/slouceni_prihlasek.py`, tedy včetně vzdání se přijetí, které data 2026 nerozlišují. U nepřijatých se rozlišuje, zda se všude nevešli kvůli kapacitě, všude nedosáhli požadavku školy, nebo obojí.

Třídí se **podle ročníku, ze kterého se uchazeč hlásí** (sloupec `ROČNÍK` souhrnu 1. kola u oborů na přihlášce: 5., 7., 9. třída; uchazeči se smíšenými přihláškami, jednotky v roce 2026, jdou k vyššímu ročníku) a **podle kraje školy, kterou měl na přihlášce jako první**. Rok 2026: 9. třída 116 693 uchazečů, nepřijato nikam 9 550 (8,2 %); 5. třída 19 164 a 10 062 (52,5 %); 7. třída 6 839 a 4 408 (64,5 %).

**Neříká:** kolik z nepřijatých se hlásilo do 2. kola a jak dopadli (soubory kol nemají společný identifikátor uchazeče, viz *Výsledek uchazeče ve 2. kole*), ani kde uchazeč bydlí. Ročníky se nesčítají: kdo se nedostal na víceleté gymnázium, pokračuje na základní škole, takže „nepřijat nikam“ u páťáka neznamená totéž co u deváťáka. Kraj první volby není kraj bydliště. Data jsou předběžná: platné přihlášky ke dni, který uvádí zdroj (v roce 2026 k 13. 5.).

### Výsledek uchazeče ve 2. kole
Jako *Výsledek uchazeče v 1. kole*, ale nad daty uchazečů 2. kola (`PZ{rok}_kolo2_uchazeci_prihlasky_vysledky.xlsx`, sada `cermat-uchazeci-kolo2`): uchazečů 2. kola, **přijati ve 2. kole**, **nepřijati ani ve 2. kole**. Stejná populace (aspoň jedna přihláška do denního nezkráceného studia mimo nástavbu) a stejné počítání přijetí; ročník je v souboru 2. kola přímo ve sloupci `rocnik`. U nepřijatých se navíc rozlišuje, zda se hlásili jen na obory bez maturity (kategorie C, E, H, J), jen na maturitní, nebo na oboje, zda mají výsledek jednotné zkoušky a zda podali jedinou přihlášku. Rok 2026, 9. třída: 10 564 uchazečů 2. kola, přijato 8 793, nepřijato 1 771 (z nich 976 se hlásilo jen na obory bez maturity, 1 046 bez výsledku jednotné zkoušky, 407 s jedinou přihláškou).

**Neříká, kolik z nepřijatých v 1. kole se dostalo ve 2. kole.** Soubory 1. a 2. kola nemají společný identifikátor uchazeče a do 2. kola se hlásí i ti, kdo v 1. kole přihlášku nepodali nebo se přijetí vzdali; deváťáků ve 2. kole (10 564) je víc než nepřijatých v 1. kole (9 550). Rozdíl (ověřeno 30. 9. 2026 proti souhrnu 2. kola, přihlášky 31 125 proti 31 115) je čistý rozdíl +1 014: bez výsledku jednotné zkoušky 3 266 po 1. kole a 4 384 ve 2. kole (+1 118), s výsledkem 6 284 a 6 180 (−104). Do 2. kola se smějí hlásit i ti, kdo se v 1. kole vzdali přijetí (1 424 přihlášek u oborů pro 9. třídu, z toho 800 na obory bez maturity; data uchazečů 2026 je vedou jako přijaté), a ti, kdo v 1. kole přihlášku nepodali; kolik rozdílu připadá na kterou skupinu, bez společného identifikátoru určit nejde. Po krajích se kola nedají odečítat: kraj je kraj první volby v daném kole (Praha −791, Středočeský +336). Porovnávají se jen počty. Neříká ani, kam nepřijatí ve 2. kole nastoupili: o dalších kolech CERMAT data nezveřejňuje. Data jsou předběžná: platné přihlášky ke dni, který uvádí zdroj (v roce 2026 k 23. 6.). Jeden uchazeč 2026 nemá u žádné přihlášky důvod kapacita ani požadavek školy a vede se jako jiný důvod, aby rozklad seděl na součet.

### Volná místa po 2. kole
`max(kapacita 2. kola − přijatí ve 2. kole, 0)` sečtené po nabídkách, které 2. kolo vypsaly; denní nezkrácené studium bez nástaveb, po krajích, ročnících (sloupec `ROČNÍK` souhrnu 2. kola) a oborech s maturitou a bez ní. Zdroj souhrn 2. kola CERMAT. Rok 2026, obory pro 9. třídu: 7 249 míst na oborech s maturitou (907 nabídek s aspoň jedním volným místem), 5 696 na oborech bez maturity (997 nabídek).

**Neříká,** zda škola místa nabídla v dalším kole, ani zda byla pro konkrétní dítě dosažitelná (kraj, obor, požadavky školy). Nezahrnuje obory, které 2. kolo nevypsaly, i když jim místa zbyla (*Nevypsané 2. kolo u nenaplněného oboru*), takže volných míst po 2. kole bylo spíš víc.

### Oficiální nejnižší výsledek přijatých
Nejnižší součet bodů z češtiny a matematiky mezi přijatými na nabídku v 1. kole podle souhrnu CERMAT: sloupec `ČJ+MA - % SKÓR - MIN (PŘIJATI)` dělený dvěma, škála 0 až 100 bodů. Po nabídkách včetně zaměření. Uvádí se jen při aspoň deseti přijatých s výsledkem zkoušky (`ČJ+MA - KONALI (PŘIJATI)`), stejně jako *Nejnižší výsledek JPZ mezi přijatými* a *Nejnižší výsledek přijatých ve 2. kole*. Rok 2026: 2 622 z 3 091 nabídek.

Jen v balíčku oborů. Stránka oboru dál ukazuje *Nejnižší výsledek JPZ mezi přijatými* z dat uchazečů; oba se shodují u 97 % oborů (zdroje dat, oddíl 2.1). Rozdíl: tento je po zaměřeních a počítá přihlášky, vlastní výpočet je za obor a počítá osoby. Proto balíček nebere minimum z pásem: u nabídky s víc zaměřeními by stálo vedle cizího počtu přijatých.

**Neříká,** kolik bodů bylo potřeba: škola mohla vážit i jiná kritéria než test, takže to není hranice přijetí.

### Naplněnost míst ve 2. kole
`přijatí ve 2. kole ÷ kapacita 2. kola`, za nabídku nebo součtem za kraj či typ školy. Zdroj souhrn 2. kola CERMAT. V balíčku za denní nezkrácené studium s jednotnou zkouškou i bez ní, rozlišené sloupcem. Rok 2026, obory s jednotnou zkouškou: 4 946 z 12 034 míst (0,41), v krajích od 0,22 (Kraj Vysočina) po 0,68 (Liberecký kraj).

**Neříká,** zda místa zůstala volná pro další kola, ani proč: nízká naplněnost může znamenat malý zájem i přísná kritéria.

### Přijatí na přihlášku ve 2. kole
`přijatí ve 2. kole ÷ přihlášky ve 2. kole`. Zdroj souhrn 2. kola CERMAT.

**Neříká, jakou šanci měl uchazeč.** Jeden uchazeč podává víc přihlášek a přijatý výš na přihlášce se počítá jako nepřijatý níž, takže podíl úspěšných uchazečů je vyšší. Na stránce se nepíše „šance“.

### Skupiny složek kritérií
Pro nabídku s přepisem kritérií (zdroj jako *Podíl přijímaček na bodování*): zda podle přepisu bodovala jen jednotná zkouška (`rezim = pouze_jpz`), a pokud ne, do kterých skupin patří složky extra bodů: prospěch ze základní školy, školní přijímací zkouška, pohovor, talentová, praktická nebo sportovní zkouška a portfolio, soutěže a další aktivity, jiné. Skupinu přiřazuje `scripts/build-pro-novinare.py` regulárním výrazem nad názvem složky; jedna složka může patřit do víc skupin. Jednotná zkouška uvedená mezi složkami, součtové řádky a chování se nepočítají. Rok 2026, 3 064 přepisů: jen jednotná zkouška 309, prospěch 2 421, soutěže a aktivity 1 045, školní zkouška 298, talentová, praktická nebo sportovní zkouška a portfolio 183, pohovor 178, jiné 316.

**Neříká** nic ověřeného o konkrétní škole: přepis je neověřený (podstatná chyba zhruba u každého desátého) a třídění podle názvu přidává vlastní chybu; při kontrole namátkou padly například psychologické testy mezi školní zkoušky. Proto balíček nese výhradu v každém řádku a stránka ukazuje jen souhrny. Platí pro rok kritérií, ne pro nové přijímací řízení. Neříká, jak moc složka rozhodovala.

### Počet akcí sezóny s potvrzeným termínem
Jako *Počet akcí v kraji*, ale za celou sezónu včetně proběhlých akcí: záznamy s `terminPotvrzen = true` sečtené podle `krajKod`. Balíček veletrhů ho uvádí vedle počtu akcí od data vytvoření balíčku, který odpovídá *Počtu akcí v kraji*. Stav snímku `src/data/veletrhy-2027.json`, ne živé databáze.

Ze stejné množiny se na `/pro-novinare` uvádí i **rozpad po měsících** (podle měsíce `start`), **počet krajů** s aspoň jednou takovou akcí a vedle nich **počet záznamů čekajících na potvrzení termínu** (`terminPotvrzen = false`, s důvodem v `cekaNa`); čekající záznamy se do počtu akcí nikdy nepřičítají. Rok 2026: 79 akcí, 17 čekajících, 14 krajů.

**Neříká,** kolik akcí se koná; výhrady jsou stejné jako u *Počtu akcí v kraji*. Kraj bez akce by znamenal kraj, kde jsme žádnou nedohledali.

### Konzervatoře v rejstříku
Počet škol, které mají v indexu názvů rejstříku škol MŠMT (`data/msmt_rejstrik/nazvy-oboru.json`, snímek podle registru, sada `msmt-rejstrik-snimky`) zapsaný aspoň jeden obor konzervatoře: kódy 82-44-P (hudba), 82-45-P (zpěv), 82-46-P (tanec, současný tanec), 82-47-P (hudebně dramatické umění). Generátor kontroluje, že se množina shoduje s konzervatořemi v souhrnu 1. kola CERMAT; rok 2026: 18 = 18.

Výsledky 1. kola konzervatoří v balíčku a na stránce jsou ukazatele z oddílu 2 (*Kapacita míst*, *Přihlášky celkem*, *Přijatí*, *Nepřijatí kvůli kapacitě*, *Nepřijatí pro nesplnění podmínek*, *Přijati na vyšší prioritu*) nad souhrnem CERMAT, ale mimo populaci webu: obory konzervatoře nemají jednotnou zkoušku. Součty na stránce jsou za denní studium.

**Neříká,** které obory konzervatoř pro nové přijímací řízení otevře ani kolik přijme; rejstřík říká, co škola smí učit.

## 6c. Lokální historie testů (jen v prohlížeči)

Čísla v panelu „Sešit chyb a lokální historie“ a v přehledu na rozcestníku testů. Počítají se z `localStorage` prohlížeče (`src/lib/trenazer-historie.ts`); na server se nic neodesílá, nejde o data o školách ani o hodnocení uchazeče.

### Série cvičení
Počet po sobě jdoucích kalendářních dnů, v nichž byla v prohlížeči dokončena aspoň jedna sada (pětiminutovka, diagnostika nebo opakování). Jednotka: dny. Vzorec: od dneška (nebo od včerejška, když dnes ještě nic hotové není) se jde zpět po dnech, dokud den v seznamu dokončených dnů je. Dny se ukládají zvlášť (`dnyCviceni`, nejvýše 800 záznamů), takže série nezávisí na ořezu seznamu posledních 60 sad. V panelu předmětu se počítá jen z toho předmětu, na rozcestníku ze všech. **Neříká,** kolik se uchazeč naučil ani jak mu sady dopadly; po smazání historie nebo výmazu dat prohlížeče začíná od nuly.

### Úlohy k zopakování
Počet okruhů (položek Sešitu chyb), jejichž `opakovatOdDatum` (poslední chyba + 3 dny) není později než dnešek. Jednotka: okruhy, ne jednotlivé úlohy. V panelu se počítá pro vybraný předmět a ročník, na rozcestníku pro předmět přes všechny ročníky. **Neříká,** že uchazeč okruh neumí; je to jen připomenutí po třech dnech od chyby nebo řešení s nápovědou.

### Úlohy v Sešitu chyb
Počet všech okruhů v Sešitu chyb pro daný předmět (zralé i čekající). Okruh se přidá po chybě nebo řešení s nápovědou či zobrazeným postupem a odebere po samostatném správném řešení jiné úlohy z téhož okruhu, když je opakování zralé nebo se opakuje. **Neříká** nic o úspěšnosti v testu.

## 7. Ukazatele bez doloženého výpočtu

### Index obtížnosti (`obtiznost`)
Hodnota 0–100 v `public/school_analysis.json` u 2 901 oborů.

**Definice ani vzorec nejsou dohledané.** [Audit z 11. 9. 2026](audit-obtiznost-prijeti-2027.md) prohledal zdroje, dokumentaci i historii repozitáře a generátor nenašel. Hodnota se nezměnila ani po přidání dat 2026, takže nepopisuje aktuální ročník. Komentář v `src/lib/priorities/calculations.ts` ji označuje za percentil, což doložené není.

**Pokus o zpětné odvození z dat (12. 9. 2026) vzorec neobnovil.** Hodnota roste s průměrem bodů (korelace 0,83), s minimem bodů (0,80) a s poptávkou (0,68). Nejlepší nalezené proložení kombinuje percentil poptávky s průměrem bodů a vysvětluje 90 % rozptylu, ale přesně sedí jen u 23 z 2 515 hodnot. Aproximaci nelze zapsat jako definici.

Vyšlo přitom najevo, že **všech 386 nulových hodnot vzniklo z chybějících dat**: u každé z nich chybí jak minimum, tak průměr bodů. Chybějící údaj se tedy tvářil jako nejsnazší obor.

Z profilu oboru byla odstraněna. **Nadále ji ale používají tři místa:**

| Kde | Jak |
|---|---|
| `src/app/skoly/page.tsx` | Předává se do žebříčku škol |
| `src/app/api/dostupnost/route.ts` | Sčítá se a průměruje za REDIZO |
| `src/lib/priorities/calculations.ts` | Pracuje se s ní jako s percentilem |

Dokud nemá doložený výpočet, nemá se používat k řazení ani k průměrování. Doporučení je **nahradit ji tlakem prvních voleb** z oddílu 1: má definici, je ověřený na nepoužitém ročníku a rozlišuje lépe. Hodnota `obtiznost` může v datech zůstat kvůli dohledatelnosti.

**Složený index se nevyplatí.** Kombinace tlaku prvních voleb s průměrem bodů dosáhne AUC 0,872 proti 0,870 samotného tlaku, přidání celkové poptávky ji dokonce zhorší na 0,865. Vážený součet by tedy jen zhoršil srozumitelnost, aniž by něco přidal.

### Kategorie oboru (`category_code`, `category_name`)
Například „Vyvážený obor“. Způsob zařazení není dohledaný. Platí totéž co výše.

**Rozbor z 23. 9. 2026** ([návrh krajské stránky](navrh-stranky-kraje-2027.md), oddíl 2): „Obor 1. volby“ a „Preferovaný obor“ odpovídají pevným prahům 70 % a 50 % podílu prvních voleb, tedy absolutním prahům napříč typy, které oddíl 1 zakazuje. „Vyvážený“ a „Záložní“ podíl prvních voleb neodliší a pravidlo mezi nimi dohledané není. Obory nové v roce 2026 dostávaly „Vyvážený“ napevno v `scripts/import_cermat_2026_real.py`, bez dat. **Z webu stažena 23. 9. 2026** (přehled kraje, stránka oboru); náhradou je kohorta podle pozice na přihlášce z oddílu 1. Pole v `school_analysis.json` zůstává kvůli dohledatelnosti.

## 8. Jak zavést nový ukazatel

1. Zapsat jej sem: název, definice jednou větou, vzorec, zdroj, jednotka, rozsah platnosti.
2. Uvést, co ukazatel **neříká**. U většiny čísel je to důležitější než definice.
3. Ověřit, že jméno se neplete s jiným. Pokud podobný ukazatel existuje, buď se použije, nebo se v obou zápisech vysvětlí rozdíl.
4. Přiřadit ho v registru `public/stav_datovych_sad.json` datové sadě, ze které vzniká, nebo do `ukazatele_z_vice_sad`, když vzniká z více sad. Registr určuje, z jakého období se ukazatel zobrazí; `python3 scripts/stav-datovych-sad.py kontrola` selže, když ukazatel žádné sadě nepatří.
5. Teprve potom jej zobrazit na webu, vždy s větou, co znamená, a s rokem, ze kterého pochází.

## 9. Historie

| Verze | Změna |
|---|---|
| 1.69 | Oddíl 6c: *Série cvičení*, *Úlohy k zopakování* a *Úlohy v Sešitu chyb* (lokální historie testů v prohlížeči, PR #650). |
| 1.68 | *Kapacita míst*, *Přihlášky celkem*, *Přijatí* a ukazatele 2. kola platí i pro nedenní nabídky za jednu nabídku; jiné ukazatele se u nich nepočítají (28. 11. 2026, projekt #593, E1). Definice a výpočet beze změny, mění se jen rozsah platnosti. |
| 1.67 | Nový ukazatel **Stav maturity po podzimním období** (soubor CERMAT `jap`, sada `cermat-maturita-podzim`, klíč `stav_po_podzimu` v `public/maturita_skoly.json`), na stránce školy odděleně od jara (13. 11. 2026, issue #584, rozhodnutí vlastníka vyčlenit K5 z #370). Jarní ukazatele beze změny. |
| 1.66 | Nový ukazatel **Body talentové zkoušky konzervatoře** (13. 11. 2026, issue #504, etapy 2 a 3): opsané maximum a minimum bodů částí talentové zkoušky z kritérií konzervatoří, zkontrolované proti dokumentu školy. |
| 1.65 | *Kapacita 2. kola* a *Nevypsané 2. kolo u nenaplněného oboru*: počty přepočteny po rozšíření párování nabídek mezi koly o druhý průchod bez zaměření (17. 10. 2026, issue #282, `docs/druhe-kolo.md`, oddíl 7). Definice a výpočet ukazatelů beze změny; mění se jen to, které nabídky 1. a 2. kola se považují za tutéž: 46 místo 47 %, 618 místo 768 nabídek (37 místo 47 %). |
| 1.64 | Nový ukazatel **Úspěšnost maturity z konajících** (`passed / took`, funkce `passRateOfTakers`), zobrazený na stránce školy vedle úspěšnosti z přihlášených se stejnými mezemi zveřejnění (17. 10. 2026, issue #375, rozhodnutí vlastníka). `passRate` beze změny. |
| 1.63 | *Kohorta podle pozice na přihlášce* platí i pro učební obory H (skupina kategorie × první dvojčíslí KKOV, práh 30 nabídek) a umělecké M a L (skupiny souhrnů); C, E, J a P bez kohorty (12. 10. 2026, issue #244, etapa 6, rozhodnutí vlastníka). |
| 1.62 | *Soutěžící o obor*: vysvětlení pojmu na stránce sjednoceno se slovníkem pojmů 1.49 („nebyli přijati jinam podle vyšší priority na přihlášce“). Definice, výpočet ani pole beze změny (7. 10. 2026, issue #428). |
| 1.61 | Nový ukazatel *Místa podle druhu studia*: součet kapacity míst za město a kraj ve čtyřech skupinách přepínače (6. 10. 2026, issue #244, etapa 3c-4, rozhodnutí vlastníka). |
| 1.60 | *Obtížnost přijetí slovy*: v simulátoru stupeň „kapacita nerozhodovala“ s prahem 10 soutěžících určuje pojistku bez bodů u učebních oborů H a E (7. 10. 2026, issue #244, etapa 5). Výpočet beze změny. |
| 1.59 | Nový ukazatel *Zbylá místa po 1. kole*; platnost ukazatelů poptávky a výsledku pro nabídky bez jednotné zkoušky; u *Obtížnosti přijetí slovy* pravidlo zobrazení pro tyto nabídky (práh i pro místo pro všechny, ne u C, E, J, P) a rozdělení oborů H (5. 10. 2026, issue #244, etapa 3a). |
| 1.58 | Nový ukazatel *Jistota zařazení do okruhu* (5. 10. 2026, issue #366): bootstrap uchazečů, 100 opakování, na webu jen pod 0,5 jako „na pomezí okruhů“. |
| 1.57 | *Souběžné přihlášky podle obce*: zveřejněné počty společných uchazečů se berou z obou stran dvojice oborů (review PR #294). Kontrola hotového výstupu stejným směrem. |
| 1.56 | Generátor pro web `scripts/build-okruhy-oboru.py` a soubor `public/okruhy_oboru_{rok}.json` (etapa 2a, #277); *Souběžné přihlášky podle obce* se posuzují i proti počtům z kontextu a souběhu přihlášek. Výpočet beze změny. |
| 1.55 | Okruhy bez hranic měst (3. 10. 2026, rozhodnutí vlastníka, issue #277): nová *Oblast přihlášek* a *Souběžné přihlášky podle obce*; *Okruh oborů* se hledá uvnitř oblasti přihlášek, ukotvení oborů z okolí; *Podíl okruhu na uchazečích města* přejmenován na *Podíl okruhu na uchazečích oblasti*. |
| 1.54 | Pět ukazatelů okruhů oborů ve městě (3. 10. 2026, [návrh](navrh-shluky-oboru-2027.md), issue #277): *Okruh oborů*, *Přednost v okruhu*, *Podíl prvních voleb v okruhu*, *Podíl okruhu na uchazečích města* a *Přesun zájmu v okruhu*. Zatím jen v rozboru ke schválení, na webu se nezobrazují. |
| 1.53 | **Nevypsané 2. kolo u nenaplněného oboru**: definice podle zdroje (ve výsledcích 1. kola méně přijatých než míst) a doplněno „co neříká“: souhrn 1. kola nezachycuje obsazení míst po výsledcích, věta na webu škole nepřisuzuje, že místa zbyla (#258). |
| 1.52 | **Pokrytí zpráv z webů škol**: výpis aktualit se počítá ze sklizně (`skola_feed.typ` html/tinyfish), snímek sondy jen u škol, které sklizeň ještě nezapsala; kanál novinek jen typ rss/atom. |
| 1.51 | Nový ukazatel **pokrytí zpráv z webů škol** (oddíl 6) pro prototyp „Čím školy žijí“: počet škol se zprávou za 30 dní podle zdroje, kanál novinek k okamžiku zobrazení, výpis aktualit ke dni sondy 1. 10. 2026. |
| 1.50 | *Výsledek uchazeče ve 2. kole* a *Volná místa po 2. kole* (30. 9. 2026): převzata data uchazečů 2. kola 2026 (sada `cermat-uchazeci-kolo2`, dosud nepoužito) pro balíček a stránku `/pro-novinare`. |
| 1.49 | **Podíl přijímaček na bodování ze zadání školy se zobrazuje** na stránce oboru (30. 9. 2026): když škola zadala kritéria v portálu, blok kritérií počítá podíl z jejího strukturovaného zadání stejnou definicí a přepis PDF nepoužije. Index simulátoru (štítek extra body) zůstává z přepisu, dokud se nepřegeneruje s údaji škol. |
| 1.48 | Oddíl **6b. Balíčky dat pro novináře** (29. 9. 2026, [návrh](navrh-pro-novinare-2027.md)): *Výsledek uchazeče v 1. kole* (jednotkou uchazeč, po ročnících a krajích první volby), *Oficiální nejnižší výsledek přijatých* (sloupec 72 souhrnu CERMAT, jen v balíčku), *Naplněnost míst ve 2. kole*, *Přijatí na přihlášku ve 2. kole*, *Skupiny složek kritérií*, *Počet akcí sezóny s potvrzeným termínem* (s rozpadem po měsících a krajích) a *Konzervatoře v rejstříku*. Na webu se zobrazují jen na `/pro-novinare`. |
| 1.47 | Řazení „od nejvyšší hranice přijetí“ v Simulátoru přijímaček dává na konec i obory s talentovou zkouškou, obory, kde nikoho neodmítli kvůli počtu míst, a obory s rozporem počtů (29. 9. 2026, nález review): jejich nejnižší přijatý výsledek není hranicí soutěže. |
| 1.46 | Simulátor přijímaček, etapa E5 (výhrady v kroku 3): u *Převedeného výsledku testu*, *Podílu přijímaček na bodování*, *Pásma nejistoty* a *Soutěžících o obor* doplněno, kde se v simulátoru zobrazují; u *Pořadí mezi soutěžícími*, že se tam neukazuje. U *Nejnižšího výsledku JPZ mezi přijatými* zapsán doložený meziroční posun (medián 5 bodů), ze kterého stojí výhrada o jednom ročníku; oprava čísla 3 body z návrhu. Výpočty beze změny. |
| 1.45 | Nový ukazatel **Poloha vůči pásmu** pro skupiny Simulátoru přijímaček (nad pásmem, v pásmu, pod pásmem, obory, kde nikoho neodmítli, bez srovnání; 29. 9. 2026, [návrh](navrh-simulator-prijimacek-2027.md) oddíl 3 a 12). *Průměr JPZ přijatých* ze simulátoru odchází jako porovnávací měřítko (`admission-gap.ts` smazán); ukazatel zůstává pro jiné stránky. |
| 1.44 | *Nejnižší výsledek JPZ mezi přijatými* smí řadit nabídky v Simulátoru přijímaček (volba „od nejvyšší hranice přijetí“, rozhodnutí zadavatele 29. 9. 2026); obory pod prahem deseti přijatých a bez hodnoty jdou na konec. Hodnota pro simulátor se bere z pásem přijetí přes index `public/simulator_pasma_{rok}.json`. Výpočet beze změny. |
| 1.43 | **Podíl přijímaček na bodování ze zadání školy** (29. 9. 2026). Formulář kritérií v portálu pro školy počítá ukazatel ze strukturovaného zadání stejnou definicí jako přepis PDF; jen jako kontrola součtu pro školu, veřejně se nezobrazuje. |
| 1.42 | **Vzdání se přijetí je v obou ročnících přijetí** (28. 9. 2026, rozhodnutí zadavatele). Data uchazečů 2026 vzdání se nerozlišují a vedou ho jako přijetí; v datech 2025 (`vzdal_se_prijeti`, `vzdal_se_prijeti_po_terminu`, 1 780 přihlášek) se nově počítá také jako přijetí, včetně pořadí přijaté přihlášky, aby počty přijatých a soutěžících šly mezi ročníky porovnat. Pásma 2025: změna u 580 oborů (8 nových nad prahem), pásmo nejistoty u 12, *Rozhodl test* u 195; kontext přihlášek 2025 u 2 306 oborů. Data 2026 beze změny. Přepočítány rozdělení vět *Rozhodl test* 2025 (52,3 / 42,1 / 5,6 %), stabilita mezi ročníky (307 změn kategorie, šířka pásma 0,697) a tabulka shody se souhrny. |
| 1.41 | **Rozdíl soutěžících proti souhrnům 1. kola rozložen** (28. 9. 2026). Heslo *Soutěžící o obor* nese tabulku příčin rozdílu mezi `soutezicich` z dat uchazečů a přijatými s nevešlými ze souhrnů: bez výsledku zkoušky, vzdání se přijetí vedené v datech uchazečů 2026 jako přijetí, víc přihlášek téhož uchazeče, nesoulad souborů CERMAT. Přepočítány věty u *Rozhodl test* z pásem 2026: 1 406 oborů s hodnotou (medián 0,980), rozdělení tří vět u 1 393 oborů 59,2 / 34,1 / 6,7 % místo neaktuálních 1 427 a 52,5 / 41,3 / 6,2 %. Výpočet beze změny. |
| 1.40 | **Data uchazečů jen za denní nezkrácené studium** (28. 9. 2026). Pásma přijetí, pořadí mezi soutěžícími, výsledek uchazečů o obor, obory výš a níž a souběžné přihlášky počítají jen přihlášky do denní formy (`ss{k}_forma` den, den2) a nezkráceného studia (`ss{k}_zkraceno` = 2), stejně jako souhrny 1. kola (`is_valid_flat`). Dálkové, večerní, distanční, kombinované a zkrácené studium sdílí s denním oborem klíč REDIZO_KKOV a dřív padalo pod něj: například cestovní ruch SŠ gastronomické a hotelové (Praha) měl 191 soutěžících a pásmo nejistoty 6–50 bodů, po opravě 109 a 43–50. Pořadí přihlášek a přijetí se dál bere ze všech přihlášek (přijetí výš na dálkové studium je „výš“). V roce 2026 se změnilo 75 denních oborů s pásmy a vypadlo 49 oborů bez denní nabídky; přepočteny odvozená hranice, předmětový sklon a stabilita *rozhodl test*. |
| 1.39 | **Převedený výsledek testu**, **Pořadí mezi soutěžícími** a **Podíl přijímaček na bodování** se z prototypu dostávají na stránku oboru (28. 9. 2026, [Kde stojím](navrh-kde-stojim-2027.md)). Výpočet beze změny, doplněno jen, kde se zobrazují. |
| 1.38 | **Sloučení zaměření dotaženo** (28. 9. 2026, oponentura PR #184). Výsledek uchazeče o obor se porovnává s přihláškou, na kterou byl skutečně přijat, ne s první přihláškou na obor: uchazeč odmítnutý na A, pak na B a přijatý na A ze třetí přihlášky se u B dřív počítal jako přijatý výš (31 případů 2026, 27 v 2025). Vzdání se přijetí (jen 2025) je samostatný výsledek, vedlejší zaměření ho nepřepíše na nesplněné podmínky ani přijetí výš. Souběžné přihlášky počítají uchazeče i dvojici oborů jednou (600004961_79-41-K/61 v roce 2026: 1 052 uchazečů místo 1 230). Odvozená hranice úspěšnosti 2026: 1 151 oborů místo 1 156, nevysvětleno výsledkem zkoušky 678 místo 683. Předmětový sklon: nápadný u 71 z 345 oborů místo 73 z 354. Stabilita *rozhodl test* mezi ročníky: 1 171 spárovaných oborů, korelace 0,667, změna kategorie u 300 (dřív 1 173, 0,672, 305). Slučování je společné v `scripts/slouceni_prihlasek.py`. |
| 1.37 | **Pásma přijetí počítají uchazeče u oboru jednou** (28. 9. 2026, issue #183). Klíč oboru nenese zaměření, takže uchazeč s přihláškami do dvou zaměření téhož oboru se dřív započetl dvakrát: `soutezicich`, nevešli se, přijati výš na přihlášce, rozdělení po pásmech, pásmo nejistoty a *rozhodl test* byly zkreslené u 212 oborů roku 2026 a 208 roku 2025 (například 600004961_79-41-K/61: 726 soutěžících místo 821). Počty přijatých ani nejnižší přijatý se nezměnily. U více přihlášek téhož uchazeče k jednomu oboru rozhoduje nejlepší výsledek (přijat, nevešel se, přijat výš, nesplnil). |
| 1.36 | **Pořadí mezi soutěžícími** a **Podíl přijímaček na bodování** (27. 9. 2026, oddíl 2). První z rozdělení výsledků soutěžících po oborech, druhý z pracovního přepisu kritérií 2026 z PDF v DiPSy (2 814 oborů po plošném přepisu 28. 9. 2026), jen v prototypu pásmového proužku a s výhradou, že přepis může obsahovat chybu. |
| 1.35 | **Převedený výsledek testu** (27. 9. 2026, oddíl 2). Body z cvičného testu TAU převedené přes pořadí mezi řešiteli daného termínu na body roku zobrazených pásem. Zdroj položková data JPZ 2024, sada `cermat-prevod-testu`. Náhradní termíny označené jako nespolehlivé. |
| 1.34 | **Zdroj počtu akcí v kraji je databáze** (26. 9. 2026). Akce veletrhů se čtou z tabulky `veletrh_akce`, změny přicházejí jako schválené návrhy přes API; soubor `src/data/veletrhy-2027.json` je snímek a záloha. Výpočet ani definice se nemění. |
| 1.33 | **Frekvence maturity popisuje dostupná hodnocení** (23. 9. 2026). Slovní text už netvrdí „každý rok“, pokud se podařilo hodnotit jen jednu skupinu v jediném roce, a uvádí konkrétní rok hodnocení; u více skupin je jednotkou hodnocení skupiny oborů v roce. Výpočet podílu ani data se nemění. |
| 1.32 | **Kohorta podle pozice na přihlášce se počítá a zobrazuje** (23. 9. 2026). Generátor souhrnů 1. kola nese podíl prvních voleb, jeho percentil ve skupině a kohortu, práh 30 nabídek uplatňuje knihovna. Stabilita přepočtena s mapou nabídek na 64,5 % (dříve 66 %). Nedoložená **kategorie oboru** stažena z webu a rozebrána v oddílu 7; nahrazuje ji kohorta. Přehled kraje přestavěn nad souhrny zobrazeného ročníku, viz `docs/navrh-stranky-kraje-2027.md`. |
| 1.31 | **Počet akcí v kraji** (23. 9. 2026, oddíl 6a). Přehled veletrhů dostal kraj jako osu a s ním čipy a nadpisy s počty; návrh veletrhů § 6.4 předvídal, že to bude ukazatel a bude chtít zápis. Definice: potvrzený termín, `end ≥ dnes` při čtení, online akce pod krajem pořadatele. Neříká, kolik akcí se koná, ale o kolika víme. |
| 1.30 | **Rozhodl test dostal doložené slepé místo** (22. 9. 2026, podnět čtenáře). Ukazatel nevidí kritéria, která jeden test jen převažují: Gymnázium Christiana Dopplera má 0,994, a přitom váží matematiku 1,5×. Věta na kartě přestala tvrdit, že „rozhodl test“, a slepé místo pojmenovává. Nová prověrka *předmětový sklon* našla nápadné vážení u 73 z 354 měřitelných oborů (21 %) — napříč typy škol, ne jen u výběrových gymnázií. |
| 1.29 | **Věta s termíny dostala strop** (21. 9. 2026). Nad čtyři termíny vypíše první tři a datum posledního: sedm termínů přípravného kurzu dávalo větu na 145 znaků. Modelu se zároveň předkládá nejvýš dvanáct dat na položku — po stažení stránky článku vyšly v měření tři položky po 35 otázkách v jediném volání, což je proti podmínce P6 o délce kontextu. Strop je nad naměřeným rozložením bez ocasu (0, 1, 2, 3, 6, 7, 8, 11 dat), takže o reálný termín nepřipraví. |
| 1.28 | **Termín akce ze zprávy školy se začal zobrazovat** (21. 9. 2026). Dosud byl ukazatel veden jako „nezobrazuje se“, protože vazba mezi datem a událostí doložená nebyla. Teď doložená je: kód najde data s rokem, rozhodovací model odpoví **datum po datu** nad jednou větou, co v článku znamenají, a větu složí kód ze šablony — model text negeneruje. Lhůty se vedou zvlášť a do věty nejdou. Platnost se počítá při čtení stránky, ne při sklizni. Pokrytí změřeno na 300 živých feedech: věta u 11 z 23 pozvánek (48 %), z toho 4 až po stažení stránky článku. Tím se naplnila podmínka, kterou si rozhodnutí z 20. 9. 2026 samo uložilo (P6). |
| 1.27 | **Neúčast u maturity zavedena jako ukazatel** (18. 9. 2026): `nonParticipationRate` se zobrazuje jako sloupec „ke zkoušce nešlo“ v tabulce po letech, počet a podíl z přihlášených. Vzorec ověřen dopočtem z počtů ve všech řádcích ročníků 2021 až 2026. U hesla Frekvence let nad středem podobných škol zapsáno, že okno jsou čtyři roky a proč se neprodlužuje: předpovědní schopnost je od druhého roku plochá (62,1 → 65,6 → 65,7 → 64,8 → 66,2 %), a to i u malých škol, zatímco šestileté okno by změnilo znění u 403 z 1 627 škol ve skupině oborů. |
| 1.26 | **Rozbor výsledků přijatých po předmětech** (18. 9. 2026): tři nové ukazatele odpovídají na otázku, jestli jde slabší předmět dohnat tím druhým. Nejslabší přijatý v předmětu se uvádí **s oběma svými výsledky**, takže popisuje skutečnou kombinaci, ne dvojici minim ze dvou lidí zamítnutou ve verzi 1.22. Podlaha slabšího předmětu roste s obtížností přijetí (medián 23 bodů u velmi těžkých oborů proti 7 tam, kde kapacita nerozhodovala). Nevyrovnaní přijatí jsou jediný údaj z trojice se jmenovatelem, a proto jediný, který snese slovní výklad a srovnání. |
| 1.25 | **Celostátní medián uchazečů zaveden jako ukazatel** (18. 9. 2026) do hlavičky `pasma_prijeti_{rok}.json`: 46,0 bodu v roce 2025 a 49,0 v roce 2026. Bez něj se bodové výsledky dvou ročníků nesmějí postavit vedle sebe, protože posun dělá obtížnost testu. Vzniklo kvůli nové sekci „S kolika body se sem lidé dostali“ na stránce oboru, která ukazuje body za dva ročníky vedle sebe a u každého i výsledek prostředního uchazeče v celé zemi. |
| 1.24 | **Párování ročníků podle mapy nabídek** (18. 9. 2026): změna mezi ročníky se počítá i u nabídek spárovaných mapou nabídek (shoda textu zaměření, ručně ověřený pár), tedy stejně, jak párují stránky. Spárovaných nabídek 2025–2026 je 2 934 místo 2 858; stabilita podílu přijatých ze soutěžících vychází na 1 913 nabídkách 0,727 místo 0,723, stejné zařazení obtížnosti 48,9 % místo 48,6 %. |
| 1.23 | **Obtížnost přijetí má jednu definici** (17. 9. 2026): počítá ji generátor souhrnů, práh deseti soutěžících uplatňuje až zobrazení. Dosud existovaly dvě implementace, které se o práh lišily; sjednocení nezměnilo ani jeden z 6 150 zobrazovaných záznamů. Zapsáno, že datové pole nese hodnoty i pod prahem. |
| 1.22 | **Medián JPZ přijatých zaveden jako ukazatel** (17. 9. 2026) a přesunut do `public/pasma_prijeti_{rok}.json`, kde vzniká ze stejného zdroje jako nejnižší přijatý a přepíná se s registrem. Nahrazuje pole `jpz_median` a `jpz_prumer_actual` ze starého katalogu, která pocházela z předběžné verze roku 2025 a z rozbitého `enrich_schools_data.py`, a na webu se nikdy nepoužila. Doloženo, že medián leží systematicky pod průměrem (mediánově o 1,1 bodu na 2 517 nabídkách roku 2026), takže průměr přeceňuje typického přijatého. Pole `cj_at_jpz_min`, `ma_at_jpz_min`, `cj_min_independent` a `ma_min_independent` zamítnuta: každé určuje jediný uchazeč a poslední dvě mohou pocházet od dvou různých lidí. |
| 1.21 | **Doklady stability přepočítány na dvojici ročníků 2025 a 2026** (17. 9. 2026) před přepnutím sady `cermat-uchazeci-kolo1` na rok 2026. Výpočty se nemění, mění se doložená čísla. Míra *rozhodl test* vychází hůř než dřív (korelace 0,672 proti 0,725 na dvojici 2024–2025) a zařazení do tří kategorií se mění u 26 % oborů, což potvrzuje dosavadní rozhodnutí nezobrazovat ji jako číslo. Šířka pásma nejistoty 0,719 a mediánová šířka 6 bodů. Percentil nejnižšího přijatého 0,883 proti 0,879 u bodů; medián výsledku uchazečů stoupl ze 46 na 49 bodů, takže nejnižší přijatý v bodech stoupl o 1 bod, zatímco jeho percentil se nehnul. Doklad `docs/podklady/overeni-pasem-prijeti-2025-2026.json` počítá `scripts/validate-pasma-prijeti.py --rocniky 2025-2026`. |
| 1.20 | **Srovnání s podobnými školami sjednoceno na jednu veličinu** (17. 9. 2026): střed, hodnota školy i osa grafu jsou v průměrném procentním skóru, tedy v tom, proti čemu se počítá zařazení; dřív se zobrazoval medián percentilů. Percentil dostal vlastní ukazatel Umístění maturantů v celé zemi, protože odpovídá na jinou otázku. |
| 1.19 | **Úspěšnost maturity opravena na podíl z přihlášených** (17. 9. 2026), protože pole `passRate` pochází ze sloupce `PODÍL ÚSPĚŠNÝCH (%)`, který CERMAT počítá z přihlášených; dosavadní definice „z konajících“ byla nepravdivá a na stránce z ní vznikl nesoulad procenta a počtu. Hodnoty v datech se nemění. Doplněny ukazatele maturita za celou školu, střed podobných škol a frekvence let nad středem podobných škol, které zavedla revize maturitního oddílu ze 14. 9. 2026. U zařazení proti skupině oborů zapsáno, že jeho referencí je medián skórů, kdežto zobrazený střed je medián percentilů. |
| 1.18 | Maturita: zařazení proti skupině oborů, počet let nad skupinou, podíl volby předmětu; kódy kvality v `public/maturita_skoly.json`; soubor vzniká přes datovou linku. |
| 1.17 | Doplněno pořadí v kraji podle zájmu a podle výsledků přijatých, s prahem 10 nabídek a doklady stability. |
| 1.16 | Odkaz na slovník pojmů; pojem „soutěžící uchazeči“ pro texty stránek. |
| 1.15 | Vysvětleno nesplnění podmínek podle metodiky MŠMT; doplněna odvozená hranice úspěšnosti, výsledek uchazečů o obor a obory výš a níž na přihlášce. |
| 1.14 | Doplněn podíl přijatých ze soutěžících a obtížnost přijetí slovy, s rozdělením a stabilitou mezi ročníky. |
| 1.13 | Doplněny přijatí podle priority, vzdali se přijetí, průměrné percentilové umístění přijatých a uchazečů, percentil ve srovnatelné skupině a změna mezi ročníky ze souhrnů 1. kola (`public/souhrny_kolo1.json`). Ověřeno, že historický průměr 2025 odpovídá průměru přijatých, a doplněna oficiální varianta percentilu nejnižšího přijatého. |
| 1.12 | Čísla pásem přijetí, míry *rozhodl test*, pásma nejistoty, hustoty u hranice a percentilu nejnižšího přijatého přepočítána z finální revize dat uchazečů 2025 (PR #84). Výpočet se nemění. Stabilita míry *rozhodl test* mezi roky 2024 a 2025 vychází 0,725 místo 0,673, šířky pásma 0,692 místo 0,666. Souběžné přihlášky vedeny jako finální revize. |
| 1.11 | Doplněny ukazatele 2. kola: kapacita, přihlášky, přijatí, nepřijatí kvůli kapacitě, nejnižší výsledek přijatých a nevypsané 2. kolo u nenaplněného oboru. |
| 1.10 | Opraveno tvrzení, že data o uchazečích za rok 2026 nejsou zveřejněná; vyšla 20. 5. 2026. |
| 1.9 | Každý ukazatel je přiřazen datové sadě v registru stavu datových sad, který určuje zobrazené období. |
| 1.8 | Pole přejmenováno na `prijato_na_vyssi_prioritu`. Talentové obory dostávají místo verdiktu větu o talentové zkoušce. Příznak sdíleného záznamu počítán i z nabídky 2026. Dolní mez pásma nejistoty podléhá prahu deseti přijatých. |
| 1.7 | Čísla ukazatelů o hranici přijetí přepočítána jen nad obory s povinnou jednotnou zkouškou; stabilita míry *rozhodl test* opravena z 0,783 na 0,673. Heslo „Nastoupili jinam“ přejmenováno a opraveno, protože tvrdilo přijetí, které se nevyhodnocovalo. Doplněn percentil nejnižšího přijatého a jednotka bodů. Talentový příznak rozšířen o sportovní gymnázia. |
| 1.6 | Doplněno, že míra *rozhodl test* popisuje shodu pořadí, ne příčinu. Pásma se nepočítají u oborů bez odmítnutých. Doplněna pravidla pro dosazení mezí pásma nejistoty. |
| 1.5 | Překryv u hranice přijetí zrušen jako nerobustní a nahrazen mírou *rozhodl test*; krajní hodnoty zůstávají jako pásmo nejistoty bez srovnávací funkce. |
| 1.4 | Doplněni soutěžící o obor, podíl přijatých podle bodového pásma, překryv u hranice přijetí a hustota u hranice. |
| 1.3 | Opraveno tvrzení, že nemáme nejnižší výsledek přijatých. Doplněn nejnižší výsledek JPZ mezi přijatými, medián a průměr JPZ přijatých 2025. |
| 1.2 | Doplněn podíl prvních voleb a souběžné přihlášky. |
| 1.1 | Doplněn tlak prvních voleb, naplněnost a přetlak. Zaznamenán neúspěšný pokus o zpětné odvození indexu obtížnosti a zjištění, že složený index nepřidává rozlišovací schopnost. |
| 1.0 | První soupis. Podkladem je audit obtížnosti, audit dat karet, [návrh prezentace dat](navrh-prezentace-dat-skoly-2027.md) a [maturitní výsledky](maturitni-vysledky-a-kvalita-skoly-2027.md). |
