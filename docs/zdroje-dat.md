# Zdroje dat

Verze 1.42 · 28. 11. 2026 · **Závazný soupis. Před návrhem stránky nebo funkce se prochází celý.**

Tenhle dokument vznikl kvůli konkrétní chybě. Návrh stránky školy jsem sestavil z toho, co web už zobrazoval, místo z toho, co je ve zdrojových souborech. Tři užitečné údaje proto ležely nepoužité v souborech, které jsem měl otevřené: rozpad přihlášek podle priority jako podíl, souběžné přihlášky uchazečů a nejnižší výsledek jednotné zkoušky mezi přijatými. Poslední z nich byl dokonce už spočítaný a uložený v katalogu, zatímco [slovník ukazatelů](slovnik-ukazatelu.md) tvrdil, že ho nemáme.

Soupis jde proto **po sloupcích**, ne po polích, která se dnes zobrazují. U každého sloupce stojí, na jakou otázku rodiče by šel použít a jestli ho používáme.

## Povinný krok před návrhem

Než navrhneš stránku, sekci nebo ukazatel:

1. **Projdi oddíl 2 celý.** Ne jen zdroj, který máš zrovna v ruce.
2. **Projdi oddíl 3**, tedy soupis sloupců, které nepoužíváme. Je to jediné místo, kde se nevyužitá data dají najít, aniž bys věděl, že existují.
3. **Do návrhu napiš, které sloupce jsi zvážil a zamítl**, a proč. Zamítnutí je platný závěr, mlčení není.
4. **Přidáváš-li zdroj nebo sloupec, doplň ho sem** ve stejné dávce. Postup je v oddílu 6.
5. **Pracuješ-li s obdobím dat**, tedy ukazuješ, importuješ nebo přepínáš ročník, řiď se registrem stavu datových sad v oddílu 5.

Ukazatel se pak zavádí podle [slovníku ukazatelů](slovnik-ukazatelu.md). Tenhle dokument říká, **co existuje**, slovník říká, **jak se to jmenuje a počítá**.

## 1. Přehled zdrojů

| Zdroj | Původ | Rozsah | Klíč | Aktualizace |
|---|---|---|---|---|
| CERMAT, agregovaná data za obory | data.cermat.cz, XLSX | 1. kolo 2025 a 2026 | REDIZO + KKOV + zaměření | ročně po zveřejnění |
| CERMAT, data uchazečů | data.cermat.cz, XLSX | 1. a 2. kolo od 2024 | řádek = uchazeč | předběžně v květnu téhož roku, finálně o rok později |
| CERMAT, položková data JPZ | data.cermat.cz, XLSX | 2024 a 2025, 6 testů ročně | řádek = uchazeč a test | ročně; 2024 čtyřleté testy od 27. 9. 2026 pro převod cvičných testů TAU |
| Rejstřík škol MŠMT, JSON-LD | rejstriky.msmt.gov.cz | 4 čtvrtletní snímky | REDIZO | čtvrtletně |
| Rejstřík škol MŠMT, CSV | rejstriky.msmt.gov.cz | jeden export | REDIZO + IZO + obor | ručně |
| Číselník AKKO | MŠMT | kmenové obory | 5místný kód | zřídka |
| Česká školní inspekce, seznam | opendata.csicr.cz | 9 564 škol | REDIZO | snímky s manifestem |
| Inspekční zprávy, extrakce | vlastní zpracování zpráv ČŠI | 849 škol | REDIZO | při nové zprávě |
| INSPIS, profily škol | portál ČŠI | 1 180 škol | REDIZO | ručně |
| CERMAT, maturitní výsledky | data.cermat.cz, XLSX | jaro 2015 až 2026, stav po podzimu 2015 až 2026 (soubor `MZ2026jap` ověřen 23. 10. 2026 v #370 a 13. 11. 2026 v #584) | REDIZO, volitelně + SMO16 | ročně |
| CERMAT, školní agregáty JPZ 2017–2023 | data.cermat.cz, XLSX | 7 ročníků | REDIZO + oborová skupina | uzavřená řada |
| CERMAT, agregáty 2. kola | data.cermat.cz, XLSX | kapacity, přihlášky, výsledky od 2024 | REDIZO + KKOV + zaměření | ročně, výsledky v září |
| DiPSy, veřejné karty nabídky a přílohy | [DiPSy](https://dipsy.cz/), veřejná odpověď `api.dipsy.gov.cz/v1` | ověřené karty 1. kola 2025 a 2026; místně stažené přílohy pro katalog 2026, dostupnost dalších kol se mění | `id` nabídky (`source_id` v datech CERMATu) + `skolniRok` + `kolo` | průběžně podle zveřejnění škol; hromadný místní sběr 24. 9. 2026, bez veřejného importu pravidel |
| Dopravní data | PID, GTFS ČR, jízdní řády | celá ČR | zastávka a spoj | podle vydání |
| Harmonogram přijímacího řízení MŠMT | opis termínů z metodiky MŠMT do `src/data/admissions-2027.json` | jedno přijímací řízení, 3 skupiny a 20 událostí | identifikátor události | ručně, jednou ročně |
| Kritéria přijetí konzervatoří, odkazy a přepis | weby konzervatoří, ručně ověřené odkazy a zkontrolovaný strojový přepis kritérií v `src/data/kriteria-konzervatori-2027.json` (zkušební běh #504) | 18 konzervatoří z `public/pro-novinare/konzervatore-skoly.csv`, odkaz u 17, přepis u 13 | REDIZO | ručně, jednou ročně po zveřejnění kritérií konzervatoří (říjen) |
| Veletrhy a přehlídky středních škol | vlastní rešerše pořadatelů, `docs/prijimacky-veletrhy-poradatele-2026.xlsx` → tabulka `veletrh_akce` (od 26. 9. 2026, snímek `src/data/veletrhy-2027.json`) | 25 pořadatelů a vlastní rešerše rozepsané na 95 akcí, sezóna podzim 2026 | identifikátor akce | ručně, jednou ročně; průběžně z nahlášení |
| Seznamy vystavovatelů od pořadatelů veletrhů | PDF od pořadatele, zaslané v rámci mediálního partnerství; v repozitáři neleží | zatím 1 akce: SOKRATES 1, OHK Most (`sokrates-most-2026`), 28 škol a 3 firmy | identifikátor akce + název školy a obec; RED IZO seznam nenese | při doručení od pořadatele; web z něj nic nezobrazuje |
| RSS/Atom feedy školních webů | weby škol, sklízeč `scripts/sklizec-novinek.py` | 533 z 1 093 škol s feedem | REDIZO + GUID položky | automaticky 2× denně |
| Hranice krajů, RÚIAN | ČÚZK, SHP za celý stát (`services.cuzk.gov.cz/shp/stat/epsg-5514/1.zip`), vrstva `VUSC_P`, CC BY 4.0 → `src/data/mapa-kraju.json` | 14 krajů | kód NUTS 3 (`CZ0xx`) | ručně, při změně hranic |
| Microsoft Clarity, souhrny simulátoru | Clarity Data Export API (`www.clarity.ms/export-data/api/v1/project-live-insights`), měřicí skript jen na `/simulator` a stránkách škol a oborů | jen stránka simulátoru, od 5. 10. 2026 | adresa stránky × dimenze | denně skriptem `scripts/clarity-export.mjs` do soukromého repozitáře signálů (#326); web z něj nic nezobrazuje |
| Ruční opravy nabídky od škol | hlášení škol z portálu, `src/data/opravy-nabidky-skol.json` | 4 opravy (#371) | REDIZO + KKOV | ručně, podle hlášení |
| Ruční opravy úředního názvu školy | hlášení školy a ČŠI diff, `src/data/opravy-nazvu-skol.json` | žádná oprava; tři (#476, #319, #374) odstraněny 18. 10. 2026, rejstřík je od snímku k 30. 9. 2026 nese shodně (#515) | RED IZO | ručně, do převzetí názvu rejstříkem MŠMT; hromadně čtvrtletně ze snímku rejstříku (#478) |
| Příprava na přijímačky 2027, ohlášené změny (mediální články) | ČT24 (12. 11. 2026) a Novinky (13. 11. 2026), odkazy na stránce `/priprava-na-prijimacky-2027`; použito: vyjádření ministra o cvičném zadání v březnu 2027 a o plánu od jara 2029 (ohlášený plán, ne platné pravidlo) | 2 články | adresa článku | ručně, text na stránce nese datum ověření 13. 11. 2026 (#579) |
| Příprava na přijímačky 2027, ceny a termíny nabídek | veřejné stránky poskytovatelů: Centrum Eruditio (nanečisto), Jdu na střední (ceník přípravy), Scio (trénink pro 8. třídy); použito: cena, termíny, komu je nabídka určena; nic jiného, žádné hodnocení kvality | 3 poskytovatelé | adresa stránky nabídky | ručně, ověřeno 13. 11. 2026; ceny a termíny se mění, před dalším sezónním použitím ověřit znovu (#579) |

### 2.22 Vibecoding.cz, upoutávka na akce

Zdroj: `https://www.vibecoding.cz/api/active-promotion` (provozovatel webu Vibecoding.cz), aktuálně propagovaná akce pro banner Vibecoding (`src/components/VibecordingPromo.tsx`). Volá ho prohlížeč návštěvníka jedním dotazem `GET` při zobrazení stránky s bannerem; když je banner aspoň z poloviny vidět, odešle prohlížeč jedno hlášení zobrazení (`navigator.sendBeacon` na `impressionUrl` z odpovědi, s náhodným `view_id`, bez osobních údajů). Nic se neukládá ani necommituje. Kontrakt endpointu drží repozitář vibecoding-site. Při chybě nebo prázdné odpovědi se banner nezobrazí. Nejde o data pro rodiče: web z nich nic nepočítá, proto nejsou v registru datových sad ani ve slovníku ukazatelů.

Rodiče se zdroj netýká; sloupec „Účel“ proto říká, k čemu pole slouží v banneru, ne na jakou otázku rodiče odpovídá.

| Pole odpovědi | Účel | Používáme |
|---|---|---|
| `slug` | adresa stránky akce na vibecoding.cz | ano: odkaz `/akce/{slug}/`, když chybí `clickUrl` i `externalUrl`; bez `slug` i `isAd` se banner nezobrazí |
| `title` | název akce nebo reklamy | ano: nadpis banneru a náhradní popisek obrázku |
| `date` | termín akce (ISO) | ano, jen u akce; u reklamy (`isAd`) ne, protože nese jen dnešní datum kvůli kontraktu |
| `time` | čas začátku | ne: banner ukazuje jen den, čas je na stránce akce |
| `location` | místo konání | ano: když chybí `city`, město se vezme z poslední části adresy |
| `city` | město konání | ano: vedle termínu |
| `isAd` | slot je reklama, ne akce | ano: jiné vykreslení (kreativa, značka, bez termínu) |
| `isOwn` | akce pořádaná Vibecodingem | ano: značka „Naše akce“, u cizí akce „Vystupuji“ a název přednášky |
| `isInternal` | zda je placený odkaz interní | ano, jen pro `rel=sponsored`; v novém okně se odkaz otevírá vždy, protože vibecoding.cz je pro tento web cizí doména |
| `isPaid` | akce je placená (workshop) | ano: jiné vykreslení banneru (značka „Workshop“, tlačítko „Detaily →“) |
| `price` | plná cena | ne: banner cenu neuvádí, je na stránce akce |
| `earlyBirdPrice`, `earlyBirdDeadline` | zvýhodněná cena a do kdy platí | ano, jen lhůta: „Early bird — do {den}“, dokud neuplynula; částku banner neuvádí |
| `talkTitle` | název přednášky na cizí akci | ano: u cizí akce (`isOwn` = false) za názvem akce |
| `externalUrl` | odkaz na akci mimo vibecoding.cz | ano: cíl odkazu, když chybí `clickUrl` |
| `bannerDescription` | popis v banneru (u reklamy i skutečný termín) | ano |
| `badgeLabel`, `ctaLabel` | vlastní značka a text tlačítka | ano: bez nich výchozí texty podle druhu banneru („Tip“, „Workshop“, „Naše akce“; „Více →“, „Detaily →“) |
| `highlight` | zvýrazněná lhůta reklamy | ano, jen u reklamy |
| `imageUrl`, `imageAlt` | kreativa reklamy a její popis | ano, jen u reklamy a jen z povolených cest `/promo-media/` a `/images/` |
| `dateVariants` | další termíny téže akce | ano: jen jako „a další termíny“, jednotlivá data se nevypisují |
| `clickUrl` | měřený proklik | ano: přednostní cíl odkazu, s parametry `site` a `surface` |
| `impressionUrl` | kam ohlásit zobrazení | ano: jedno hlášení `sendBeacon` při zobrazení aspoň poloviny banneru |

Pole, která odpověď nese navíc a komponenta je nezná, se nepoužívají; kontrakt drží repozitář vibecoding-site.

**Co v repozitáři není.** Zdroj patří do soupisu i tehdy, když jeho soubor na disku neleží. Takových je několik:

- `PZ2026_kolo1_skolobory_vysledky.xlsx` a `PZ2025_kolo1_skolobory_vysledky.xlsx` se stahují ručně a předávají skriptu přes `--input-dir`. V repozitáři zůstává odvozený `public/cermat_results_2026.json` a otisk sha256 v `public/cermat_results_meta.json`.
- **Maturitní výsledky** (oddíl 2.11) a **školní agregáty JPZ 2017–2023** (oddíl 2.12) staženy nejsou vůbec. Jejich adresy, kontrolní součty a rozměry ověřuje [podklad oponentury](podklady/oponentura-2027-r1.json) z 11. 9. 2026.
- **Seznamy vystavovatelů od pořadatelů veletrhů** (oddíl 2.15a) leží jako PDF mimo repozitář, ve sdíleném úložišti projektu. Nesou jen názvy organizací, ale metadata souboru mohou obsahovat jméno autora, a podmínky dalšího užití pořadatel neuvedl.
- **Veřejné karty a PDF kritérií DiPSy** (oddíl 2.16) nejsou importované do veřejného katalogu. Prototyp portálu čte živý seznam nabídek pro výběr oboru; místní gitignorovaný sběr pokrývá 3 089 z 3 091 nabídek katalogu 2026. Existuje pět ručně připravených pracovních přepisů a sedm od nich oddělených modelových návrhů z malého vzorku; nic není schválené. Dvě nabídky vyžadují řešení chyby zdroje nebo identity. Identifikátor nabídky už z CERMATu máme; dostupnost karet 2027 zatím potvrzena není.

První verze tohoto soupisu obě chybějící skupiny vynechala, protože vznikala procházením adresáře `data/`. To je táž chyba v menším: inventura podle toho, co leží po ruce, místo podle toho, jaké zdroje projekt má.

## 2. Zdroje sloupec po sloupci

### 2.1 CERMAT, agregovaná data za obory

Tři soubory za ročník: přihlášky, kapacity, výsledky. Prvních 31 sloupců je ve všech třech shodných.

Identifikace a popis nabídky, sloupce 0 až 30:

| Sloupec | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `ID_SOF`, `ID_SO` | identifikátor nabídky (`ID_SOF`) a oboru na škole (`ID_SO`) | žádná, technické | ano: `ID_SOF` jako `source_id`; `ID_SO` ke kontrole párů 1. a 2. kola (#516), nepáruje se jím |
| `IZO`, `REDIZO` | identifikátor školy | která škola to je | ano |
| `NÁZEV ŠKOLY`, `ULICE`, `OBEC`, `PSČ` | adresa | kde to je | ano |
| `KRAJ`, `OKRES`, `ORP` a jejich názvy | územní zařazení | je to v dosahu | ano |
| `ZŘIZOVATEL` a název | veřejná, církevní, soukromá | budeme platit školné | ano |
| `ROČNÍK` | z které třídy se hlásí | může se hlásit moje dítě | ano |
| `MATURITNÍ STATUS` | maturitní nebo výuční | co tím dítě získá | ano |
| `POVINNOST JPZ` | koná se jednotná zkouška | bude psát testy | ano |
| `TYP ŠKOLY` | GYM, LYC, SOS a další | s čím to srovnávat | ano, se zkrácenou délkou tvoří srovnatelnou skupinu |
| `SKUPINA OBORŮ (16)` | GY8, GY6, GY4, LYC, ST1, ST2, SEK, SHP, SHU, SZE, SZD, SUM, UTE, UOS, NTE, NOS | jak si tu vedou u maturity | **ano od 19. 9. 2026** jako pole `smo16` v `souhrny_kolo1.json`; je to týž kód, jakým jsou klíčovaná maturitní data, takže obor se na maturitu napojí bez jakékoli mapy `KKOV` → `SMO16`. Do té doby se sloupec zahazoval a mapa se vedla jako chybějící zdroj |
| `KKOV`, `OBOR - NÁZEV`, `ZAMĚŘENÍ OBORU` | obor a jeho zaměření | co se tam učí | ano |
| `FORMA VZDĚLÁVÁNÍ`, `DÉLKA STUDIA`, `ZKRÁCENÉ STUDIUM`, `JAZYK STUDIA` | denní či dálkové, počet let | jak dlouho a jak | ano; od E1 #593 i jako zdroj nedenních nabídek (`nedenni` v `src/data/obory-bez-jpz-2026.json`) |
| `KAPACITA` | vypsaná místa | kolik jich berou | ano |

Soubor přihlášek přidává:

| Sloupec | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `PŘIHLÁŠKY CELKEM` | součet všech priorit | jaký je zájem | ano |
| `PŘIHLÁŠKY - PRIORITA 1` až `5` | rozpad podle pořadí na přihlášce | je to škola první volby, nebo pojistka | ano, od 13. 9. 2026 i jako podíl |
| `INDEX POPTÁVKY` | přihlášky děleno kapacitou | kolik uchazečů na místo | ano, ale nadsazuje konkurenci |

Soubor výsledků má **91 sloupců** a stejnou stavbu v 1. i 2. kole. Verze 1.4 tohoto soupisu uváděla jen sedm z nich; zbytek doplněn 13. 9. 2026 při zapracování 2. kola. Sloupce 0 až 30 jsou shodné s tabulkou výše.

| Sloupce | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| 31 `KAPACITA`, 32 `INDEX POPTÁVKY`, 33 `PŘIHLÁŠKY CELKEM` | stejné jako v souboru přihlášek | jaký je zájem | ano |
| 34 `PŘIJATÍ` | počet přijatých | naplnili obor | ano |
| 35–39 `PŘIHLÁŠKY - PRIORITA 1` až `5` | přihlášky podle pořadí | je to škola první volby | ano |
| 40–44 `PŘIJATÍ - PRIORITA 1` až `5` | přijatí podle pořadí na přihlášce | dostávají se sem ti, kdo ji chtěli nejvíc | **ano od 13. 9. 2026** v `souhrny_kolo1.json` jako přijatí podle priority; za rok 2026 vyplněno u 6 274 z 6 368 řádků |
| 45–47 `ČJ+MA`, `ČJ`, `MA - KONALI` | kolik uchazečů o obor psalo zkoušku | z kolika lidí jsou výsledky | `ČJ+MA - KONALI` **ano** v `souhrny_kolo1.json` jako jmenovatel; předměty zvlášť ne |
| 48–56 `% SKÓR - PRŮMĚR`, `MIN`, `MAX` všech uchazečů | výsledky všech, kdo se hlásili, nejen přijatých | jak si stojí konkurence | **ne** |
| 57–65 `PERCENTIL - PRŮMĚR`, `MIN`, `MAX` všech uchazečů | totéž jako celostátní percentil | kde je konkurence proti celé zemi | sloupec 57 **ano** jako průměrné percentilové umístění uchazečů; minimum, maximum a předměty ne, minimum a maximum určuje jediný uchazeč |
| 66–68 `KONALI (PŘIJATI)` | kolik přijatých má výsledek zkoušky | z kolika lidí je průměr přijatých | **ne** |
| 69–71 `% SKÓR - PRŮMĚR (PŘIJATI)` | průměr přijatých | s jakými spolužáky se dítě potká | ano |
| 72–74 `% SKÓR - MIN (PŘIJATI)` | **oficiální nejnižší výsledek přijatých**, po nabídkách včetně zaměření | s kolika body se sem někdo dostal | na stránkách **ne**, počítáme ho sami z dat uchazečů bez zaměření, viz níže; sloupec 72 **ano od 29. 9. 2026 v balíčku oborů pro novináře** (*Oficiální nejnižší výsledek přijatých*, při aspoň deseti přijatých s výsledkem, sloupec 66) |
| 75–77 `% SKÓR - MAX (PŘIJATI)` | nejvyšší výsledek přijatých | rozpětí třídy | **ne** |
| 78–86 `PERCENTIL - PRŮMĚR`, `MIN`, `MAX (PŘIJATI)` | percentily přijatých | kde je hranice proti celé zemi | sloupec 78 **ano** jako průměrné percentilové umístění přijatých, sloupec 81 jako `min_prijaty_percentil_souhrn`; maximum a předměty ne |
| 87 `NEPŘIJATI - PŘIJAT NA VYŠŠÍ PRIORITU` | nepřijati sem, protože přijati na obor uvedený výš | jak často je to náhradní volba | ano |
| 88 `NEPŘIJATI - NEDOSTATEČNÁ KAPACITA` | splnili, ale nevešli se | jak velký je přetlak | ano |
| 89 `NEPŘIJATI - NESPLNĚNÍ PODMÍNEK` | neuspěli u podmínek školy | má škola vlastní požadavky | ano |
| 90 `NEPŘIJATI - VZDAL SE PŘIJETÍ` | odstoupili | okrajové | ano |

**Oficiální minimum přijatých odpovídá našemu výpočtu.** U 2 601 nabídek roku 2025 s jediným zaměřením se sloupec 72 shoduje s nejnižším přijatým spočítaným z dat uchazečů u 2 518, tedy u 97 %; rozdíly jsou převážně u nástaveb 64-41-L/51. Oficiální sloupec je navíc po zaměřeních a za rok 2026 vyplněn u 3 207 řádků. Hranici mezi nepřijatými, tedy horní mez pásma nejistoty, soubor nenese; ta dál vyžaduje data uchazečů.

Verze 1.4 tu tvrdila, že z tohoto zdroje nelze zjistit nejnižší přijatý výsledek a že přijatí podle priority za rok 2026 nejsou zveřejněni. Obojí bylo nepravdivé.

**Druhé kolo** vychází ve stejných třech souborech se stejnou stavbou: `PZ{rok}_kolo2_skolobory_kapacity.xlsx`, `…_prihlasky.xlsx` a `…_vysledky.xlsx`. Identifikátor `ID_SOF` se mezi koly **liší**; nabídky se párují podle `REDIZO`, `KKOV`, `ZAMĚŘENÍ OBORU`, `FORMA VZDĚLÁVÁNÍ`, `DÉLKA STUDIA`, `ZKRÁCENÉ STUDIUM` a `JAZYK STUDIA`. Nabídky, které tak zůstanou bez protějšku, se v druhém průchodu párují bez zaměření, a to jen když na obou stranách zbývá právě jeden kandidát (#282, [druhé kolo, oddíl 7](druhe-kolo.md)). V roce 2026 má 2. kolo 1 060 denních nezkrácených nabídek s povinnou zkouškou, 1 039 z nich se spáruje s 1. kolem (886 se shodným zaměřením, 153 bez něj) a 21 existuje jen ve 2. kole. Denní forma se v souborech vyskytuje i jako „den2“. `ID_SO` je na rozdíl od `ID_SOF` v obou kolech téhož roku stejný (mezi roky se mění), ale označuje **obor na škole**: všechna zaměření oboru ho sdílejí a nerozlišuje ani zkrácené studium. Párovat se jím proto nedá (zbylé nabídky nerozliší, u oborů bez zkoušky by spojil nezkrácené se zkráceným studiem); skripty jím každý pár jen ověřují a rozpor vypíší jako varování (#516, [druhé kolo, oddíl 7](druhe-kolo.md)). Ověřeno 17. 10. 2026: 0 rozporů v obou ročnících i u oborů bez zkoušky.

### 2.2 CERMAT, data uchazečů

Jeden řádek je jeden uchazeč. Soubor má 40 sloupců a list `legenda` s výkladem kódů. Obsahuje **jen platné přihlášky k danému dni**; vzal-li uchazeč zpět první prioritu, sloupce `ss1_*` jsou prázdné, ale `ss2_*` a `ss3_*` vyplněné.

| Sloupec | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `rok`, `kolo` | kdy a které kolo | který ročník to popisuje | ano |
| `ss1_redizo` až `ss5_redizo` | škola na každé prioritě | kam se hlásili zároveň | **ano od 13. 9. 2026**, dřív nepoužito |
| `ss1_kkov` až `ss5_kkov` | obor na každé prioritě | jaké obory se kombinují | ano, tamtéž |
| `ss1_zrizovatel` až `ss5_` | zřizovatel každé volby | kombinují se veřejné a soukromé | **ne** |
| `ss1_forma` až `ss5_` | den, den2, dal, vec, dist, komb | žádná pro naši cílovou skupinu | **ano jako filtr od 28. 9. 2026**: pásma, pozice, kontext a souběh berou jen denní přihlášky (`scripts/slouceni_prihlasek.py`, stejně jako souhrny 1. kola); dřív padalo nedenní studium pod klíč denního oboru |
| `ss1_zkraceno` až `ss5_` | zkrácené studium (1 = ano, 2 = ne) | netýká se přijímaček z 9. třídy | **ano jako filtr od 28. 9. 2026**, jen nezkrácené (2), stejně jako souhrny 1. kola |
| `ss1_prijat` až `ss5_` | 1 = přijat a zařazen, 2 = ne | kdo se skutečně dostal | ano, pro minimum a kohorty |
| `ss1_duvod_neprijeti` až `ss5_` | důvod nepřijetí u každé volby | proč se nedostali | **ano** pro pásma a kontext (`scripts/slouceni_prihlasek.py`). V roce 2025 nese i `vzdal_se_prijeti` a `vzdal_se_prijeti_po_terminu`, v roce 2026 ne: kdo se vzdal, má v datech uchazečů 2026 `prijat = 1` bez důvodu, zatímco souhrn 1. kola ho vede ve sloupci „vzdal se“ (1 004 osob u 631 oborů). Kvůli srovnatelnosti ročníků se vzdání se v datech 2025 počítá také jako přijetí (od 28. 9. 2026, `byl_prijat`). Rozklad rozdílu proti souhrnům ve slovníku ukazatelů, heslo *Soutěžící o obor* |
| `c_m_procentni_skor` | ČJ+MA, lepší výsledek, 0 až 200 % | kolik bodů stačilo | ano, po dělení dvěma |
| `c_procentni_skor` | čeština, 0 až 100 % | jak těžká je tu čeština | částečně |
| `m_procentni_skor` | matematika, 0 až 100 % | jak těžká je tu matematika | částečně |

**Ročník 2024 (1. kolo)** je od 3. 10. 2026 stažený v `data/` (sha256 `ef3776fa…`, revize CERMATu z 20. 5. 2026, se souhlasem vlastníka, ohlášeno v issue #277). Revize nese **REDIZO** a stejných 40 sloupců jako 2025 a 2026; poznámka v `scripts/offer-history.py`, že soubor 2024 je klíčovaný IZO, platí pro starší revizi. Zatím ho čte jen rozbor okruhů oborů (`scripts/rozbor-shluky-oboru.py`, [návrh](navrh-shluky-oboru-2027.md)), tytéž sloupce jako u ostatních ročníků. Web ho nezobrazuje a registr se nemění. Data o jednotlivých uchazečích CERMAT vydává až od roku 2024.

**Klíčové omezení:** soubor nese REDIZO a KKOV, ale **ne zaměření**. Vše z něj počítané platí za obor školy jako celek. U 213 z 2 558 kombinací REDIZO a KKOV to znamená, že několik zaměření sdílí jednu hodnotu.

**Index simulátoru** `public/simulator_pasma_{rok}.json` (skript `scripts/build-simulator-pasma.py`, rok pásem z registru; připravovaný ročník před přepnutím sady `cermat-uchazeci-kolo1` se sestaví parametrem `--obdobi`) je výtah z pásem přijetí pro Simulátor přijímaček: na obor nejnižší přijatý, meze pásma nejistoty, soutěžící, přijatí, nevešlí, přesné počty uvnitř pásma, příznak „nikoho neodmítli kvůli počtu míst“, talentová zkouška, druh testu (4, 6, 8 let podle KKOV), štítek extra body z přepisu kritérií (2.16; bez přepisu `null`, ne nula) a obec z katalogu (ročník podle sady `cermat-prihlasky`). Nové sloupce zdroje nepoužívá; percentily, předmětový rozbor, kohorty a pětibodová pásma vynechává, protože skupiny v seznamu je nepotřebují a jsou na stránce oboru. 29. 9. 2026: 2 830 oborů, 287 obcí, 184 kB, 36 kB po gzip.

**Soubory druhého kola** (`PZ2024_kolo2`, `PZ2025_kolo2`, `PZ2026_kolo2`) mají stejnou strukturu; soubor 2026 má navíc sloupec **`rocnik`** (5, 7, 9: ze které třídy se uchazeč hlásí), který data 1. kola nemají, a list `legenda` s platností přihlášek k 23. 6. 2026. **Od 30. 9. 2026 se 2026 používá** v balíčku uchazečů na `/pro-novinare` (*Výsledek uchazeče ve 2. kole*, `scripts/build-pro-novinare.py`), sada `cermat-uchazeci-kolo2` přepnuta z „nepoužito“ na „web“. Použité sloupce: `rocnik`, `ss*_redizo`, `ss*_kkov`, `ss*_forma`, `ss*_zkraceno`, `ss*_prijat`, `ss*_duvod_neprijeti`, `c_m_procentni_skor` (jen zda je vyplněn). Zvážené a nepoužité: bodové výsledky ve 2. kole (pásma zamítnuta, viz oddíl 3), `ss*_zrizovatel` (neodpovídá na otázku, kam děti směřovaly). **Soubory 1. a 2. kola nemají společný identifikátor uchazeče**, takže se dají porovnávat jen počty. Starší ročníky dál čte jen `scripts/offer-history.py`.

### 2.3 CERMAT, položková data JPZ

Dvanáct souborů, 390 MB. Jeden řádek je jeden uchazeč a jeden didaktický test. Listy jsou po termínech: A a B jsou řádné, C a D náhradní.

**Od 27. 9. 2026 se používají testy čtyřletých oborů 2024 (`JPZ2024_CJL4`, `JPZ2024_MA4`) pro převod výsledku cvičného testu z aplikace TAU** na body roku zobrazených pásem (`scripts/build-prevod-testu.py`, `public/prevod_testu_2024.json`, sada `cermat-prevod-testu`, ukazatel *Převedený výsledek testu*). TAU nabízí skutečné testy z let 2017–2024; rozdělení výsledků všech řešitelů máme jen pro 2024. Použité sloupce: `dt_body`, identifikátor uchazeče (`id_ss` v češtině, `id` v matematice) ke spojení obou testů v jednom termínu, a list jako termín. Zvažované a nepoužité: `dt_skor` (tatáž informace v procentech), volby škol `ss1_`–`ss5_` (převod se dělá proti všem řešitelům, ne proti uchazečům o obor, protože uchazeč 2027 se srovnává s celým ročníkem), body po úlohách (TAU umí jen celý test nebo skupiny úloh a skupiny se nepřevádějí). Od 28. 9. 2026 i testy víceletých gymnázií 2024 (`JPZ2024_CJL6`/`MA6` pro šestiletá, `CJL8`/`MA8` pro osmiletá; identifikátor vždy `id`); cílové rozdělení roku 2026 se dělí podle druhu testu, který uchazeč psal (z oborů na přihlášce). Náhradní termíny víceletých psalo 69–340 uchazečů, jsou označené jako nespolehlivé.

| Sloupec | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `id_ss` | identifikátor uchazeče napříč testy | spojení češtiny a matematiky | **ano** od 27. 9. 2026, 2024: spojení testů v termínu pro převod TAU (v matematice sloupec `id`) |
| `ss1_redizo` až `ss5_redizo`, `ss1_kkov` až `ss5_` | volby uchazeče | kam se hlásili | **ne** |
| `ss1_smo16` až `ss5_` | skupina maturitních oborů | srovnatelná skupina | **ano, jen ověřovací studie** (20. 11. 2026): `ss1_smo16 == GY4` vybírá uchazeče o čtyřletá gymnázia pro srovnání s ostatními (`scripts/studie-gpf-cermat-2024.py`); na webu **ne** |
| `ss1_kraj` až `ss5_` | kraj každé volby | hlásí se i mimo kraj | **ne** |
| `zkouska_zkratka` | který test a termín | liší se řádné termíny | **ano** jako list souboru (2024 nese termín v názvu listu): převod TAU po termínech |
| `dt_body` | body z testu | jak si uchazeči stáli | **ano** od 27. 9. 2026: pořadí pro převod výsledku cvičného testu TAU |
| `dt_uspesnost` | procento z maxima | totéž v procentech | **ne** |
| `k1.1` až `k16.x` | odpovědi na jednotlivé položky; u otevřených úloh 9 = vynechání | v čem uchazeči úlohu vynechávají | **ano, jen ověřovací studie** (20. 11. 2026): podíl kódu 9 po úlohách, na webu **ne** |
| `b1` až `b16.x` | body za jednotlivé úlohy | v čem byli uchazeči silní a slabí | **ano, jen ověřovací studie** (20. 11. 2026): podíl bodů po úlohách a po dovednostech GPF, na webu **ne** |

Ověřovací studie [Test z matematiky podle dovedností GPF](studie-gpf-cermat-2024.md) (testy M4-A a M4-B 2024) body po úlohách použila a ukázala, že smysl mají (vynechávání, srovnání dovedností). Do webu nejdou: rámec GPF pokrývá jen 12 z 35 dovedností. Zvážené a nepoužité: `dt_uspesnost` (totéž co `dt_body`), volby škol `ss*_redizo`/`ss*_kkov` a kraje (studie se neptá, kam se uchazeči hlásili). **Nový externí zdroj:** repozitář github.com/edu-ai-00/EDU-AI-asistent-EDIT (soubor `src/lib/gpf/gpf-matematika.json`, commit `b990286`), z něj se jen odkazuje, nic se do repozitáře nekopíruje. Rok 2025 mezi položkovými daty v `data/` není.

Podrobnost jednotlivých úloh rodiči nepomůže přímo, ale součty bodů po úlohách ano: jsou jediným zdrojem o tom, **v čem byli silní ti, kdo se na obor hlásili**.

Rozdělení výsledků všech uchazečů o obor tenhle soubor **není** jediný způsob, jak získat. Data uchazečů nesou `c_m_procentni_skor` u 75 % řádků, tedy u všech, kdo jednotnou zkoušku konali. Položková data proti nim přidávají tři věci: body po jednotlivých úlohách, oddělené termíny místo lepšího výsledku, a hrubé body místo procentního skóru.

### 2.4 Rejstřík škol MŠMT

Dvě podoby téhož. **JSON-LD snímky** (`data/msmt_rejstrik/rssz-*.jsonld`, čtvrtletní, v gitu ignorované kvůli velikosti) se používají na návaznost oborů mezi roky a na doplnění názvů oborů bez jednotné zkoušky. **CSV export** (`data/Rejstrik_skol/`) je jednorázový.

**Index názvů** `data/msmt_rejstrik/nazvy-oboru.json` (v gitu, asi 0,9 MB) vzniká skriptem `scripts/build-nazvy-oboru-rejstrik.py` ze snímku, který určuje registr (`msmt-rejstrik-snimky`, `zobrazeno.soubor`), a nese celý záznam `zobrazeno` z registru a otisk sha256 snímku. Obsahuje jen `redIzo` s názvem školy (`zkracenyNazev`, jinak `uplnyNazev`) a obcí sídla, a kódy a názvy oborů (`skolyAZarizeni[].obory[].kod`, `.nazev`). Od verze 1.12 nese i oddíl `identifikace`: u středních škol a konzervatoří (`skolyAZarizeni[].druh` C00, D00) `uplnyNazev`, `ico` a adresu sídla. Ten čte portál pro školy, aby ten, kdo uplatňuje kód, poznal, ke které škole se hlásí (`src/lib/portal-identifikace.ts`), a od #515 i pro název školy v portálu (nadpis profilu, přepínač škol, kritéria, titulky issue a zprávy; `getNazevSAdresou` v `src/lib/portal-skol.ts` přes `src/lib/rejstrik-nazev-skoly.ts`): ruční oprava → `uplny_nazev` → katalog s ulicí a obcí u školy mimo rejstřík. Index se čte jen na serveru. Stránka školy z oddílu `identifikace` doplňuje do zobrazené adresy orientační číslo (`src/lib/adresa-skoly.ts`): katalog nese adresu jen s číslem popisným, rejstřík i orientační, a doplní se jen při shodě ulice a čísla popisného (#396). Index dál čtou generátory souběžných přihlášek a kontextu přihlášek (`scripts/nazvy_oboru.py`), takže je má i datová linka v CI, kde snímky nejsou. Otisk snímku zapisuje do registru příkaz `stav-datovych-sad.py prepni` u každého lokálního souboru; generátor indexu odmítne snímek s jiným otiskem. Po každém přepnutí snímku, i po převzetí revize téhož čtvrtletí, se index musí přegenerovat; generátory index, jehož záznam `zobrazeno` včetně otisku neodpovídá registru, odmítnou.

Zajímavé sloupce JSON-LD, mimo adresu a názvy:

| Pole | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `redIzo`, `ico` | identifikátory | která právnická osoba to je | ano |
| `zrizovatele[]` | zřizovatel včetně IČO | kdo za školou stojí | ano, dohledání přes ARES |
| `typZrizovatele` | druh zřizovatele (kód 1–7) | veřejná, soukromá, nebo církevní škola | ano od 6. 10. 2026 jen u škol mimo katalog (etapa 3b, #244): 5 soukromá, 6 církevní, ostatní veřejná; převod ověřen na školách v katalogu |
| `zkracenyNazev`, `uplnyNazev`, `adresa.okres`, `adresa.cisloObvoduPrahy` | názvy, kód okresu a pražský obvod | jak se škola jmenuje a kde je | ano u škol mimo katalog (etapa 3b): název „zkrácený název, ulice“ jako v katalogu, okres podle kódu převedený přes školy v katalogu; úplný název i jinde (oddíl 4, past 7) |
| `skolyAZarizeni[]` s druhem H21, H22 | internát, domov mládeže a lůžková kapacita | kde může dítě bydlet | ano od 6. 10. 2026 v oddílu „Kde je“ stránky školy (název, obec, kapacita), u 438 škol |
| `reditel` | jméno a datum vzniku funkce | jak dlouho vede školu | **ne** |
| `platnostNaDobuNeurcitou` | časové omezení zápisu | hrozí zrušení školy | **ne** |
| `skolyAZarizeni[].obory[].kod`, `.nazev` | obory zapsané v rejstříku | co škola smí učit | ano |
| `skolyAZarizeni[].obory[].kapacita` | povolená kapacita oboru | kolik žáků smí mít | **ne**, používáme kapacitu z CERMATu |
| `skolyAZarizeni[].obory[].dobihajiciObor` | obor se dobíhá | **doběhl tenhle obor, nebo ho škola letos jen nevypsala** | **ne na webu**, jen v rešeršních skriptech; párovat vždy i na formu a délku, viz oddíl 3 |
| `skolyAZarizeni[].obory[].jazykOboru`, `.formaVzdelavani`, `.delkaVzdelavani` | parametry oboru | v jakém jazyce a jak dlouho | ano |
| `skolyAZarizeni[].mistaVyuky[]` | kde se skutečně učí | kam bude dítě dojíždět | částečně |
| `emaily` | kontakty | koho oslovit | **ne** |

CSV export navíc nese `WWW`, `Telefon`, `Email 1`, `Ředitel` a `ID datové schránky`. **`WWW` používáme od 13. 9. 2026** jako odkaz na kritéria přijetí na stránce oboru (`public/skoly_web.json`, `scripts/build-skoly-web.py`). Telefon a e-mail nezobrazujeme (e-mail slouží portálu pro školy), ředitele ne (osobní údaj bez vypovídací hodnoty).

### 2.5 Číselník AKKO

`data/AKKO-Kmenové obory vzdělání (KKOV 5místné).csv`, sloupce `id`, `kod`, `nazev`, `zkracenyNazev`, `specifikace`, `platnostOd`, `platnostDo`, `poznamka`. Dává skupinový název kmenového oboru, například `2368H` je Automechanik. Používáme okrajově; přesnější názvy oborů bere rejstřík.

Sloupce `platnostOd` a `platnostDo` by šly použít na upozornění, že obor končí. **Nepoužíváme.**

### 2.6 Česká školní inspekce, seznam inspekcí

`data/csi/inspections.csv` a snímky v `data/csi_snapshots/` s manifestem, který nese `source_download_url`, `sha256` a rozsah platnosti. Sloupce: `REDIZO`, `Jmeno`, `DatumOd`, `DatumDo`, `LinkIZ` (PDF zprávy), `PortalLink`. Všechny používáme, odvozený tvar je `public/csi_inspections.json` s polem `inspections[]`, `inspectionCount` a `lastInspectionDate`.

Otázka rodiče: **jak čerstvý je posudek na tuhle školu**. Datum poslední inspekce zobrazujeme, počet inspekcí ne.

### 2.7 Inspekční zprávy, extrakce

`data/inspection_extractions.json`, 849 škol. Strojová extrakce z PDF zpráv, u každé školy může být víc zpráv, každá nese `report_id`, rozsah inspekce a `model_id` použitého modelu.

| Pole v `parsed_output` | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `for_parents.strengths[]` | přednosti s doložením | co škola umí | ano |
| `for_parents.risks[]` | výtky s doložením | co jí vytýkají | ano |
| `for_parents.questions_for_open_day[]` | na co se zeptat | co mám zjistit sám | ano |
| `for_parents.who_school_fits` | komu škola sedne | je to škola pro moje dítě | ano |
| `for_parents.who_should_be_cautious` | kdo má být opatrný | není to pro nás past | ano |
| `for_parents.plain_czech_summary` | shrnutí bez žargonu | co si z toho odnést | ano |
| `hard_facts.maturita` | trend a čísla u maturity | jak to tu dopadá u maturity | **jen okrajově** |
| `hard_facts.absence` | absence včetně ročníků | chodí sem děti | **jen okrajově** |
| `hard_facts.support_services[]` | poradenství a podpora | pomůžou dítěti, když bude potřeba | **ne** |
| `school_profile.school_change_summary` | co se od minule změnilo | zlepšuje se škola | ano |

`hard_facts.maturita` je dnes jediný maturitní údaj, který o škole máme, dokud neproběhne import maturitních výsledků. Je to text ze zprávy, ne číslo, takže se nedá srovnávat mezi školami.

### 2.8 INSPIS, profily škol

`data/inspis_school_profiles.json`, 1 180 škol, 43 polí. Vyplněnost je nerovnoměrná a `completeness_pct` ji udává. **Všechna pole používáme**, ale dvě mají past:

- `dny_otevrenych_dveri` je volný text a u části škol obsahuje data z roku 2014. Bez kontroly roku se nesmí zobrazovat jako termín.
  **Od 19. 9. 2026 se tímhle polem ani `rocni_skolne` a `pripravne_kurzy` nepředvyplňuje formulář portálu pro školy.** Škola je v pilotu odklikla jako „potvrdit beze změny“ a z termínu z roku 2022 se stal údaj se značkou „Potvrdila škola“ pro přijímací řízení 2027 (issue #115). Zobrazují se jen jako věta vedle prázdného pole, bez ročníku — stáří hodnoty neznáme, 11. 2. 2026 je datum exportu. Podrobně [portál pro školy](portal-pro-skoly-2027.md), oddíl 3.4.
- `rocni_skolne` je nenulové jen u 212 z 1 180 škol; 694 škol má nulu a 274 nemá hodnotu vůbec. Chybějící hodnota neznamená nula.

**Sada zmizela, ale profil žije na portálu — pole přesto stárne.** Sada 70 z otevřených dat ČŠI zmizela, obnova padá od 10. 8. 2026 a registr drží období na 11. 2. 2026 (sada `csi-inspis`). Profil ale zůstal na `https://portal.csicr.cz/School/{REDIZO}` (sonda 20. 9. 2026: **60/60 stránek staženo bez přihlášení**), takže obnovitelnost sady se dá vrátit sběračem portálu. Čerstvost to ale nespraví: proti našemu snímku je `dny_otevrenych_dveri` shodné u **50 z 60** škol a na portálu nese rok 2026 jediná z 60. Pole je staré proto, že ho školy přestaly udržovat. Měření z 20. 9. 2026: `dny_otevrenych_dveri` je vyplněné u 998 z 1 180 škol, ale **704 z nich (71 %) nese ročník 2024 a starší nebo žádný** (2026: 57, 2025: 237, 2024: 162, 2023: 147, 2022 a starší: 231, bez letopočtu: 164). Proto stránka u těchto polí píše „Pro rok 2027 neověřeno“ (`src/components/ArchivedAdmissionText.tsx`). Náhradu mají přinést [profil v portálu školy](portal-pro-skoly-2027.md) a [novinky z webu školy](skolske-novinky-rss-2027.md); souvislosti v [překonaných rozhodnutích](prehodnoceni-rozhodnuti-rss-2027.md), P1.

V našem snímku jsou prázdná pole `pripravne_kurzy`, `vyuziti_internetu_ve_vyuce`, `pristup_k_pc` a `stipendium`. Dřívější vysvětlení „zdroj je nikdy nenaplnil“ **neplatí, opraveno 20. 9. 2026: zdroj je naplněné má a ztratil je až CSV export.** Sonda 60 profilů na InspIS PORTÁLu (`scripts/sonda-inspis-portal.py`, data `data/sondy/inspis-portal-20260920.json`):

| pole | vyplněno na portálu | v našem snímku |
|---|---:|---:|
| `pristup_k_pc` | 54/60 | 0/60 |
| `vyuziti_internetu_ve_vyuce` | 48/60 | 0/60 |
| `stipendium` | 32/60 | 0/60 |
| `pripravne_kurzy` | 19/60 | 0/60 |
| `rocni_skolne` (kontrola) | 45/60 | 44/60 — žádný zisk |

Portál nese i popisky, které snímek nezná vůbec, například „Počet přijatých studentů v aktuálním školním roce“ (6/60). Použít se smí až po zápisu do tohoto soupisu a do registru.

### 2.9 Dopravní data

`data/PID`, `data/GTFS_CR`, `data/GTFS_CZ`, `data/KOMPLET` (jízdní řády vlaků), `data/decoded_tt*`, odvozené `data/transit_graph.json` a `public/pid_stops_compact.json`. Standardní GTFS, sloupec po sloupci se nepopisuje; výklad je v [README ke konverzi](../scripts/README_GTFS_CONVERSION.md).

Otázka rodiče je jediná: **jak dlouho bude dítě dojíždět**. Odpovídáme na ni přes `src/app/api/dostupnost/route.ts`.

**Obnova dopravního grafu.** Graf `data/transit_graph.json` vzniká z GTFS CIS JŘ (`https://www.spojenka.cz/jrdata/jizdnirady-gtfs.zip`), který obsahuje i PID a MHD měst. Obnovuje ho [datová linka](datova-linka.md) (zpracovatel `doprava-gtfs`). Zdroj vychází denně, linka proto úlohu zakládá podle období jízdního řádu: jednou ročně, v týdnu po celostátní změně druhou neděli v prosinci. Po schválení otevře PR s novým grafem, sadu pak přepne `stav-datovych-sad.py prepni`. Obnovu uprostřed období vyžádá vlastník příkazem linky `zaloz doprava-gtfs` (nebo vstupem `zalozit` ručně spuštěného workflow). `robots.txt` serveru spojenka.cz zakazuje automatům `/jrdata/*.zip` (ověřeno 9. 10. 2026); vlastník stahování ze spojenka.cz i z webů chaps.cz 9. 10. 2026 výslovně povolil. Linka soubor stahuje jen jednou ročně nebo na pokyn vlastníka. `KOMPLET.ZIP` z chaps.cz (formát `.tt`) graf nahradit nemůže: převod z repozitáře jizdni-rady-czech-republic z něj 9. 10. 2026 dal 7 831 zastávek bez jediné souřadnice a linky sloučené po souborech (116 „linek“).

Graf bere jen spoje, které jedou v referenční pondělí (`calendar.txt` i výjimky v `calendar_dates.txt`). Do 9. 10. 2026 bral všechny služby s pondělkem v `calendar.txt` bez ohledu na období. Referenční pondělí musí být běžný školní den: skript odmítne státní svátky, letní, vánoční a podzimní prázdniny i únor až 21. března, kdy mají část okresů jarní prázdniny. Linka bere první školní pondělí nového jízdního řádu.

Zdroj obsahuje spoje jen na dobu, na kterou je dopravci zveřejnili, PID asi dva týdny dopředu. Před zápisem se proto nový graf porovná s grafem na webu: skript ho nepostaví, když stanic s odjezdy ubude pod 85 % celkem nebo pod 50 % v některém čtverci mapy 0,25° × 0,5° s aspoň 30 stanicemi (chybějící Praha nebo kraj). Hlídá i objem: spojů v ranním okně 6:30–9:00 musí zůstat aspoň 85 % (když je graf na webu uvádí) a nejvýš 30 % společných linek smí mít dvojnásobný interval. Metadata grafu nesou `reference_date`, `source_published` a `trips_in_window`.

**ID zastávek a zastávky škol.** Graf přebírá ID zastávek z `stops.txt` zdroje (u stanice `parent_station`). Spojenka.cz je mezi únorem a říjnem 2026 změnila z tvaru `CISJR:…|CRZ:…` na `S…`; kontrola pokrytí to nepozná, protože porovnává počty stanic podle mapy, ne ID. Na ID stojí `data/school_locations.json` (pole `stop_id`, `stop_name`, `distance_km`: nejbližší zastávka grafu k souřadnicím školy; souřadnice `lat`, `lon` a `method` jsou z geokódování adres v `scripts/geocode_schools.py`). Datová linka proto při obnově grafu spouští `scripts/prepocet_zastavek_skol.py` sama a přepočtený soubor předá v témže PR (#500); při ruční obnově grafu ho spusť ručně. Skript ke stávajícím souřadnicím škol najde nejbližší zastávku v novém grafu a nic znovu negeokóduje. ID zastávky se neukládá do adres stránek ani do prohlížeče, staré odkazy na Dostupnost tak změna ID nerozbije. Nápověda zastávek (`stop-suggest`) bere u stejně pojmenovaných zastávek kraj z předpon ID (`PID_ASW:`, `IDPK:` …); u ID bez předpony ukáže místo kraje souřadnice.

**Zastávky PID pro Prahu.** `public/pid_stops_compact.json` (název, obec, kód okresu, poloha a linky skupiny zastávek) čte `src/app/api/praha-dostupnost/route.ts`; na grafu nezávisí a linka ho neobnovuje. Obnova: stáhnout `https://data.pid.cz/stops/json/stops.json` do `data/PID/` a spustit `python3 scripts/build_pid_stops_compact.py` (#426).

### 2.10 Odvozené soubory v `public/`

| Soubor | Vzniká z | Skript | Poznámka |
|---|---|---|---|
| `schools_data.json` | CERMAT agregáty + data uchazečů | `build-catalogue-2026.py`, `enrich_schools_data.py` | katalog, ročníky 2024 až 2026 |
| `applications_2026.json` | CERMAT přihlášky 2026 | `import_cermat_2026_real.py`, obnova `refresh_cermat_data.py` | pole `pp` jsou priority; příznak `is_new` (a `is_new_2026` v `school_analysis.json`) má jen nabídka, jejíž obor (REDIZO + KKOV) nebyl v 1. kole předchozího roku. Doklad je úplný souhrn 1. kola, ne `schools_data.json`, který za 2024 a 2025 nemá nástavby; bez XLSX přepočet `refresh_cermat_data.py --oprav-novinky` z `druhe_kolo.json` (#257) |
| `cermat_results_2026.json` | CERMAT výsledky 2026 a 2025 | `refresh_cermat_data.py` | nese otisk zdroje |
| `kontext_prihlasek_{rok}.json` | data uchazečů, index názvů z rejstříku škol MŠMT | `build-kontext-prihlasek.py` | výsledek uchazečů o obor, obory výš a níž na přihlášce, odvozená hranice úspěšnosti; linka přepočítává s pásmy a souběhem; pole `mimo_prehled` nese název školy, obce a oboru u oborů, které katalog nevede (z `scripts/nazvy_oboru.py`, stejně jako souběžné přihlášky), a příznak kategorie bez jednotné zkoušky (C, E, H, J, P) |
| `skoly_web.json` | rejstřík CSV, `WWW` | `build-skoly-web.py` | odkaz na web školy |
| `souhrny_kolo1.json` | CERMAT souhrny 1. kola všech ročníků v `data/`, od 5. 10. 2026 ročníky 2024–2026 (test `tests/test_souhrny_kolo1.py` hlídá ročníky a otisky, ruční běh bez souboru 2024 by ho zahodil) | `build-souhrny-kolo1.py` | nabídky po ročnících; web čte zobrazený ročník a nejbližší starší, 2024 je podklad pro delší řady; párování ročníků (i podle mapy nabídek ročníku), rozdělení tlaku prvních voleb ve srovnatelných skupinách; doklad `docs/podklady/overeni-srovnani-rocniku.json` |
| `school_analysis.json` | starší zpracování | nedohledaný | obsahuje `obtiznost` bez doloženého výpočtu |
| `maturita_skoly.json` | CERMAT maturita, jaro, `redizo` a `redizo_smo16` | `build-maturita-skoly.py` přes datovou linku | společná část, čeština a matematika po letech od 2021; zařazení proti skupině oborů; meze zveřejnění jako kódy kvality; vzniká přes datovou linku od 14. 9. 2026 (PR #92), web ho čte na stránce školy |
| `soubeh_prihlasek_2025.json` | data uchazečů 2025 | `build-soubeh-prihlasek.py` | souběžné přihlášky; popis školy z katalogu přes `scripts/nazvy_oboru.py` — ročníky od nejnovějšího, uvnitř ročníku první v pořadí souboru (viz poznámka níže) |
| `pasma_prijeti_2025.json` | data uchazečů 2025 | `build-pasma-prijeti.py` | podíl přijatých podle bodového pásma a hranice |
| `okruhy_oboru_{rok}.json` | data uchazečů zobrazeného roku a dvou let před ním, index názvů z rejstříku, kontext a souběh přihlášek téhož roku | `build-okruhy-oboru.py` (výpočet ve `scripts/okruhy_oboru.py`) | okruhy oborů měst přehledu s ukotvením a souběžné přihlášky podle obce u každého oboru (issue #277, [návrh](navrh-shluky-oboru-2027.md)); žádný nový sloupec zdroje; zveřejněné počty se posuzují společně s počty z kontextu a souběhu, aby nešlo dopočítat skupinu pod 10 |
| `src/data/obory-bez-jpz-2026.json` (mimo `public/`) | CERMAT souhrny 1. kola 2026 a 2025, souhrn 2. kola 2026, rejstřík škol MŠMT (snímek 2026-06-30, druh zařízení H21 a H22) | `build-obory-bez-jpz.py` (issue #244) | nabídky bez jednotné zkoušky: 2 902 denních nezkrácených (H, E, C, J, umělecké M a L, P) a 72 nedenních nástaveb jako „kam dál“, protějšek 2025, 2. kolo, domovy mládeže. Od etapy 3a ho web čte na stránce učebního oboru a v oborech na stránce školy, jen u škol, které katalog vede, a jen když jeho `rok` je zobrazený ročník (`cermat-prihlasky`). Ukazatele (tlak a podíl prvních voleb, přihlášky na místo, podíl přijatých ze soutěžících, obtížnost přijetí slovy) počítá skript stejně jako souhrny; sloupce výsledků jednotné zkoušky (oddíl 2.1, 45–86) jsou u těchto nabídek prázdné a nepoužívají se. Od etapy 3b nese i pole `skoly`: identitu 677 škol s nabídkami bez JPZ z rejstříku (oddíl 2.4: `zkracenyNazev`, `uplnyNazev`, `adresa.*` včetně `cisloObvoduPrahy` a kódu `okres`, `kraj`, `typZrizovatele`); web ji používá u 221 škol, které katalog nevede. `reditel`, `emaily` a `zrizovatele` se nečtou. Od etapy E1 projektu #593 (28. 11. 2026, [návrh](navrh-nedenni-formy-2027.md)) nese i pole `nedenni`: ostatní nedenní nabídky 1. kola mimo nástavby (dálková, kombinovaná, distanční, večerní, i zkrácené; 181 nabídek), z nich vydaných 176 u škol, které mají na webu stránku (katalog, nebo škola z pole `skoly` s denní nabídkou bez zkoušky); 5 nabídek 4 škol bez stránky se jen spočítá v `souhrn.nedenni`. U každé jen obor, forma, délka, zkrácení, povinnost zkoušky, místa, přihlášky a přijatí v 1. kole a protějšek 2. kola (párování jako u 2. kola, klíč nese formu; 81 nabídek). Výsledkové sloupce a ukazatele odvozené z nich se u nedenních nabídek nepočítají (návrh, oddíl 4). Web pole zatím nečte (oddíl na stránce školy je etapa E2) |
| `csi_inspections.json` | seznam ČŠI | `process-csi-data.js` | |
| `navaznost_notes.json` | rešerše návaznosti | `build-navaznost-notes.py` | ruční poznámky v `school_notes.json` mají přednost |
| `offer_mapping_2026.json` | párování nabídek | `build-offer-mapping-2026.py` | nabídka 2026 → loňský klíč katalogu; kromě heuristik přebírá ručně ověřené páry z `docs/podklady/overene-pary-nabidek-2026.csv` (sloupce `id_2026`, `katalog_id`, `doklad`); čte ji katalog 2026, souhrny 1. kola i hledání souhrnu na stránce |
| `cohort_meta.json` | normalizace kohort | ruční | |
| `pro-novinare/*.csv`, `*.xlsx`, `souhrn.json`, `prijimacky-na-skolu-data.zip` | souhrny 1. a 2. kola CERMAT (XLSX ověřené otiskem proti registru), data uchazečů 1. kola, `applications_2026.json`, `souhrny_kolo1.json`, `druhe_kolo.json`, `kriteria_prijeti_{rok}.json`, snímek veletrhů, index názvů z rejstříku, harmonogram MŠMT | `build-pro-novinare.py --vstupy ADRESAR` | balíčky ke stažení na `/pro-novinare` ([návrh](navrh-pro-novinare-2027.md)); roky z registru; ukazatele ve slovníku oddíl 6b. Nový sloupec zdroje jen jeden: oficiální minimum přijatých (oddíl 2.1, sloupec 72). Konzervatoře se berou z indexu názvů rejstříku podle kódů oborů 82-44-P až 82-47-P, kraj podle obce ze souhrnu 1. kola |

**Který záznam katalogu popisuje obor.** Klíč `REDIZO_KKOV` nenese zaměření, takže ho může nést několik nabídek téže školy, a ty se mohou lišit názvem, obcí i oborem: PORG má pod jedním klíčem osmileté gymnázium v Praze, Brně i Ostravě. V katalogu 2026 je takových klíčů **43**, v ročnících 2024 a 2025 po jednom.

`scripts/nazvy_oboru.py` proto vybírá stejně jako `nazvyOboru()` na webu: nejdřív **nejnovější ročník**, který klíč vede, od zobrazeného podle registru (`cermat-vysledky`) ke starším, takže ročník naimportovaný před přepnutím se nečte, a mezi nabídkami téhož ročníku **první v pořadí souboru**. Obě strany tak dávají identický popis — ověřeno na 2 841 klíčích, které souběh používá a katalog vede, s nulovým rozdílem. Zbylých 2 593 klíčů ze souběhu katalog nevede, takže je nemá ani katalogová mapa `nazvyOboru()` a srovnávat není co. Stránka oboru u nich popis má — bere ho z pole `mimo_prehled` v kontextu přihlášek, kam jde z indexu rejstříku. Do září 2026 se pravidla lišila: Python bral starší ročník, takže popis školy zněl v souběhu jinak než na stránce oboru.

Vybírat mezi nabídkami téhož ročníku abecedně podle `id` bylo zvažováno a **zavrženo**: u PORG by vyhrálo Brno jen proto, že jeho `id` je bez diakritiky, a obec by se proti dosavadnímu stavu změnila bez jakéhokoli dokladu, že je nová správnější. Nejednoznačnost se místo toho **hlásí** při každém běhu generátoru (počítají se dvojice ročník a klíč, tedy 43 klíčů roku 2026 a po jednom z let 2024 a 2025); rozhodnout ji z dat nejde, musela by odpovědět škola nebo rejstřík, která nabídka klíč zastupuje. Pořadí v souboru není záruka stability napříč přegenerováním katalogu — je to jen shoda s tím, co ukazuje stránka oboru.

Přechod na nejnovější ročník změnil popis u **36 klíčů, tedy 32 škol**: 30 dostalo delší název, nejčastěji o číslo popisné, **žádný se nezkrátil**, a 6 má jinou obec. U obcí to **není jednosměrné zlepšení** — Soukromá obchodní akademie Opava má místo Ostravy Opavu, ale MŠ Montessori Beroun má místo Berouna Králův Dvůr. Který zápis je správný, z katalogu nepoznáme. Rozpad, metoda výpočtu a všechny případy jsou v [dokladu](podklady/dopad-precedence-nazvu-2026-09-18.md).

### 2.11 CERMAT, maturitní výsledky

Ověřeno na `MZ2026j_SC_skolobory.xlsx`, 13. 9. 2026: 2 199 369 bajtů, kontrolní součet sha256 `6a814e0a…`, shodný s auditem. Listy `2026` a `vysvetlivky`, dvě řádky hlavičky, 98 sloupců, 3 739 řádků. **Stažený v repozitáři není.**

Soubor obsahuje osm úrovní agregace ve sloupci `TŘÍDĚNÍ`:

| Třídění | Řádků | K čemu |
|---|---|---|
| `total` | 1 | celostátní referenční hodnota |
| `typ_skoly`, `smo16` | 5 a 16 | referenční rozdělení pro srovnatelnou skupinu |
| `kraj`, `kraj_typ_skoly`, `kraj_smo16` | 14, 70 a 222 | krajské srovnání |
| `redizo` | 1 112 | škola jako celek |
| `redizo_smo16` | 2 297 | **škola a skupina oborů, nejjemnější úroveň** |

Prvních 13 sloupců je identifikace: `id_row`, `TŘÍDĚNÍ`, `ROK`, `REDIZO`, `NÁZEV ŠKOLY`, `ADRESA ŠKOLY`, `TYP ŠKOLY`, `SMO16`, `KRAJ` a jejich názvy. U agregátních řádků je v `REDIZO` písmeno `x`.

Zbylých 85 sloupců je osm bloků se stejnou stavbou: společná část celkem, čeština, matematika, angličtina, němčina, ruština, francouzština, španělština.

Sloupec `NEÚČAST (%)` a `HRUBÁ NEÚSPĚŠNOST (%)` jsou **jen v bloku společné části**; předmětové bloky je nemají. Naopak `PODÍL VOLBY PŘEDMĚTU (%)` je jen u druhé povinné zkoušky, tedy ne u češtiny ani u společné části.

| Sloupec v bloku | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `PŘIHLÁŠENI`, `KONALI`, `NEKONALI` | velikost populace | z kolika lidí to je | **ano**, jmenovatel u každého podílu; z `USPĚLI / KONALI` se od 17. 10. 2026 počítá *Úspěšnost maturity z konajících* (issue #375) |
| `USPĚLI`, `NEUSPĚLI` | počty | kolik jich maturitu udělalo | **ano** |
| `PODÍL ÚSPĚŠNÝCH (%)` | úspěšní z přihlášených | jaká je šance maturitu udělat | **ano**, hlavní číslo oddílu „Jak si škola vede“ |
| `ČISTÁ NEÚSPĚŠNOST (%)` | neuspěli z konajících | kolik jich u zkoušky propadlo | **ne** jako sloupec, kontrakt pro ni nemá pole; její doplněk do sta, *Úspěšnost maturity z konajících*, se od 17. 10. 2026 počítá z počtů `USPĚLI / KONALI` (issue #375), aby nebylo nutné měnit generátor a přegenerovat data |
| `HRUBÁ NEÚSPĚŠNOST (%)` | neuspěli nebo nekonali z přihlášených | kolik jich maturitu nedokončilo | **ano** do dat, na stránce zatím ne |
| `NEÚČAST (%)` | nekonali z přihlášených | kolik jich k maturitě vůbec nešlo | **ano od 18. 9. 2026**, sloupec „ke zkoušce nešlo“ v tabulce po letech |
| `PRŮMĚRNÝ % SKÓR` | průměr z didaktického testu | jak dobře tu píší testy | **ano**, čeština a matematika; veličina celého srovnání s podobnými školami |
| `SMĚRODATNÁ ODCHYLKA % SKÓRU` | rozptyl výsledků | táhne škola všechny, nebo jen špičku | **ano jen k výpočtu** zařazení, na stránce se nezobrazuje |
| `PRŮMĚRNÉ PERCENTILOVÉ UMÍSTĚNÍ` | umístění proti celé zemi | jak si stojí proti ostatním | **ano**, „v celé zemi lépe než 84 ze 100 maturantů“ |
| `PODÍL VOLBY PŘEDMĚTU (%)` | u druhé povinné zkoušky | volí se tu matematika, nebo jazyk | **ano**, vždy ve dvojici s percentilem z matematiky |
| cizí jazyky (5 bloků) | angličtina, němčina, ruština, francouzština, španělština | jak se tu učí jazyky | **ne**, malé skupiny a samovýběr |

Do 18. 9. 2026 měla tahle tabulka u všech sloupců „ne“, přestože se maturita zpracovává od 14. 9. 2026. Byl to pozůstatek stavu před implementací; oddíl 3 mezitím říkal opak.

Rozdíl mezi čistou a hrubou neúspěšností je zásadní a list `vysvetlivky` ho definuje. Čistá počítá z konajících, hrubá z přihlášených a započítává i ty, kdo ke zkoušce nešli. Škola může mít výbornou čistou neúspěšnost proto, že slabé žáky ke zkoušce nepustí.

**Mapa sloupců je ověřená proti listu `vysvetlivky`** (18. 9. 2026, `scripts/overeni-sloupcu-maturity.py`, doklad `docs/podklady/overeni-sloupcu-maturity.json`). Ověření se opakuje po každém novém ročníku a nekontroluje jen názvy: dopočítává podíly z počtů, takže by odhalilo i sloupec, který se jmenuje správně a nese něco jiného. Všechny čtyři dopočty sedí do posledního místa ve všech řádcích ročníků 2021 až 2026 a **schéma je ve všech šesti ročnících totožné** (98 sloupců, 8 bloků, stejné názvy). Duplicitní klíč `třídění + REDIZO + SMO16` se v žádném ročníku nevyskytuje; kontrolu na něj má od téhož data i `build-maturita-skoly.py`.

**Stav po podzimním období (`MZ{rok}jap_SC_skolobory.xlsx`, sada `cermat-maturita-podzim`, od 13. 11. 2026, #584).** Ověřeno na `MZ2026jap_SC_skolobory.xlsx` 13. 11. 2026: 2 153 157 bajtů, sha256 `acaf03b5…`, shodný s ověřením v #370. Listy `2026` a `vysvetlivky`, stejná hlavička a stejné bloky jako jarní soubor, první řádek hlavičky „VÝSLEDKY PO PODZIMNÍM ZKUŠEBNÍM OBDOBÍ“. Je to kumulativní stav po jaru i podzimu, ne samostatný podzimní termín. Používáme **jen blok společné části** (`PŘIHLÁŠENI`, `KONALI`, `USPĚLI`, `NEUSPĚLI`, `NEKONALI`, `PODÍL ÚSPĚŠNÝCH (%)`, `HRUBÁ NEÚSPĚŠNOST (%)`, `NEÚČAST (%)`) do klíče `stav_po_podzimu` v `public/maturita_skoly.json`, ukazatel *Stav maturity po podzimním období*. **Nepoužíváme** předmětové bloky (čeština, matematika, cizí jazyky): po podzimu se skór a percentil míchají z obou termínů a srovnání s podobnými školami stojí na jaru; `ČISTÁ NEÚSPĚŠNOST (%)` ze stejného důvodu jako u jara.

**Napojení na náš katalog je přímé.** Kódy `SMO16` jsou tytéž, jaké nese sloupec `SKUPINA OBORŮ (16)` v agregátech JPZ: GY8, GY6, GY4, LYC, ST1, ST2, SEK, SHP, SHU, SZE, SZD, SUM, UTE, UOS, NTE, NOS. Zkouška napojení z 13. 9. 2026 dopadla takto:

| Výsledek | Nabídek 2026 |
|---|---|
| Spárováno na úrovni škola a skupina oborů | 2 782 |
| Jen agregát za celou školu | 240 |
| Škola v maturitních datech není | 69 |

Pro 2 782 z 3 091 nabídek tedy existuje maturitní výsledek na úrovni, kterou lze u oboru poctivě zobrazit. Návrh zpracování, deset přejímacích podmínek a rozbor rizik jsou v [maturitní výsledky a kvalita školy](maturitni-vysledky-a-kvalita-skoly-2027.md); slovník vede názvy polí jako kontrakt v oddílu 5.

**Co tenhle zdroj neumí:** týká se jen společné části, tedy didaktických testů. Neobsahuje profilovou část, obhajoby, praktické zkoušky ani uplatnění absolventů. `SMO16` není `KKOV`, takže u školy s více obory v jedné skupině je výsledek společný. A vysoký výsledek může být důsledkem toho, koho škola přijala, ne toho, jak učí.

### 2.12 CERMAT, školní agregáty JPZ 2017–2023

Sedm souborů `JPZ{rok}_skoly-skolobory_vysledky.xlsx`, 18 až 24 sloupců, zhruba 3 300 řádků ročně, kolem 1 070 škol. **Stažené v repozitáři nejsou.** Adresy a kontrolní součty jsou v [podkladu oponentury](podklady/oponentura-2027-r1.json).

Sloupce: identifikace školy a oborové skupiny, `ROČNÍK`, adresa, kraj, zřizovatel, a pak dvakrát blok `PŘIHLÁŠENI`, `KONALI`, `NEKONALI`, `PRŮMĚRNÉ PERCENTILOVÉ UMÍSTĚNÍ`, `SMĚRODATNÁ ODCHYLKA` zvlášť pro češtinu a matematiku.

Otázka rodiče: **jak dlouho už je tahle škola žádaná**. Je to jediný zdroj, ze kterého jde sestavit řadu vstupní úrovně školy delší než dva roky. Schéma se mezi ročníky mění, takže se musí adaptovat a ověřit zvlášť.

Nepoužíváme.

### 2.13 Harmonogram přijímacího řízení MŠMT

`src/data/admissions-2027.json`, ruční opis termínů z metodiky MŠMT. Pole `checkedAt` nese datum ověření, `source` a `jpzSource` adresy, ze kterých se termíny opsaly. Tři skupiny (`stredni-skoly`, `konzervatore`, `jpz`) a 20 událostí.

| Pole události | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `id` | identifikátor události, například `ss-kriteria` | žádná, technické | ano, stránka podle něj vybírá termín |
| `start`, `end` | rozsah termínu | do kdy to musím stihnout | ano |
| `date` | termín slovy, například „15.–31. ledna“ | tamtéž | ano |
| `title` | název události | co se v ten den děje | ano |
| `note` | doporučení k události | co mám udělat | ano, na stránce přijímaček |

Používá ho stránka [přijímačky 2027](../src/app/prijimacky-2027/page.tsx) a od 17. 9. 2026 i **hlavní stránka**: z události `ss-kriteria` bere termín, kdy školy zveřejní kritéria přijetí a s nimi nabídku oborů. Rok, ze kterého web ukazuje obory a místa, bere z registru (sada `cermat-prihlasky`), ne z tohoto souboru.

V registru je jako sada `msmt-harmonogram`, období 2027, obnova nejpozději do 30. 9. 2027. Termíny se opisují ručně z harmonogramu a ze sdělení o termínech na webu MŠMT; adresy obou souborů nesou ročník i měsíc vydání, takže se při novém přijímacím řízení mění celé a dotazem HEAD na starou adresu se nová data nepoznají. Kontrola proto hlídá termín obnovy, ne zdroj.

Soubor nese rok v názvu: nový ročník znamená nový soubor a přepnutí období v registru.

**Blok `pravidla`** (od 29. 9. 2026, návrh simulátoru oddíl 4): `prihlasek_bezne` a `prihlasek_talentove` (počet přihlášek v 1. kole na obory bez talentové a s talentovou zkouškou, dnes 3 a 2 podle školského zákona, § 60b), `rok_pravidel` (ročník, podle kterého je počet opsán), `overeno_pro_rizeni` (false, dokud se počet neověří v metodice pro nové řízení; text pak říká „podle pravidel {rok_pravidel}“), `zdroj`, `checkedAt`, `poznamka`. Otázka rodiče: kolik oborů se vejde na přihlášku. Používá ho Simulátor přijímaček (kontrola seznamu oblíbených); počet se nepíše do kódu.


### 2.13a Kritéria přijetí konzervatoří, odkazy a přepis (#504)

`src/data/kriteria-konzervatori-2027.json`: u každé konzervatoře z rejstříku (`public/pro-novinare/konzervatore-skoly.csv`) odkaz na stránku nebo dokument, kde škola vyhlašuje kritéria přijetí pro nejbližší školní rok. Odkazy ověřuje AI ručně na webu školy (rozhoduje letopočet školního roku ve vyhlášení, ne odpověď serveru), DiPSy je k datu ověření pro konzervatoře neměla. Ukazuje je stránka `/prijimacky-2027` v oddílu konzervatoří.

| Pole | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `skolniRok`, `checkedAt` | školní rok, pro který kritéria platí, a datum ověření odkazů | platí ten dokument pro můj ročník? | ano, v nadpisu a patě seznamu |
| `redizo`, `nazev`, `obec` | identita školy (krátký název) | o kterou školu jde? | ano |
| `obory` | obory, ke kterým škola kritéria pro ten rok zveřejnila (Hudba, Zpěv, Tanec, Současný tanec, Hudebně dramatické umění) | má škola kritéria pro můj obor? | ano |
| `url` | stránka nebo dokument školy; `null`, když se kritéria nenašla | kde si kritéria přečtu? | ano |
| `poznamka` | výhrada (starší kritéria ve vyhlášení, odkaz jen na úvodní stránku, nefunkční web) | můžu dokumentu věřit? | ano |

| `kriteria[]` | přepis kritérií po oborech (etapy 2 a 3 #504, 13. 11. 2026): `obor`, `zdroj` (dokument pro obor, `null` = dokument v `url`), `casti[]` (`nazev`, `maxBody`, `minimum` slovy), `podminka` (kdy uchazeč talentovou zkoušku splnil), `poradi` (jak škola řadí a rozhoduje při shodě, `null`, když to dokument neuvádí) | z čeho se zkouška skládá, kolik bodů potřebuju a co rozhoduje o pořadí? | ano, rozbalovací blok u školy; body jsou ukazatel *Body talentové zkoušky konzervatoře* |
| `kriteriaPoznamka` | proč škola přepis nemá (dokument bez kritérií, výhrada vytěžování dat, robots.txt) | proč tu chybí podrobnosti? | ano |
| `prepis` | postup, model a datum přepisu a kontroly | jak čerstvé a spolehlivé to je? | datum kontroly v patě seznamu |

Přepis vzniká skriptem `scripts/kriteria-konzervatori-prepis.py` z textu stránek a PDF škol (stažených ručně podle ohlášení v issue) do zjednodušeného schématu: konzervatoře mají jen talentovou zkoušku, schéma `dipsy-kriteria-hromadny-prepis.py` s podílem jednotné zkoušky se pro ně nehodí. Každý údaj AI zkontrolovala proti dokumentu školy a chyby modelu opravila; do souboru jde jen zkontrolovaný zápis. Zamítnuto: přílohy přihlášky, lékařské a foniatrické posudky, úpravy pro uchazeče se speciálními vzdělávacími potřebami a cizince (model je vypisuje, ale k výběru školy nepomáhají a liší se po zaměřeních), termíny zkoušek (ukazuje je kalendář nad seznamem obecně a dokument školy přesně). Sada `dipsy-kriteria` zůstává do únorové etapy #181 beze změny (mandát #504).

### 2.14 RSS/Atom feedy školních webů

Jediný zdroj, který si projekt **odebírá průběžně a automaticky**: novinky, které školy samy vydávají na svém webu. Registr zdrojů je `public/skoly_feedy.json` (auditní export sondy `data/sondy/rss-webu-skol-20260919.json`), sklízeč je `scripts/sklizec-novinek.py`, pravidla klasifikace `scripts/novinky_klasifikace.py`, zápis do databáze `scripts/skolni-novinky-zapis.mjs`. Návrh: [školní novinky z RSS](skolske-novinky-rss-2027.md).

Pokrytí: **533 z 1 093 škol = 48,8 %**, což je 50,5 % přihlášek 1. kola 2026. Zbytek škol tímto zdrojem pokrytý není a obslouží ho až pozdější kroky (`sitemap.xml` jako spouštěč, čtení výpisu aktualit).

| Pole položky | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `title` | titulek článku | co škola oznámila | ano, zobrazuje se doslova |
| `link` | adresa článku | kde si to přečtu celé | ano, jediné, kam karta vede |
| `pubDate` / `published` | datum vydání | je to aktuální | ano, řadí a určuje platnost |
| `guid` / `id` | identifikátor v rozsahu zdroje | žádná, technické | ano, identita položky proti duplicitám |
| `description` / `summary` | perex | z čeho se pozná téma a termín | ano, ale **jen ke klasifikaci** – nezobrazuje se (je to autorský text školy, viz níže) |
| `category` | rubrika článku | žádná přímo | ano, vstup klasifikace |
| `content:encoded` / `content` | plný text článku | — | **ne**, viz níže |
| *stránka článku* (stahuje se z `link`) | plný text článku na webu školy | kdy se ta akce koná | ano, **jen ke čtení**, a jen když v titulku ani perexu žádné datum není; nezobrazuje se, viz níže |
| `author`, `dc:creator` | autor | žádná | ne |
| `comments`, `slash:comments` | diskuse | žádná | ne |
| `enclosure`, `media:*` | obrázek či příloha | — | ne, cizí obsah bychom hostovali |

**Co z položky nebereme a proč:**

- **plný text článku** (`content:encoded` i text stažené stránky) – je to autorské dílo školy. Přebíráme titulek, odkaz a datum; kdo chce víc, jde na web školy. Perex a text článku se **čtou**, aby se z nich daly přečíst termíny akce, ale nikde se nereprodukují: na kartě stojí věta složená naším kódem ze šablony („Škola pořádá dny otevřených dveří 9. 12. 2026 a 7. 1. 2027.“), ne souvětí školy;
- **autor** – u školních novinek to bývá jméno konkrétního zaměstnance; rodiči nic neříká a zveřejňovat ho nemusíme;
- **obrázky a přílohy** – hostovali bychom cizí obsah bez souhlasu a bez záruky, že nezmizí;
- **feedy komentářů** (`…/comments/feed/`) – nejsou to novinky školy.

**Sklízeč se od 20. 9. 2026 představuje hlavičkou běžného prohlížeče**, ne jako `PrijimackyNaSkoluBot`. Pět zdrojů na botí hlavičku odpovídalo `HTTP 403`; že za to mohla hlavička, ale **doloženo není** – z české sítě vrací `200` i botí hlavička. Rozbor jedenácti trvale nefunkčních zdrojů (pět různých příčin, od odchozí adresy přes feed komentářů v registru po proof-of-work bránu) je v návrhu, oddíl 3.3. Co se sklidilo a co se z toho odvodilo, je vidět v administraci na `/admin/skolni-novinky`; rozhodnutí a inventura nepoužitých polí jsou v [návrhu](skolske-novinky-rss-2027.md), oddíl 3.7a.

**Stránka článku se stahuje jen u pozvánky bez data v tom, co dal feed.** Feedy nesou plný text jen asi u třetiny škol; u zbytku je v perexu upoutávka a termín leží až v článku. Stahuje se proto adresně: z 300 živých feedů (21. 9. 2026) prošlo na rozbor 23 položek a stránka se stáhla u devíti. Respektuje se `robots.txt` a stránka se čte jednou; text se nikam neukládá, uloží se jen jeho otisk, nalezené termíny a složená věta. Zisk je změřený: **věta s termínem u 11 z 23 pozvánek (48 %), z toho 4 až ze staženého článku**; bez stahování jich je 7 (30 %).

Z položky se počítají údaje zapsané ve [slovníku ukazatelů](slovnik-ukazatelu.md): třída zprávy, jistota, stav sdělení, důležitost zprávy a termíny v roli akce. **Termín akce se od 21. 9. 2026 zobrazuje** jako věta na kartě, ale jen tam, kde je doložený: kód najde data, [rozhodovací model](skolske-novinky-rss-2027.md) odpoví, co každé z nich v článku znamená, a větu složí kód ze šablony. Kde odpověď nevyjde, karta mlčí a vede na článek školy jako dosud (rozhodnutí 21. 9. 2026 nahrazuje rozhodnutí z 20. 9. 2026; návrh oddíl 3.5). **Zmizení položky z feedu není zrušení události** – feedy jsou kluzné okno (medián 10 položek), takže se nic nemaže.

Sada zatím **není v registru stavu datových sad**: registr vede období, které se zobrazuje, a tenhle zdroj žádné období nemá – nese průběžné zprávy s vlastním datem vydání a vlastní platností podle druhu zprávy. Zapíše se do něj, až na něm bude stát ukazatel vázaný na přijímací ročník.

**Výpis aktualit a sitemap u škol bez kanálu novinek (sonda 1. 10. 2026).** U 450 škol bez feedu se živým webem: stránku aktualit najdeme z titulky u 370, obecná čtečka z ní přečte titulek, odkaz a datum položek u 283 (čerstvou zprávu za 30 dní u 230); sitemap má 232 webů, adresy článků 95, čerstvé `lastmod` 48 a samostatně přidá čerstvou zprávu jen 8 školám. Z výpisu se bere titulek, odkaz a datum, nic víc (perex ani text zprávy ne, ze stejného důvodu jako u feedu). Rozbor: [sonda mimo RSS](sonda-mimo-rss-2026.md).

**Výpis aktualit ve sklizni (od 1. 10. 2026).** Registr `public/skoly_vypisy.json` (`scripts/build-skoly-vypisy.py` ze sond `data/sondy/mimo-rss-20261001.json` a `mimo-rss-tinyfish-20261001.json`) vede 334 škol bez kanálu: 275 se stahuje přímo (`skola_feed.typ = 'html'`), 59 webů, které přímo neodpovídají (WEDOS.protection, HTTP 401), přes službu TinyFish Fetch (`typ = 'tinyfish'`, zdarma, klíč `TINYFISH_API_KEY`). Vyřazené: výpisy pod tři položky a výpisy, jejichž nejnovější položka je starší než rok, a zdroje vyřazené ručně rozhodnutím vlastníka (`VYRAZENE`, #557: 600013260). Kanál novinek má vždy přednost. Čtečka je jediná, `scripts/novinky_vypis.py`, sdílená sklízečem i sondami. Položky jdou stejnou klasifikací a publikačním rozhodnutím jako zprávy z feedu, perex je prázdný. Zkušební běh: 335/335 zdrojů, 3 055 položek, 284 škol se zprávou za 30 dní. **Na stránce školy se zobrazují od 1. 10. 2026** (rozhodnutí zadavatele, vypínač `ZOBRAZIT_VYPISY` v `src/lib/skolni-novinky.ts`), vždy s označením „z výpisu aktualit na webu školy“, datem čtení a výhradou, že titulek a datum mohou být přečtené chybně (API vrací příznak `zVypisu`).

| Pole z výpisu | Obsah | Používáme |
|---|---|---|
| text odkazu nebo nadpis bloku | titulek zprávy | ano, jako titulek položky |
| `href` odkazu v bloku | adresa článku | ano; identitou položky je adresa článku. Bez odkazu na článek je odkazem stránka výpisu a identitou adresa výpisu s otiskem titulku. Identita nezávisí na sousedních položkách, aby se zpráva při posunu výpisu nezdvojila |
| datum v bloku | datum vydání | ano; data bez roku dostanou nejbližší minulý rok |
| perex, text bloku | autorský text | **ne**, ani ke klasifikaci (nedá se spolehlivě oddělit od sousedních zpráv) |
| obrázky, autor, rubrika | — | ne, ze stejných důvodů jako u feedu |

### 2.15 Veletrhy a přehlídky středních škol

`docs/prijimacky-veletrhy-poradatele-2026.xlsx`, vlastní rešerše, list `Poradatele`, 25 řádků × 15 sloupců. Rozepsáno do `src/data/veletrhy-2027.json` na 95 jednotlivých akcí; část z nich přibyla dohledáním přímo na webech pořadatelů 22. 9. 2026 a 48 dalších rešerší 24. 9. 2026 (Exa po krajích a Parallel FindAll, každý termín otevřen a ověřen na stránce). Druhý list `Top8_tyden` je pracovní pořadník pro obesílání pořadatelů, ne datový zdroj.

**Jeden řádek zdroje je organizace, ne akce.** Krajská hospodářská komora Střední Čechy je jeden řádek, ale v buňce `terminy_2026` nese čtyři města a čtyři data. Stránka, která má umět „ukaž mi, co je u nás“, potřebuje zrnitost jedna akce = jedno město + jeden termín, proto se textové buňky rozepisují ručně.

| Sloupec | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `organizace` | kdo akci pořádá | kdo za akci ručí | ano, jako `poradatel` |
| `typ_poradatele` | KHK, kraj, MAS, výstaviště, soukromý agregátor, jiné | žádná | ne, rodiči nic neříká; slouží k rozlišení katalogů od pořadatelů |
| `akce` | název akce, někdy více akcí v jednom řetězci | jak se akce jmenuje | ano, po rozpisu na jednotlivé akce |
| `kraje` | kraj konání, u agregátorů „celá ČR“ | koná se to u nás | ano, převedeno na `krajKod` (NUTS) |
| `terminy_2026` | volný text: data, města, poznámky „2026 TBD“ i loňské termíny | kdy to je | ano, ale jen tam, kde je termín potvrzený — viz past níže |
| `misto` | adresa nebo popis místa konání | kam mám přijet | ano |
| `kontaktni_osoba` | jméno kontaktní osoby u pořadatele | žádná | ne na web, viz poznámka pod tabulkou |
| `email` | kontaktní e-mail pořadatele | žádná | ne, na web nepatří; slouží obesílání |
| `telefon` | telefon pořadatele | žádná | ne, tamtéž |
| `web` | adresa stránky akce nebo pořadatele | kde zjistím podrobnosti | ano, jako `url` |
| `priorita` | 1 až 4, koho oslovit dřív | žádná | ne — je to pořadník pro obesílání, ne hodnocení akce; na webu by se spletl s řazením |
| `nabidka_spoluprace` | text nabídky partnerství | žádná | ne, interní |
| `poznamka` | IČ, datovka, doplňky ke kontaktům | žádná | ne, interní |
| `zdroj` | odkud se údaj ověřil | žádná, ale nese důvěryhodnost | ano, jako `zdrojOvereni` |
| `overeno` | ano/ne, zda je ověřený **pořadatel** | žádná | ano, ale nestačí — viz past níže |

**Kontakty v tomto sešitu jsou v repozitáři vědomě.** Sloupce `kontaktni_osoba`, `email` a `telefon` nesou 15 jmen, 13 adres a 13 telefonů; list `Top8_tyden` je opakuje. Na web se nedostanou — stránka veletrhu ukazuje jen název pořadatele a odkaz — ale v sešitu zůstávají, protože jde o **pracovní kontakty publikované na oficiálních webech** krajských úřadů, hospodářských komor a škol (komora-khk.cz, vybiramstredni.cz, isste.cz a další). Rozhodl o tom zadavatel jako správce údajů při oponentuře 22. 9. 2026.

Pravidlo „kontakty na web nepatří“ z verze 1.13 tím není zrušeno, ale zúženo: týká se **zobrazení na stránce**, ne zdrojového sešitu. Dohledané kontakty, které jsou podrobnější a zahrnují i přímé mobily, leží mimo repozitář v `data/veletrhy/poradatele-kontakty.json` (v `.gitignore`).

**Past: ověřenost pořadatele a ověřenost termínu jsou dvě různé věci.** Sloupec `overeno` má `ano` u 14 řádků, ale znamená „ověřili jsme, že tuhle akci tato organizace pořádá“, ne „tohle datum platí“. Královéhradecká komora má `overeno = ano` a v termínech „2026 TBD (2025: Trutnov 10.–11. 10.; …)“. Odvozený soubor proto nese vlastní příznak `terminPotvrzen` a **zobrazuje se jen akce, která ho má**. Z 99 záznamů jich je 97; zbylých 2 nese pole `cekaNa` s důvodem.

**Pokrytí není úplné a netvrdí se, že je.** Po rešerši 24. 9. 2026 má rozpis 95 záznamů, z toho 77 zobrazitelných, a **všech čtrnáct krajů** aspoň jednu zobrazitelnou akci. Mezery zůstávají tam, kde pořadatel letošní termín ještě nezveřejnil (Ústí nad Labem, Louny, Pelhřimov, Klatovy a další, všechny vedené jako čekající s loňským termínem v `cekaNa`). Revize 15. 10. 2026 přidala 3 akce (Velké Meziříčí, OC Futurum Ostrava, Bystřice pod Hostýnem) a potvrdila 11 čekajících: 4 u pořadatele (Domažlice, Klatovy, Břeclavský fortel, Svitavy) a 7 jen podle agregátorů smartee.cz a atlasskolstvi.cz s příznakem `zdrojJenAgregator` (Ústí nad Labem, Louny, Pelhřimov, Havířov, Orlová, Kopřivnice, Bruntál); čekat zůstává Veselí nad Moravou a proběhlá Česká Třebová. Stránka to říká výslovně a nabízí formulář pro nahlášení chybějící akce.

**Od 24. 9. 2026 se akce ukazují i na stránce školy (oddíl „Kde je a okolí“) a stránce oboru (otázka „Co vám pomůže“), když se ve městě školy koná** — `akceProObec()` ve `src/lib/veletrhy.ts`. Shoda je přesná (`mesto` akce = `obec` školy v katalogu; ověřeno nad všemi městy zdroje vůči katalogu 2026), vázaná na seznam MESTA být nesmí (práh tří škol, veletrh je i v Boskovicích). Z odvozeného souboru se používá `nazev`, `datum`, `cas`, `misto`, `poradatel`, `url`, `poznamkaTerminu` a `overeno`/`checkedAt` jako datum ověření. Zváženo a zamítnuto: **online akce** (`mesto: null`, patří na /veletrhy, ne na detail školy), **akce s příznaky `terminPribligny`/`zdrojJenAgregator`** (na detailu školy jen potvrzené termíny; výhrady zůstávají v přehledu), **vazba na MESTA** (viz výše) a **záložní věta „veletrh ve vašem kraji“** (kraj má akcí málo, blok by se ukazoval skoro všude a přestal by fungovat). Text nikdy netvrdí, že se škola akce účastní — seznam vystavovatelů pro tyto akce nemáme; jediný, který existuje (SOKRATES 1, oddíl 2.15a), se zatím nikde nepoužívá — a věta o tom, že účast doložená není, je součást obou variant.

**Od 26. 9. 2026 je zdrojem pravdy tabulka `veletrh_akce`** (Neon), nikoli soubor. Sloupce tabulky: `id` (identifikátor akce), `sezona`, `data` (celý objekt akce se stejnými poli jako snímek), `verze` (optimistický zámek pro úpravy), `smazano` (měkké odebrání, id zůstává rezervované), `vytvoreno`, `zmeneno`. Na webu se používá jen `data` neodebraných akcí sezóny; `verze`, `smazano` a časy slouží API a auditu a na web nejdou, protože rodiči neodpovídají na žádnou otázku. Návrhy změn (`veletrh_navrh`) a audit (`veletrh_audit`) nesou i `zdroj_email` a `poznamka` s jmény a adresami lidí u pořadatelů; ty jsou interní a na web ani do snímku nesmějí (pravidlo validátoru: veřejná pole nesmějí obsahovat e-mail ani telefon). Snímek `src/data/veletrhy-2027.json` vzniká exportem (`npm run veletrhy:export`) a má stejná pole jako dřív; počty v tomto oddílu a v registru se aktualizují při exportu. Datum „údaje jsme naposledy ověřovali“ na /veletrhy je nejnovější `overeno` mezi zobrazitelnými akcemi, protože kořenové `checkedAt` souboru v databázi nemá obdobu (bez akce s datem ověření platí `checkedAt` snímku).

**Tři stupně doloženosti termínu.** Nestačí dvouhodnotové „zobrazit/nezobrazit“, protože zdroje se liší kvalitou:

| Příznak | Co znamená | Jak se zobrazí |
|---|---|---|
| `terminPotvrzen` | termín je na webu pořadatele | běžně |
| `terminPribligny` | pořadatel uvádí rozsah, ne přesný harmonogram (online veletrh MSK: „~21.–30. 11. dle okresů“) | s poznámkou „termín je přibližný“ |
| `zdrojJenAgregator` | termín máme z agregátoru, web pořadatele ho neuvádí (Schola Bohemia, Hitparáda) | s poznámkou „neověřený u pořadatele“ |

**Co je „web pořadatele“.** Při rešerši 24. 9. 2026 se za doklad `terminPotvrzen` počítá i web spolupořadatele a provozovatele místa konání, když termín uvádí jako vlastní akci (kalendář domu kultury, web haly, web hostitelské školy, která burzu pořádá). **Nestačí** web vystavující školy, regionální zpravodajství ani kalendář krajské kampaně: taková akce zůstává s `terminPotvrzen: false` a v `cekaNa` je zapsáno, kde termín stojí (Kutná Hora, Benešov, Třinec, Havířov, Svitavy, Teplice, Česká Třebová, Žatec). Výsledek strojového vyhledávání (Parallel FindAll) se bral jen jako stopa — v jednom případě vydával loňský termín za letošní (Ústí nad Labem).

Poslední dva stupně vznikly z oponentury 22. 9. 2026: přepis „~21.–30. 11. (dle okresů)“ na souvislý potvrzený termín zahodil vlnovku i rozdělení po okresech, tedy tvrdil víc, než zdroj říká.

Čtyři řádky nejsou pořadatelé, ale katalogy akcí (Smartee, AtlasŠkolství.cz, stredniskoly.cz, ASPŠ). Zůstávají v datech v poli `katalogy` jako zdroj pro dohledání dalších akcí a nezobrazují se — jsou to konkurenční weby.

V registru je jako sada `veletrhy-skol`, období 2027, obnova nejpozději do 15. 9. 2027. Návrh a rozhodnutí jsou v [dokumentu o veletrzích](veletrhy-skol-2027.md).

### 2.15a Seznamy vystavovatelů od pořadatelů veletrhů

Seznam škol a firem, které na konkrétní akci z oddílu 2.15 vystavují. Plán veletrhů ho chce získávat od pořadatelů jako součást mediálního partnerství, aby šlo na stránce školy poctivě napsat, že na veletrhu bude ([veletrhy](veletrhy-skol-2027.md) § 7, bod 14 plánu).

**Zatím jeden seznam.** Okresní hospodářská komora Most nám 27. 10. 2026 poslala v rámci mediálního partnerství PDF „Seznam vystavovatelů 25. ročníku regionálního veletrhu středního vzdělávání SOKRATES 1, 8.–9. 11. 2026, Sportovní hala Most“. Akce je v tabulce `veletrh_akce` jako `sokrates-most-2026`. Stejný soubor (shodný otisk sha256) pořadatel téhož dne zveřejnil na [stránce akce](https://www.ohk-most.cz/sokrates-31/sokrates-1-regionalni-veletrh-stredniho-vzdelavani/).

**Vlastník a oprávnění k užití.** Vlastníkem je pořadatel (OHK Most). Seznam nám poslal sám a je veřejný na jeho webu, ale **podmínky zveřejnění ani dalšího užití neuvedl; otevřené**. Před prvním zobrazením je potřeba potvrdit u pořadatele, že smíme seznam převzít na web (celý, nebo jen jako „škola X vystavuje na akci Y“), a zapsat to sem. Soubor se do repozitáře necommituje (oddíl 1, „Co v repozitáři není“).

| Sloupec | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| hlavička | ročník, název akce, termín a místo | o jakou akci jde | ne; termín a místo vedeme v `veletrh_akce` z webu pořadatele (oddíl 2.15) |
| pořadové číslo | 1–31, průběžně přes obě části | žádná | ne |
| název | název školy nebo firmy, jak ho uvedl pořadatel (ne úřední název z rejstříku) | „Bude tam škola, která mě zajímá?“ | ne |
| obec | obec v závorce velkými písmeny | „Bude tam škola, která mě zajímá?“, odliší stejnojmenné školy | ne |
| část ŠKOLY / FIRMY | 28 škol (č. 1–28), 3 firmy a instituce (č. 29–31) | u firem „můžu tam mluvit se zaměstnavatelem?“ | ne |

**Nic z toho se nezobrazuje.** Ani /veletrhy, ani stránka školy či oboru seznam nečtou; text na stránce školy dál netvrdí, že se škola akce účastní (oddíl 2.15).

**Pasti pro budoucí použití:**

- **Bez RED IZO.** Spárovat školu s katalogem jde jen ručně přes název a obec. Názvy jsou zkrácené nebo zvykové a liší se od rejstříku.
- **Obec chybí nebo je složená.** Jedna škola obec v závorce nemá; jinde je obec s částí obce („LITVÍNOV-HAMR“, „LITVÍNOV, ZÁLUŽÍ“).
- **Školy z jiných krajů.** Vystavují i školy mimo Ústecký kraj (Mělník, České Budějovice), takže seznam nejde párovat jen proti školám kraje akce.
- **Stav ke dni vydání.** PDF je z 20. 10. 2026 a do akce se může změnit. Při použití se uvádí datum seznamu a před akcí se ověřuje proti webu pořadatele.
- **Firmy nejsou školy.** Část FIRMY do párování se školami nepatří.

V registru `public/stav_datovych_sad.json` sada zatím není (oddíl 6, krok 5). Registr se ručně neupravuje a skript `scripts/stav-datovych-sad.py` přidání nové sady nemá; zapíše se, až se seznam začne používat nebo až jich bude víc.

### 2.16 DiPSy, veřejné karty nabídky a přílohy

[DiPSy](https://dipsy.cz/) zveřejňuje nabídky škol a přiložená kritéria. K 24. 9. 2026 byly veřejně čitelné odpovědi `https://api.dipsy.gov.cz/v1` pro karty 1. kola let 2025 a 2026; příklad je [karta nabídky Gymnázia Christiana Dopplera](https://api.dipsy.gov.cz/v1/skol-oboro-forma/49d20b6c-d15b-4d7a-9441-ee5006e7dbd6). Jde o pozorované rozhraní webové aplikace, bez ověřené garance stability nebo licence k hromadnému přebírání; před veřejným importem je třeba znovu prověřit dostupnost, podobu odpovědí a podmínky použití. Původní průzkum 12 nabídek z obou let následoval pilot 100 PDF a místní sběr všech nabídek katalogu 2026. Tento katalog je výběrový a sám neprokazuje úplnost všech karet DiPSy.

Jeden řádek veřejného vyhledávání je **nabídka oboru v daném roce a kole**, karta nabídky nese další pole. `id` je UUID nabídky a páruje se s `source_id` v `public/applications_2026.json`; identita školy je samostatně `IZO` a `REDIZO`. Karty let ani kol se nesmějí směšovat. Ve vyzkoušeném hledání `.../skol-oboro-forma/kolo/1/search/?keywords=Dopplera&skolniRok=2027` vrátil server `200`, avšak v tělech odpovědi byly záznamy s `skolniRok: 2026`. Úspěšná odpověď tedy **nedokazuje existenci ročníku 2027**; při importu se musí ověřit rok každého záznamu. Veřejný stav `/app/public-status` ukazoval aktivní rok 2026. Podle [harmonogramu MŠMT 2026/2027](https://msmt.gov.cz/media/wp-content/uploads/2026/08/Casovy-harmonogram_2026-2027.pdf) školy vyhlašují kritéria včetně zadání do DiPSy **15.–31. 1. 2027**, konzervatoře **15.–31. 10. 2026**. To je termínový rámec, ne doklad, že budou všechny karty dostupné najednou.

| Pole či část odpovědi | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `id`, `skolniRok`, `kolo` | identita nabídky, ročník přijetí a kolo | pro který rok a kolo podmínky platí | `id` už máme z CERMATu jako `source_id`; prototyp portálu kontroluje rok a kolo živé karty, neimportuje je do katalogu |
| `skolniObor`, `zamereni`, `skola`, `reditelstviSkoly`, `lokalita` | obor, zaměření, IZO/REDIZO, škola a místo | o kterou školu a obor jde | prototyp portálu používá obor, zaměření, IZO a REDIZO pro výběr a párování; katalog má obdobné údaje z CERMATu a rejstříku |
| `kapacita`, `konaJPZ`, `maturitni`, `nastavbovy`, `talentovy`, `zkraceno`, `kategorieVzdelani` | rozsah a druh přijímání/studia | kolik je míst, zda se píše JPZ | kapacitu, povinnost JPZ a typ studia už máme z CERMATu; aktuální hodnotu DiPSy ne |
| `skolniCast` | zda a kdy se koná školní část zkoušky | bude škola zkoušet samostatně | **ne**; sám příznak neříká, zda škola přepočítává body JPZ nebo hodnotí prospěch |
| `podminkyProPrijeti` (`fileId`, `filename`, `filesize`) | odkaz na soubor vyhlášených kritérií; soubor se získá přes `POST /soubor/{fileId}?skolniRok={rok}` | jak přesně se počítají body, jaká jsou minima a rozhodná pravidla | místně stažené PDF a text pro katalog 2026; bodovací vzorec v API není strukturovaný ani zatím hromadně přepsaný |
| `typyPriloh` | názvy a povinnost dokládaných příloh | co musím dodat k přihlášce | **ne**; samotný seznam příloh neprozradí jejich bodovou váhu |
| `vysledkyPrijeti` (`fileId`, `uploadedAtDatetime` a další) | zveřejněný soubor s výsledky a časem nahrání | kde najdu výsledky této nabídky | **ne**; přijaté a nepřijaté už máme v souhrnech CERMATu, PDF je třeba posoudit zvlášť kvůli údajům o jednotlivých uchazečích |
| `kolikatehoUchazecePrijaliMinulyRok` | pole o minulém přijímání; ve zkoušených kartách často `0` | kam až se loni dostali | **ne**; bez ověření významu a pokrytí nepoužívat jako pořadí posledního přijatého |
| `/app/public-status` | aktivní ročník, kolo a termíny | které kolo právě běží | **ne**; roční harmonogram 2027 máme z MŠMT v `src/data/admissions-2027.json` |
| `/app/public-stats` | agregáty uchazečů a přihlášek podle kol a typu studia, čas výpočtu `vytvorenoDatetime` | kolik se hlásí celkem | **ne**; pro nabídky používáme agregáty CERMATu, jiné řezy by vyžadovaly porovnání definic |
| `/skol-oboro-forma/kolo/{kolo}` | seznam nabídek v daném kole, u pozdějších kol i otevřená místa | kde jsou právě vypsaná volná místa | **ne**; 2. kolo máme z CERMATu, živou nabídku 3. a dalších kol ne |
| `/{rok}/skola-okres-kraj` | územní číselník škol | v jakém okrese škola sídlí | **ne**; územní údaje už máme z CERMATu a rejstříku |

Ve vzorku 2026 měl obor Gymnázia Christiana Dopplera `skolniCast: "se nekona"`, ale v PDF bylo **násobení bodů z matematiky koeficientem 1,5**. Jinde PDF přidávalo body za školní test, známky či praktickou zkoušku. Odpověď na otázku „hodnotí škola uchazeče jinak než součtem JPZ?“ proto vyžaduje čtení **konkrétního PDF daného ročníku a nabídky**; `konaJPZ` ani `skolniCast` ji samy nedají. Odvozená pole projektu `extra_body` a `hasExtraCriteria` zůstávají bez takového ověření `null`.

U `podminkyProPrijeti` není v kartě datum vytvoření ani zveřejnění; `uploadedAtDatetime` je u souboru **výsledků**, nikoli kritérií. Čas objektu v úložišti může doložit uložení konkrétní verze PDF, ne vznik karty či datum prvního zveřejnění. Dočasnou adresu staženého souboru nelze uchovávat jako trvalý odkaz. Stejný dokument se může objevit u více nabídek pod různými `fileId`; při budoucím zpracování je třeba slučovat podle obsahu a zachovat vazbu na každou nabídku.

**Od 27. 9. 2026 je v registru sada `dipsy-kriteria`** (období 2026). Z přepisu PDF kritérií vzniká `public/kriteria_prijeti_2026.json` (`scripts/build-kriteria-prijeti.py`) a ukazatel *Podíl přijímaček na bodování*; čte ho jen nezalistovaný prototyp `/prototyp/pasma`. Z přepisu se používá: režim bodování (jen přijímačky / i další složky), maxima JPZ a dalších složek po přepočtu, deklarovaný podíl JPZ, minima, nejasnosti a nálezy mechanické kontroly. Nepoužívá se: rozhodování při rovnosti bodů (neodpovídá na otázku, co rozhodlo o pořadí většiny uchazečů), citace a čísla stran (slouží kontrole), `vazba_oboru` jinak než jako nález. Stav: přepis u 2 814 z 2 836 oborů s PDF (3 064 přepisů: 5 ručních, 3 059 strojových; u 1 217 mechanická kontrola našla nesoulad, nejčastěji chybějící nebo nenalezenou citaci a neurčené maximum složky; 25 nabídek model nedopsal). Plošný přepis 27.–28. 9. 2026 stál 2,93 USD; kontrola 30 vzorků našla podstatnou chybu zhruba u každého desátého přepisu (`docs/podklady/dipsy-kriteria-kontrola-30-2026-09-28.md`); u oborů bez přepisu prototyp říká jen, že kritéria 2026 existují a kde je najít. Přepis běží `scripts/dipsy-kriteria-hromadny-prepis.py` (zadání v8, strop výdajů na běh). Rozhodnutí zadavatele 27. 9. 2026: přepis se smí ukázat neověřený, s rokem 2026 a výhradou, že může obsahovat chybu; z přepisu se nepočítají body uchazeče. Dosud platilo: DiPSy není v registru, žádná sada se neimportuje ani se z ní nevypočítává ukazatel. Pilot kritérií (docs/prototyp-kriteria-prijeti.md na větvi feat/kriteria-prijeti) stáhl 24. 9. 2026 lokálně 100 PDF; navazující [hromadný sběr](hromadny-sber-kriterii-2026.md) prošel všech 3 091 nabídek katalogu 1. kola 2026. U 3 089 nabídek uložil platné PDF a text; 2 727 záznamů používá přímou textovou vrstvu a 362 OCR. Dvě neúspěšné vazby zůstávají oddělené: nulový soubor a rozdílné REDIZO mezi katalogem a kartou. Podklady v `data/dipsy-kriteria-2026/` jsou gitignorované pracovní soubory, nikoli publikovaná sada ani ověřené bodovací závěry. Při prvním veřejném importu je nutné zapsat ročník, pravidla aktualizace a použití starých kritérií do registru podle oddílu 5; tímto soupisem se sám ročník webu nepřepíná.

**Od 29. 9. 2026 přepis nese i pole pro předvyplnění portálu.** `scripts/build-kriteria-prijeti.py` zapisuje vedle `kriteria_prijeti_{rok}.json` soubor `public/kriteria_predvyplneni_{rok}.json` (klíč `source_id`): maxima JPZ ze schématu přepisu (`jpz.cjl_max`, `jpz.mat_max`, `jpz.prepoctovy_koeficient_pct`, `jpz.max_po_prepoctu`; nesouhlasí-li maxima s přepočtem, 81 z 2 821 přepisů, předvyplnění JPZ nevyplní a nechá řádek k vyřešení) a seřazená pravidla při rovnosti bodů (`rovnost`). Obě pole přepis měl od verze zadání 8, web je dosud zahazoval. Čte je jen formulář kritérií v portálu pro školy jako návrh, který škola musí potvrdit; na stránky oborů nejdou (soubor je samostatný, aby stránky nenačítaly dvojnásobek dat). Ze schématu přepisu dál **nepoužíváme** `jpz.deklarovany_podil_pct` ve formuláři (škola zadává maxima a přepočet, podíl se dopočítá), `vyslovne_max_celkem` (v přepisu jen s citací, škola ho zadá sama pro kontrolu součtu), `doklady_jpz_a_celku` a citace `doklad` (slouží mechanické kontrole, škole nic neříkají), `vazba_oboru` (páruje se klíčem oboru a zaměřením).

**Portál pro školy jako zdroj kritérií.** Tabulka `portal_kriteria` (migrace `db/migrace/006-portal-kriteria.sql`, zatím nespuštěná v produkci) nese od 29. 9. 2026 vedle volného zápisu `popis` sloupec `struktura` (JSON, `src/lib/kriteria-struktura.ts`): `jpz` (maxima ČJL a MAT, přepočet, vyšší váha předmětu), `slozky` (druh ze seznamu, název, maximum, záporné = srážka, poznámka), `minima` (čeho se týká, hodnota, jednotka, popis), `rovnost` (seřazený seznam) a `vyslovne_max_celkem`. Režim `pouze_jpz`/`jine` se ze struktury odvozuje. Veřejně se zatím nezobrazuje; přednost údaje školy před přepisem na stránce oboru je další krok ([prototyp kritérií](prototyp-kriteria-prijeti.md)).

Prototyp má připravenou oddělenou evidenci `kriteria_podklad` pro DiPSy PDF, web školy, RSS a další zdroje: rok/kolo platnosti, identitu zdroje, čas našeho pozorování, případný doložený čas zveřejnění, čas ověření a hash obsahu. Tabulka zatím není naplněna pravidly z hromadného sběru ani migrována v produkci. Prvních pět PDF je navázáno na konkrétní nabídky v pracovním souboru `src/data/kriteria-prijeti-2026-pilot.json`; [sedm modelových návrhů](podklady/dipsy-kriteria-llm-vzorek-2026-09-24.md) je jen místně. Jde o neschválené návrhy bez veřejného zobrazení. Zadání školy zůstává v `portal_kriteria` s vlastním časem uložení. Staré pravidlo 2026 je nanejvýš historický kontext pro 2027; samo nepotvrzuje aktuální bodování ani u prostého součtu JPZ. Podrobnosti v [prototypu kritérií](prototyp-kriteria-prijeti.md).

### 2.17 Hranice krajů z RÚIAN

`VUSC_P` ze SHP dat RÚIAN za celý stát (ČÚZK, souřadnicový systém S-JTSK Křovák, EPSG:5514), licence CC BY 4.0 s povinným uvedením zdroje. Stažení má asi 250 MB a v repozitáři neleží; skript `scripts/build-mapa-kraju.mjs` z něj zjednoduší obrysy na 1 % bodů (mapshaper, topologicky, takže sousední kraje sdílejí hranici) a zapíše `src/data/mapa-kraju.json` o velikosti asi 34 kB. Slouží mapě krajů nad čipy na `/veletrhy` ([návrh](navrh-mapa-a-odkazy-veletrhu-2027.md)); pod mapou stojí „Hranice krajů: © ČÚZK, RÚIAN, CC BY 4.0“.

| Sloupec | Obsah | Otázka rodiče | Používáme |
|---|---|---|---|
| `NUTS3_KOD` | kód kraje NUTS 3 (`CZ063`) | žádná přímá; klíč | ano, jako `kod`, přímo na `krajKod` veletrhů bez převodníku |
| `NAZEV` | název kraje („Kraj Vysočina“) | – | **ne**: názvy bere web z `src/lib/kraje.mjs` (`nadpisKraje`, `cipKraje`); druhý zdroj názvů by se s ním rozešel |
| `KOD` | kód VÚSC v RÚIAN | žádná | ne, web s ním nepracuje |
| `REGS_KOD` | kód kraje v registru ekonomických subjektů | žádná | ne, tamtéž |
| geometrie | obrys kraje | „kde se to koná?“ | ano, zjednodušená jako cesta SVG; z ní se předem počítá bod štítku uvnitř plochy (`-points inner`) |

Zváženo a zamítnuto: **barva kraje podle počtu akcí** (kartogram) a **počet akcí na obyvatele**. Počet akcí v kraji říká, o kolika víme, ne kolik se jich koná (slovník ukazatelů 6a); sytost barvy ani přepočet na obyvatele by neúplnost rešerše nevydávaly za nic jiného než skutečnost. **Přesná poloha akce** z pole `misto` veletrhů by vyžadovala geokódování cizí službou nad nejednoznačnými adresami („regionální kulturní dům“). **Tečky měst** z `data/school_locations.json` čekají na fázi 2 návrhu mapy; ten soubor zatím v soupisu chybí a před použitím se sem musí zapsat.

V registru je jako sada `ruian-kraje`.

### 2.18 Microsoft Clarity, souhrny chování na simulátoru

Měření chování na stránce simulátoru (#329) a na stránkách škol a oborů (#386): heatmapy kliknutí a posouvání, souhrnné ukazatele a čtení oddílů. Skript se načítá jen na `/simulator`, na stránce školy a na stránce oboru (`src/components/MereniClarity.tsx`), bez cookies (signál `consentv2` s `denied`). Simulátor má text i pole maskované; stránky škol a oborů nesou jen veřejná data, jejich hlavní obsah je odmaskovaný (`data-clarity-unmask`), formuláře v něm (zadání výsledků testu, odběr novinek) zůstávají maskované (`data-clarity-mask`). Stará podoba stránky oboru bez souhrnu 1. kola se neměří.

**Čtení oddílů (#386).** Prvky s `data-oddil` posílají události Clarity: `oddil_videt:<id>` (oddíl nebo důkaz aspoň 3 s z poloviny vidět, nebo z poloviny výšky okna, je-li delší; jednou za zobrazení stránky) a `oddil_rozbalen:<id>` (klik na souhrn zavřeného důkazu, jednou za zobrazení). Štítky `typ_stranky` (`skola`, `obor`) a `nabidka` (`vypsany`, `nevypsany`, u stránky učebního oboru bez JPZ `bez_jpz`, které má přednost před `nevypsany`) slouží k filtrování. Do událostí jde jen identifikátor oddílu. Stálé identifikátory: oddíly oboru `prijeti`, `pomoc`, `studium`; oddíly učebního oboru `misto`, `zajem`, `ostatni`, `potom`, `cesta`; oddíly školy `obory`, `vede`, `jaka`, `kde`; stránka učebního oboru používá důkazy přes stejnou funkci `idDukazu` (od důkazů ostatních stránek oboru se liší štítkem `nabidka`); důkaz je `dukaz-` a nadpis bez diakritiky malými písmeny s pomlčkami (`idDukazu` v `src/lib/mereni-oddilu.ts`), například `dukaz-kolik-soutezicich-uchazecu-se-dostalo`, `dukaz-ktere-dalsi-obory-v-okoli-uchazeci-take-voli`, `dukaz-podrobne-po-letech`. Změna nadpisu důkazu změní jeho identifikátor, takže se řada přeruší; test hlídá, že každý důkaz a oddíl identifikátor má.

**Jak číst souhrn oddílů.** Export API (`scripts/clarity-export.mjs`) události po oddílech nevrací; čtou se v rozhraní Clarity: Dashboard nebo Heatmaps → filtr Custom events (`oddil_videt:…`, `oddil_rozbalen:…`) a Custom tags (`typ_stranky`, `nabidka`). Podíl čtení oddílu = relace s `oddil_videt:<id>` / relace s typem stránky; podíl rozbalení = `oddil_rozbalen:<id>` / `oddil_videt:<id>`. Práh 3 s a polovina oddílu je předpoklad, po měsíci provozu se upraví podle rozložení. Vyhodnocení: připomínka #381 (2027-05-31), rozšířená i na stránky škol a oborů. Záznamy relací, cesty a návratnost bez cookies nefungují a nepoužíváme je. Souhrny stahuje `scripts/clarity-export.mjs` (3 dotazy denně, limit API 10, data nejvýš za 3 dny) a ukládá je mimo veřejný repozitář; skript zápis do něj odmítne. Web z těchto dat nic nezobrazuje, proto nejsou v registru datových sad ani ve slovníku ukazatelů. Vyhodnocení užitku po sezóně: připomínka s termínem 2027-05-31.

Odpověď API je seznam ukazatelů (`metricName`) a u každého pole `information` s řádky podle zvolené dimenze (`dimension1` = `URL`, `Device`, `Browser`). Ověřeno dotazem 5. 10. 2026.

| Ukazatel (`metricName`) | Obsah | Otázka | Používáme |
|---|---|---|---|
| `Traffic` | počet relací a zobrazení, podíl botů | kolik lidí simulátor používá | ano, jako základ pro ostatní podíly |
| `ScrollDepth` | průměrná hloubka posunutí stránky | dočtou lidé k výsledkům a výhradám? | ano |
| `EngagementTime` | aktivní a celkový čas na stránce | ne jako cíl; jen k rozlišení odchodu po načtení | ano, jen v souhrnu |
| `RageClickCount` | opakovaná rychlá kliknutí na totéž místo | kde se uživatel zasekl | ano |
| `DeadClickCount` | kliknutí bez odezvy | co vypadá jako ovládací prvek a není | ano |
| `QuickbackClick` | rychlý návrat po kliknutí | odkaz, který vedl jinam, než čekali | ano |
| `ErrorClickCount` | kliknutí, po kterém nastala chyba skriptu | rozbitá funkce | ano |
| `ScriptErrorCount` | chyby skriptu na stránce | rozbitá funkce | ano |
| `ExcessiveScroll` | posouvání sem a tam | hledání na dlouhé stránce | ano |

Heatmapy a mrtvá kliknutí po prvcích jsou jen v rozhraní Clarity, API je nevrací. Zváženo a zamítnuto: **záznamy relací** (bez cookies nefungují a jsou zbytečně podrobné), **dimenze `OS`, `Country/Region`, `Source`, `Medium`, `Campaign`, `Channel`, `Referrer`** (návštěvnost podle zdroje a země už dává Matomo, třetí dimenze by spotřebovala limit dotazů bez nové otázky).

### 2.19 Ruční opravy nabídky od škol

Soubor `src/data/opravy-nabidky-skol.json` (čtení v `src/lib/opravy-nabidky.ts`, test `tests/opravy-nabidky.test.mjs`) drží jednotlivé opravy podle hlášení škol z portálu (zadání #371). Oprava nemění data CERMAT ani katalog; zapisuje jen to, co škola řekla. Každá oprava nese RED IZO, KKOV, pole, hodnotu, zdroj („škola (portál)“), datum hlášení a číslo issue. Osobní údaje se do souboru nezapisují.

| Pole | Obsah | Používáme |
|---|---|---|
| `zamereni` (`plati_pro: zobrazeni`) | zaměření k zobrazení v názvu oboru, nebo `null` = nezobrazovat; adresy stránek se nemění | ano, stránka školy a stránka oboru (Opava, Ostrava) |
| `kapacita` (`plati_pro: 2027`) | kapacita oboru ve školním roce 2027/2028 podle školy | jen uloženo pro opravu nabídky 2027, web ji zatím nečte (Boskovice) |
| `neotevira` (`plati_pro: 2027`) | škola obor pro přijímání 2027 neotevírá | jen uloženo pro opravu nabídky 2027, web ji zatím nečte (Hronov) |
| `obor_doplneny` (`plati_pro: 2027`) | obor, který škola doplnila do nabídky 2027 (#541): RED IZO, KKOV, název, forma, zdroj s adresou (karta DiPSy nebo web školy) a datum hlášení; z hlášení bez zdroje záznam nevzniká | jen uloženo, web ho nečte; po zveřejnění oficiální nabídky 2027 se záznamy s ní porovnají (`oboryDoplneneSkolou2027`, `chybyDoplnenehoOboru`) |

Rozhodnutí vlastníka 5. 10. 2026: kapacita Boskovic a neotevíraný obor v Hronově se do webu dostanou až s nabídkou 2027. Obor 26-41-L/01 v Bohumíně v datech 2026 není a zdroj, proč, nemáme; soubor ho proto neobsahuje.

### 2.19a Ruční opravy úředního názvu školy

Soubor `src/data/opravy-nazvu-skol.json` (čtení v `src/lib/opravy-nazvu-skol.ts`) drží úřední název školy, který rejstřík škol MŠMT (`data/msmt_rejstrik/nazvy-oboru.json`) ještě nenese, například po sloučení škol (zadání #476, Čáslav). Oprava pochází z hlášení školy a z rozdílu ČŠI (`data/csi_diff_latest.json`); každý záznam nese RED IZO (klíč), `uplny_nazev`, `platne_od`, `zdroj` a číslo issue. Osobní údaje se do souboru nezapisují.

| Pole | Obsah | Používáme |
|---|---|---|
| `uplny_nazev` | úřední název, který přebije název z rejstříku | ano, nadpis a název s adresou na stránce školy (`rejstrik-nazev-skoly.ts`), identifikace a název školy v portálu (`portal-identifikace.ts`, `portal-skol.ts`; v portálu před názvem z rejstříku, #515) |
| `platne_od`, `zdroj`, `issue` | doklad a původ opravy | jen uloženo |

Katalog (zkrácený název, adresa stránky) se nemění. Záznam drží jen název, který rejstřík ještě nenese, a odstraní se, až ho rejstřík ponese. Dřívější druhý důvod, portál s názvem z katalogu (600005089, #319; 600171388, #374), odpadl s #515: název školy v portálu (`getNazevSAdresou` v `src/lib/portal-skol.ts`) se bere v pořadí oprava → `uplny_nazev` z rejstříku → katalog s ulicí a obcí. Všechny tři dosavadní opravy (600007243, 600005089, 600171388) rejstřík od snímku k 30. 9. 2026 nese shodně, a proto byly 18. 10. 2026 rozhodnutím vlastníka odstraněny; seznam je prázdný a soubor i mechanismus zůstávají pro budoucí výjimky. `getNazevSkoly` (e-maily s přihlašovacím odkazem, pozvánka, administrace) bez opravy vrací zkrácený název z katalogu. Odkaz na stránku školy v issue z `/api/portal-skoly` se skládá ze zkráceného názvu v katalogu stejně jako na stránce školy (`getAdresaStrankySkoly`), ne z ruční opravy. V portálu se oprava ukáže tak, jak je, bez doplněné ulice a obce (#374).

**Hromadná obnova názvů z rejstříku (#478).** Úřední názvy škol se obnovují hromadně s každým převzatým snímkem rejstříku MŠMT, tedy čtvrtletně: snímek ke konci čtvrtletí MŠMT zveřejňuje do několika dnů (k 30. 6. 2026 dne 1. 7., k 30. 9. 2026 dne 2. 10.) a datová linka ho hlídá dotazem HEAD (`stav-datovych-sad.py zjisti`). Postup:

1. Stáhnout snímek do `data/msmt_rejstrik/` (necommituje se) a převzít ho: `stav-datovych-sad.py prepni msmt-rejstrik-snimky RRRR-MM-DD --soubor … --doklad …` (oddíl 5).
2. Přegenerovat index: `python3 scripts/build-nazvy-oboru-rejstrik.py`.
3. Vytvořit report rozdílů proti dosavadnímu indexu z gitu: `git show <commit>:data/msmt_rejstrik/nazvy-oboru.json > /tmp/stary-index.json` a `python3 scripts/report-nazvy-skol-rejstrik.py --stary /tmp/stary-index.json`. Výstup `docs/podklady/nazvy-skol-rejstrik-<staré>-<nové>.json` pro každou školu z katalogu porovná dosavadní a nový `uplny_nazev` a název z ČŠI (`jmeno` ve snímku inspekcí podle registru, sada `csi-inspekce`) a rozliší věcnou změnu (`vecna`) od rozdílu formátu (`format`: velikost písmen, právní forma, adresa, obec sídla, interpunkce). Report se commituje.
4. Projít ruční opravy, které report označí `oprava_duplicitni_s_rejstrikem`, a odstranit je: portál od #515 bere název z rejstříku, takže důvod je držet už není.

Zkrácený název v katalogu a adresa stránky školy (slug) se obnovou nemění; vznikají v datové lince z katalogu, ne z indexu rejstříku. Škola, která z oddílu `identifikace` vypadne (zánik nebo ztráta druhu C00/D00), ukáže v nadpisu katalogový název. Stahování v CI zatím není, jen detekce; návrh automatizace je v oddílu 5 (vrstva „příprava“).

### 2.20 Matomo, týdenní souhrn signálů

Zdroj: Matomo na `https://ma.hlidacstatu.cz/` (site ID 7), Reporting API, jen čtení agregátů tokenem `MATOMO_TOKEN` (secret, vytváří vlastník). Skript `scripts/signaly_tyden.py` dělá 7 dotazů jednou týdně s prodlevou 2 s (zadání #326). Plný souhrn jde jen do Telegramu (zkrácený po znacích na 4096). Artefakt workflow `signaly-tyden.yml` (90 dní, ve veřejném repozitáři ke stažení) obsahuje jen verzi bez oddílů hledání, protože hledané výrazy mohou obsahovat jména; obě verze vznikají z jednoho stažení. Od #528 nese artefakt vedle Markdownu i `souhrn.json` se stejným obsahem (z hledání bez výsledku jen součet `nb_visits` a počet výrazů, bez výrazů samotných); ten čte přehled provozu v administraci. Do repozitáře se nic nezapisuje. Testy volají jen mock. Dotaz, který Matomo odmítne (HTTP 400 s hláškou), se v souhrnu vynechá s poznámkou; skript skončí chybou, jen když odmítne všechny.

| Metoda | Pole | Otázka | Používáme |
|---|---|---|---|
| `Actions.getPageUrls` (tento a minulý týden) | `label`, `nb_hits`, `nb_visits`, `bounce_rate` | které stránky rodiny čtou, které rostou a které opouštějí hned | ano |
| `Actions.getSiteSearchKeywords` | `label`, `nb_visits` | co lidé na webu hledají | ano, jen výrazy s aspoň 5 hledáními (mohou obsahovat jména) |
| `Actions.getSiteSearchNoResultKeywords` | `label`, `nb_visits` | co hledají a nenajdou | ano, stejný práh |
| `Events.getCategory`, `Events.getAction` | `label`, `nb_events` | kolik lidí použilo simulátor a odběr | ano |
| `VisitsSummary.get` | `nb_visits`, `nb_actions` | celkový rozsah týdne | ano |
| (stejné metody) | `nb_uniq_visitors`, `avg_time_on_page`, `exit_rate`, `sum_time_spent` | | ne: duplikují návštěvy a odchody, nové otázky nepřidávají |

Zamítnuto: záznamy jednotlivých návštěv, IP adresy a identifikátory návštěvníků (osobní údaje, k otázkám týdenního souhrnu netřeba). Rychlost stránek z CrUX je v oddílu 2.21. Search Console se zatím neřeší (rozhodnutí vlastníka 19. 10. 2026); zapíše se sem, až se zavede.

### 2.21 Chrome UX Report (CrUX), oddíl Rychlost týdenního souhrnu

Zdroj: Chrome UX Report API `https://chromeuxreport.googleapis.com/v1/records:queryRecord` (Google), veřejná souhrnná data o rychlosti stránek u skutečných uživatelů Chromu, bez osobních údajů. Přístup API klíčem `CRUX_API_KEY` (secret, vytváří vlastník; klíč jde v hlavičce `X-Goog-Api-Key`, ne v adrese). Skript `scripts/signaly_crux.py`, volaný z `scripts/signaly_tyden.py` (zadání #326, etapa 2): origin `https://www.prijimackynaskolu.cz` a po jedné reprezentativní adrese pro titulku, školu, obor, město a simulátor (konstanta `ADRESY`), každá pro `PHONE` a `DESKTOP`: 12 dotazů týdně s prodlevou 1 s (limit zadání 50). Výsledek je oddíl Rychlost v Telegramu i v artefaktu běhu (data jsou veřejná). Do repozitáře se nic nezapisuje. Testy volají jen mock. Bez klíče, nebo když CrUX dotaz odmítne (400, 401, 403, kvóta), se oddíl vynechá s poznámkou a zbytek souhrnu proběhne.

Data jsou **klouzavé okno 28 dní**, ne týden: mezitýdenní srovnání z nich nejde a změna se projeví až postupně. Adresa s malým počtem návštěv z Chromu v CrUX není (odpověď 404); souhrn ji ukáže jako „bez dat“, nejde o chybu. U webu s jednotkami tisíc návštěv týdně je třeba čekat data nejspíš jen pro origin.

Hodnocení p75 používá prahy Googlu (web.dev, Core Web Vitals), ne vlastní: LCP dobrá do 2,5 s, špatná nad 4 s; INP dobrá do 200 ms, špatná nad 500 ms; CLS dobrá do 0,1, špatná nad 0,25. Údaj je interní, na webu se nezobrazuje, proto není ve slovníku ukazatelů (zadání #326, bod 6).

| Pole odpovědi | Otázka | Používáme |
|---|---|---|
| `record.key.origin`, `record.key.url`, `record.key.formFactor` | ke které adrese a zařízení údaj patří | ano (z dotazu) |
| `record.collectionPeriod.firstDate`, `.lastDate` | za jaké období data jsou | ano, v úvodu oddílu |
| `metrics.largest_contentful_paint.percentiles.p75` | za jak dlouho se zobrazí hlavní obsah stránky | ano |
| `metrics.interaction_to_next_paint.percentiles.p75` | jak rychle stránka reaguje na klepnutí | ano |
| `metrics.cumulative_layout_shift.percentiles.p75` | jestli obsah při načítání neposkakuje | ano |
| `metrics.*.histogram` (3 koše `start`, `end`, `density`) | jaký podíl návštěv je v pásmu dobrá, ke zlepšení, špatná | ne: p75 s hodnocením stačí na otázku „je stránka pomalá“, tři podíly na řádek by souhrn v Telegramu přeplnily |
| `metrics.first_contentful_paint` | kdy se objeví první obsah | ne: není Core Web Vital, LCP odpovídá na tutéž otázku lépe |
| `metrics.experimental_time_to_first_byte` | jak rychle odpoví server | ne: diagnostika serveru, ne zážitek uživatele; při potížích s LCP ho lze doplnit |
| `metrics.round_trip_time` | jak rychlé připojení uživatelé mají | ne: vlastnost sítě uživatelů, ne webu |
| `metrics.navigation_types` | podíl načtení z mezipaměti, zpět/vpřed a podobně | ne: k otázce rychlosti stránek nepřidává |
| `metrics.form_factors` | podíl telefonů a počítačů | ne: vrací se jen bez `formFactor` v dotazu; podíl zařízení dává Matomo |
| `metrics.largest_contentful_paint_resource_type`, `largest_contentful_paint_image_time_to_first_byte` a další dílčí části LCP | proč je LCP pomalé | ne: diagnostika až při zjištěném problému |
| `record.metrics.*.fractions` | podíly pásem jako zlomky | ne: stejný důvod jako u `histogram` |
| `urlNormalizationDetails` | jak CrUX adresu upravil (přesměrování, lomítko) | ne: adresy jsou kanonické ze sitemap |
| History API `records:queryHistoryRecord` | vývoj za posledních 25 týdnů | ne: zvážit, až budou data; dnes by spotřebovalo dotazy na adresy bez dat |

## 3. Sloupce, které nepoužíváme

Tohle je hlavní důvod existence dokumentu. Seřazeno podle toho, kolik by to dalo rodiči.

| Co leží nevyužité | Kde | Na co by to bylo | Proč to zatím nepoužíváme |
|---|---|---|---|
| **Vyhlášená kritéria a bodovací vzorec** | DiPSy, `podminkyProPrijeti` → PDF | rozlišit prostý součet JPZ od vah předmětů, známek, školního testu, dalších bodů a minim | místní PDF 2026 jsou stažená, ale chybí ověřený strukturovaný přepis po nabídce; API samotné vzorec nevrací |
| **Školní část zkoušky a požadované přílohy** | DiPSy, `skolniCast`, `typyPriloh` | zjistit, zda je školní zkouška a co doložit | pole se neimportují; bez PDF nejsou dostatečným dokladem bodování |
| **Živá nabídka 3. a dalších kol** | DiPSy, `/skol-oboro-forma/kolo/{kolo}` | zjistit aktuálně volná místa po 2. kole | máme historické agregáty 2. kola, ne průběžný přehled dalších kol; nabídka se mění |
| **Souhrnné statistiky přihlášek a výsledkové soubory** | DiPSy, `/app/public-stats`, `vysledkyPrijeti` | celostátní kontext a kontrola zveřejněných výsledků | statistiky by se musely sladit s definicemi CERMATu; výsledková PDF mohou nést údaje o jednotlivcích |
| **Celé maturitní výsledky** | `MZ{rok}j_SC_skolobory.xlsx` | „Maturitu tu v roce 2026 udělalo 100 % žáků, v češtině jsou nad 80. percentilem.“ Jediná přímá odpověď na otázku, jaké jsou tu nároky. Spárovatelné u 2 782 z 3 091 nabídek | **zpracovává se od 14. 9. 2026** přes datovou linku do `public/maturita_skoly.json` (společná část, čeština, matematika, jaro 2023–2026); cizí jazyky a roky před 2021 zamítnuty v [návrhu stránky školy](stranka-skoly-2027.md), oddíl 10; stav po podzimu (soubor `jap`, jen společná část) se od 13. 11. 2026 zpracovává samostatně podle rozhodnutí vlastníka v #584, viz oddíl 2.11. **Ročníky 2021 a 2022 zamítnuty 18. 9. 2026 měřením** (`scripts/delka-rady-maturity.py`): delší okno zařazení nezpevní ani u malých škol |
| Vstupní úroveň školy 2017 až 2023 | `JPZ{rok}_skoly-skolobory_vysledky.xlsx` | „Škola je dlouhodobě žádaná, není to výkyv jednoho roku.“ | soubory nejsou stažené |
| Výsledek testu u **všech uchazečů**, nejen přijatých | data uchazečů, `c_m_procentni_skor`, vyplněno u 75 % řádků | „S 62 body byl loni v polovině těch, kdo se sem hlásili.“ Jediný způsob, jak dát dítěti vlastní číslo do kontextu | **zpracováno 13. 9. 2026**, na web zatím nenapojeno |
| **Profil dovedností** uchazečů o obor | položková data, `b1` až `b16.x` | „Kdo se sem dostal, byl silný v porozumění textu.“ Jediný zdroj o tom, co obor vybírá | soubory nikdo nezpracoval |
| Výsledky po termínech zvlášť | položková data, listy A až D | kontrola, zda jsou řádné termíny srovnatelně těžké | 2024 už použito pro převod TAU (řádné termíny se liší až o 5 bodů); jako samostatný údaj na webu ne |
| **Oficiální nejnižší a nejvyšší výsledek přijatých** a jejich percentily | souhrny výsledků, sloupce 72–86 | „S 65 body se sem loni někdo dostal“ po zaměřeních a za aktuální rok, bez dat uchazečů | počítáme vlastní minimum z dat uchazečů za rok 2025 bez zaměření; oficiální sloupec se shoduje u 97 % oborů |
| **Přijatí podle priority** | souhrny výsledků, sloupce 40–44 | „Tři čtvrtiny přijatých si obor zapsaly jako první volbu“ | **zpracováno 13. 9. 2026** do `souhrny_kolo1.json`, na web zatím nenapojeno, viz `docs/grafy-skoly-a-oboru-2027.md` |
| Výsledky zkoušky **všech uchazečů** o obor v souhrnu | souhrny výsledků, sloupce 45–65 | průměr, minimum a maximum konkurence bez zpracování dat uchazečů | průměrné percentilové umístění **zpracováno 13. 9. 2026**; minimum a maximum zamítnuto, určuje je jediný uchazeč |
| **Agregáty 2. kola** za obory | `PZ{rok}_kolo2_skolobory_*.xlsx` | „Loni tu bylo 2. kolo s 12 místy“ | **zapracovává se od 13. 9. 2026**, viz `docs/druhe-kolo.md` |
| **Data uchazečů 2. kola** | `PZ{rok}_kolo2_uchazeci_prihlasky_vysledky.xlsx` | pásma přijetí ve 2. kole | pro pásma zamítnuto: jen 133 oborů má ve 2. kole aspoň deset přijatých s výsledkem zkoušky. **Celostátní a krajské souhrny uchazečů se od 30. 9. 2026 používají** na `/pro-novinare` (oddíl 2.2) |
| **Dobíhající obor** | rejstřík, `dobihajiciObor` | **ne varování před přihláškou**, ale rozlišení „obor se už nenabírá“ od „obor škola letos nevypsala“ u chybějící nabídky | **používá se od 18. 9. 2026** v bloku „Obory z dřívějších let“ na stránce školy; `scripts/build-dobihajici-obory.py` → `public/dobihajici_obory.json` (602 denních oborů ze snímku 30. 6. 2026), z toho se v zobrazeném ročníku trefí **jediná** nabídka a ta vypsaná není. Ze 602 klíčů nese 404 starý trojmístný kód oboru, který katalog nepoužívá; **normalizovat se nesmí**, protože u 180 oborů ve 92 školách je nový kód téhož oboru vypsaný v 1. kole 2026 |
| **Web a kontakt školy** | rejstřík CSV, `WWW`, `Email 1`, `Telefon` | kam jít pro kritéria přijetí a termíny | `WWW` **používáno od 13. 9. 2026** (`skoly_web.json`); telefon a e-mail na web nepatří |
| `jpz_prumer_actual`, `jpz_median` | katalog 2025 | medián říká víc než průměr, když je rozdělení šikmé | spočítané, nikdy nezobrazené |
| `hard_facts.support_services` | extrakce inspekce | „Mají školního psychologa a doučování.“ | nezobrazeno |
| `hard_facts.absence` | extrakce inspekce | absence po ročnících je signál o atmosféře | jen okrajově |
| Důvod nepřijetí u jednotlivce | data uchazečů, `ss*_duvod_neprijeti` | rozpad už máme z agregátu | duplicitní |
| Platnost oboru v číselníku | AKKO, `platnostDo` | obor se ruší celostátně | nezobrazeno |
| Ředitel a délka jeho funkce | rejstřík, `reditel` | stabilita vedení | sporná vypovídací hodnota |
| Kdo na veletrhu vystavuje | **jen pro jednu akci**: seznam SOKRATES 1 od OHK Most, oddíl 2.15a; pro ostatní akce v žádném zdroji není | „Bude tam škola, která mě zajímá?“ Jediný podklad, podle kterého by šlo poctivě upozornit na veletrh na stránce školy | podmínky užití pořadatel neuvedl (otevřené), seznam nenese RED IZO a párování na katalog je ruční; pro ostatní akce ho pořadatelé zveřejňují nestejně, část až týden před akcí, část vůbec. Chce se získat od pořadatelů jako součást mediálního partnerství, viz [veletrhy](veletrhy-skol-2027.md) § 7 |
| Kontakty na pořadatele veletrhů | veletrhy, `kontaktni_osoba`, `email`, `telefon`; dohledané kontakty v `data/veletrhy/poradatele-kontakty.json` | žádná | na web nepatří ze stejného důvodu jako kontakt na školu. Soubor s dohledanými kontakty (9 organizací, 15 osob) je v `.gitignore` a čte se jen lokálně při obesílání — jsou to jména, služební e-maily a mobily konkrétních lidí |
| Nepotvrzené termíny veletrhů | veletrhy, 2 z 99 záznamů | „Koná se u nás vůbec něco?“ — všech 14 krajů má k 24. 9. 2026 zobrazitelnou akci, přehled ale není úplný | termín 2026 není potvrzený, u části jde o loňské datum. Zobrazit by znamenalo zopakovat chybu pole `dny_otevrenych_dveri` z § 2.8. Záznamy nesou `cekaNa` s tím, co chybí |

**Dobíhající obor neříká, co se od něj čekalo.** Do 17. 9. 2026 tu stálo, že příznak poslouží jako varování „škola tenhle obor zavírá“ před podáním přihlášky. Měření to vyvrátilo: proti snímku rejstříku k 30. 6. 2026 je **nula z 3 091 nabídek** 1. kola 2026 vedena jako dobíhající. Hrubý join na REDIZO a KKOV dá 29 zásahů, ale **všech 29 je falešných** — pokaždé dobíhá jiná forma nebo délka téhož oboru, typicky dálková nástavba vedle denní. Závěr platí i při nejširší definici druhu školy. Reprodukuje `python3 scripts/dobihajici-obory.py`, doklad `docs/podklady/dobihajici-obory.json`.

Použitelná role je opačná: ze 723 dobíhajících záznamů středních škol se jich **722 v 1. kole 2026 nenabíralo v žádné formě**. Příznak tedy rozliší „obor už se nenabírá“ od „obor škola v tomto roce nevypsala“, což je přesně to, co chybí [dvouletému cyklu nabídky oboru](dvoulety-cyklus-nabidky-oboru.md). Dvě pravidla pro jakékoli použití: **párovat REDIZO + KKOV + forma + délka** (na hrubém klíči je chybovost 100 %) a používat **jen u nabídky, která v zobrazeném ročníku chybí**.

**Jak si vedou absolventi školy: zdroj neexistuje, a to ani mimo projekt.** Rešerše ze 17. 9. 2026 hledala, čím odpovědět na otázku po uplatnění absolventů konkrétní školy. Výsledek je záporný a zapisuje se sem, aby ho nikdo nehledal podruhé.

| Zdroj | Nejjemnější úroveň | Proč nepoužít |
|---|---|---|
| Infoabsolvent.cz (NPI ČR) | obor KKOV × kraj, **ne škola** | není v katalogu otevřených dat, tabulky jsou obrázky v PDF |
| MPSV, pololetní statistiky absolventů | **IZO školy × obor** | jediný nález s IZO, a přesto nepoužitelný, viz níže |
| MPSV, otevřená data „Kvalifikační struktura absolventů“ | okres × kategorie vzdělání | školy v ní nejsou |
| MŠMT, matrika SIMS, přechod na VŠ | kategorie vzdělání × přijímající VŠ | na úrovni školy neexistuje |
| Národní katalog otevřených dat | — | sada „uplatnění absolventů“ ani „nezaměstnanost absolventů“ v katalogu **není** |
| ČSÚ | ČR a kraje | školy nejsou předmětem |

Soubor MPSV nese IZO, a přesto z něj ukazatel udělat nejde: chybí **jmenovatel** (uvádí jen počet absolventů v evidenci úřadu práce, ne počet absolventů školy), okres je okres evidence uchazeče a ne sídlo školy, počty jsou mikroskopické (6 354 z 8 881 řádků má hodnotu 1, medián 6 osob na IZO) a řada se přestala doplňovat po 30. 9. 2024. Rozhodující je pátý důvod: **jmenovatel označuje za nevěrohodný sám jeho správce** — MŠMT píše, že školy do matriky nedoplňují složenou maturitu u celých ročníků a že u 11 % gymnázií se do vysokoškolského studia zapsalo víc absolventů, než jich ten rok maturovalo. Postavit na tom ukazatel by znamenalo tvrdit víc než ministerstvo, které data sbírá.

Zamítnuta je i **krajová míra nezaměstnanosti za skupinu oborů**: odpovídá na otázku o trhu práce v kraji, ne o této škole, a na stránce školy svádí přisoudit kraj škole. Rozbor je v [využití nepoužitých dat](navrh-vyuziti-nepouzitych-dat-2027.md), oddíl 3.1. Rozhodnutí se mění jen novým zdrojem zapsaným sem.

**Duplicity, které je třeba srovnat.** `school_analysis.json` už nese `priority_pcts`, tedy podíl priorit v procentech, a `total_applicants`. Je to totéž, co od 13. 9. 2026 počítáme jako podíl prvních voleb, ale ze staršího zpracování. U 1 550 z 1 602 nabídek se `total_applicants` shoduje s `prihlasky`; rozdíl u zbytku vzniká tím, že data uchazečů neznají zaměření, takže sčítají všechna zaměření jednoho KKOV dohromady. Jako zdroj pravdy platí `prihlasky_priority` z agregátů CERMATu.

## 4. Pasti, které platí napříč zdroji

1. **Zaměření.** Agregáty ho znají, data uchazečů ne. Cokoli počítaného z uchazečů platí za celý KKOV školy.
2. **Přihláška není uchazeč.** Jeden uchazeč podává až tři přihlášky, takže součty napříč obory počítají tytéž děti víckrát.
3. **Škála skóru.** Data uchazečů mají ČJ+MA v rozsahu 0 až 200 %, katalog v rozsahu 0 až 100 bodů. Poměr je dvě ku jedné.
4. **Chybějící údaj není nula.** U indexu obtížnosti se takhle 386 oborů bez dat tvářilo jako nejsnazší.
5. **Data uchazečů zaostávají za souhrny.** Web má přihlášky, kapacity a výsledky za rok 2026, ale data uchazečů jen za rok 2025, a to v předběžné verzi. CERMAT data uchazečů za rok 2026 zveřejnil už 20. 5. 2026; nepřevzali jsme je. Cokoli z uchazečů odvozeného je proto zatím za rok 2025. Do 13. 9. 2026 tu stálo, že data za rok 2026 neexistují.
6. **Malé počty.** 1 586 ze 4 350 oborů má méně než deset přijatých. Minimum a medián jsou tam velmi kolísavé.
7. **Zkrácený název školy z rejstříku není jedinečný.** Index názvů (`nazvy-oboru.json`, pole `skoly`) nese `zkracenyNazev`, a ten je u 97 škol jen „Gymnázium“, u desítek dalších „Obchodní akademie“ nebo „Střední odborné učiliště“. Řádek seznamu s takovým názvem školu neurčí a seskupení podle názvu slije různé školy. Pro zobrazení se bere název s ulicí z katalogu (`nazev_display`), u školy mimo katalog zkrácený název doplněný o ulici z `identifikace.adresa`; seskupuje se vždy podle REDIZO (`nazevSkolyProRadek` v `src/lib/okruhy-oboru.ts`). **Zkratky v katalogovém názvu** („Bezpečnost. práv. akad.“, „AKADEMIA Gy“) mají i data přihlášek a výsledků CERMAT; plný tvar nese jen rejstřík (`identifikace.uplny_nazev`). Od 5. 10. 2026 ho stránka města a okruhy používají u názvů se zkratkou, očištěný o právní formu, obec a adresu (`nazevSkolyKZobrazeni` v `src/lib/mesto-karty.ts`, #363); týká se 171 škol.
8. **Katalog ročníku 2025 nese i nedenní formy se stejným id.** Starší zpracování ročníku 2025 v `schools_data.json` nefiltrovalo formu studia, takže u 29 id stojí vedle denního i dálkové, distanční nebo kombinované studium (v ročníku 2024 u 31 id). Generátor ročníku 2026 (`build-catalogue-2026.py`) od 5. 10. 2026 přenáší ze zdvojení jen denní záznam podle souhrnu CERMAT 2025 (#365). **Známý dluh:** dalších 22 přenesených „nevypsaných“ nabídek 2026 je nedenních bez zdvojení a visí na nich stránky; ročníky 2024 a 2025 zdvojení dál nesou a web je obchází přes `uniqueSchoolIndex`.

## 5. Stav datových sad

Každá datová sada, kterou web nebo analýza používá, má záznam v registru `public/stav_datovych_sad.json`. Registr je jediné místo, které určuje, **které období sady se zobrazuje**. Kód ani dokumenty období napevno neurčují.

### Co registr u každé sady říká

| Pole | Význam |
|---|---|
| `zobrazeno` | Období, které web právě ukazuje, a odkud pochází: soubor, datum stažení nebo platnosti |
| `ocekavano` | Jaké období čekáme, kdy a s jakou jistotou: `znamo` doložené zdrojem, `odhad` se zdůvodněním, `neznamo` |
| `po_prepnuti` | Jakou roli dostanou stará data, například srovnání ročníků |
| `obnovit_nejpozdeji` | U průběžných a ručních sad termín, po kterém jsou data považována za zastaralá |
| `vystupy` | Odvozené soubory, které ze sady vznikají |
| `ukazatele` | Ukazatele ze [slovníku](slovnik-ukazatelu.md), které na sadě stojí; názvy musí přesně odpovídat nadpisům slovníku |
| `kontrola_obdobi` | Soubor a pole, podle kterých se ověří, že období v registru odpovídá skutečným datům |

Ukazatel spočítaný z více sad, například přihlášky na místo, je v oddílu `ukazatele_z_vice_sad`. Zobrazí se z nejstaršího ze zobrazených období těchto sad, takže nikdy nesmíchá kapacitu jednoho roku s přihláškami jiného.

### Pravidla

1. **Staré období se zobrazuje, dokud nové neprošlo přepnutím.** Pokud máme výsledky 2025 a ne 2026, ukazujeme 2025 s rokem 2025. Po přepnutí se rok 2025 ukazuje jen jako historie a kontext vývoje.
2. **Přepíná se sada, ale nabídka si bere nejbližší starší období, které má.** Obor, který škola v novém roce nevypsala, ukáže poslední rok, kdy existoval, a řekne to.
3. **Očekávaný termín se hlídá.** Kontrola varuje, když termín uplynul a sada se nepřepnula, nebo když uplynula lhůta obnovy.
4. **Registr se ručně neupravuje.** Mění se skriptem, aby každé přepnutí mělo záznam v `historie_prepnuti`.

### Postup přepnutí na nové období

1. **Import.** Importní skript nahraje nové období do dat, ale registr zatím ukazuje staré.
2. **Ověření.** Proběhnou kontroly importu, párování nabídek na stabilní identifikátory, dokladové skripty a testy.
3. **Přepnutí.** Skript změní období v registru a zapíše doklad:
   ```
   python3 scripts/stav-datovych-sad.py prepni cermat-vysledky 2027 \
     --kdy 2028-08 --zduvodneni "Výsledky 2027 vyšly v srpnu 2027." \
     --doklad "commit importu, testy prošly"
   ```
   Přepnutí se neuloží, pokud období v registru neodpovídá datům; nelze tak přepnout na rok, který ještě není naimportovaný.

   **Snímek rejstříku MŠMT (`msmt-rejstrik-snimky`): po každém přepnutí, i po převzetí revize téhož čtvrtletí, přegenerujte index názvů a commitněte ho spolu s registrem:**
   ```
   python3 scripts/stav-datovych-sad.py prepni msmt-rejstrik-snimky 2026-09-30 \
     --soubor data/msmt_rejstrik/rssz-2026-09-30.jsonld --doklad "…"
   python3 scripts/build-nazvy-oboru-rejstrik.py
   git add public/stav_datovych_sad.json data/msmt_rejstrik/nazvy-oboru.json
   ```
   Bez toho generátory souběžných přihlášek a kontextu přihlášek záměrně odmítnou běžet, protože index neodpovídá registru. V datové lince i v CI se to projeví jako chyba zpracování, ne jako tiše ztracené názvy oborů. Příkaz `prepni` na tento krok po přepnutí snímku upozorní.
4. **Vrácení.** Když se po přepnutí objeví chyba, jeden příkaz vrátí předchozí období:
   ```
   python3 scripts/stav-datovych-sad.py vrat cermat-vysledky --duvod "chyba v importu"
   ```
5. **Kontrola** běží při každé změně dat a v přípravě nasazení:
   ```
   python3 scripts/stav-datovych-sad.py kontrola
   ```

Přidává-li se nová sada nebo nový ukazatel, zapisuje se do registru ve stejné dávce. Kontrola selže, když ukazatel ze slovníku nepatří žádné sadě.

### Jak se sady aktualizují a co jde automatizovat

U každé sady vede registr v bloku `aktualizace`, odkud nová data přicházejí, jak se pozná, že vyšla, čím se importují, jakou úroveň automatizace sada unese a co musí udělat člověk. Přehled je v druhé tabulce níže.

Zjištění, co zdroje zveřejnily, je automatické a nic nestahuje:

```
python3 scripts/stav-datovych-sad.py zjisti
```

Příkaz pošle na sledované adresy dotaz HEAD. Nezveřejněný soubor vrací 404, přepsaný soubor nové datum `Last-Modified`. Takto se 13. 9. 2026 ukázalo, že CERMAT zveřejnil data o uchazečích za rok 2026 už 20. 5. 2026, že přepsal soubory za roky 2025 i 2026 a že existují agregáty 2. kola, které soupis neznal.

**Doporučené uspořádání automatizace ve třech vrstvách:**

1. **Detekce, týdně, pro všechny sady.** Workflow v GitHub Actions spustí `zjisti` a při novém souboru nebo novém datu změny založí úkol „nová data k převzetí“. Je levná a pokrývá i revize.
2. **Příprava, pro sady s importérem.** Workflow soubor stáhne, spustí import, dokladové skripty a testy a otevře pull request s rozdílem počtů. Stejný vzor už používá obnova seznamu inspekcí.
3. **Převzetí, vždy člověk.** Revize pull requestu, sloučení a `prepni`. Nasazení po sloučení zajistí Vercel.

Plné převzetí bez člověka se nedoporučuje: CERMAT soubory přepisuje i mění jejich strukturu, při revizi dat uchazečů přejmenoval list z „data“ na „Sheet 1“; převzetí dat uchazečů mění doklady v dokumentech; a nové nabídky je nutné párovat, v roce 2026 zůstalo 56 nejednoznačných.

**Co automatizaci dnes brání:**

- **Pull requesty obnovy inspekcí nikdo neslučuje.** Workflow běží každý týden úspěšně, pull request #54 s daty ze 7. 9. 2026 je otevřený od 13. 4. 2026. Web proto ukazuje seznam inspekcí z 11. 2. 2026.
- **Zdroj profilů InspIS zmizel.** Datová sada 70 z otevřených dat ČŠI vrací 404, workflow od 10. 8. 2026 padá a jeho soubor je v pracovním stromu smazaný.
- **Chybí importér jarní fáze.** Pro kapacity a přihlášky před zveřejněním výsledků není udržovaný skript; na jaře 2027 by se data nedala převzít.
- **Generátor extrakcí inspekčních zpráv není v repozitáři.**
- **Zdrojové soubory nejsou v gitu** a výstupy nesou rok v názvu, například `pasma_prijeti_2025.json`; workflow je musí stahovat a přejmenovávat.

### Aktuální stav

<!-- stav-datovych-sad:od -->

_Vygenerováno z `public/stav_datovych_sad.json` dne 2026-10-17. Neupravovat ručně._

| Sada | Použití | Zobrazujeme | Odkud | Zveřejněno, nepřevzato | Čekáme | Kdy | Po přepnutí |
|---|---|---|---|---|---|---|---|
| `cermat-kapacity` | web | 2026 | `PZ2026_kolo1_skolobory_vysledky.xlsx` | — | 2027 | 2027-03, odhad | Srovnání ročníků na stránce oboru. |
| `cermat-prihlasky` | web | 2026 | `PZ2026_kolo1_skolobory_vysledky.xlsx` | — | 2027 | 2027-03, odhad | Srovnání ročníků na stránce oboru. |
| `cermat-vysledky` | web | 2026 | `PZ2026_kolo1_skolobory_vysledky.xlsx` | — | 2027 | 2027-08, odhad | Srovnání ročníků na stránce oboru; výsledky 2025 slouží jako srovnávací zdroj v public/cermat_results_meta.json. |
| `cermat-uchazeci-kolo1` | web | 2026 | `PZ2026_kolo1_uchazeci_prihlasky_vysledky.xlsx` | — | — | 2027-05, odhad | Rok 2025 zůstává pro ověření stability mezi ročníky ve scripts/validate-pasma-prijeti.py a pro vývoj hranice přijetí. |
| `cermat-uchazeci-kolo2` | web | 2026 | `data/PZ2026_kolo2_uchazeci_prihlasky_vysledky.xlsx` | — | — | 2027-06, odhad | Předchozí ročník se nezobrazuje; soubor zůstává v data/ jako doklad. |
| `cermat-polozkova-jpz` | analýza | 2025 | `data/JPZ2025_M6_polozkova_data.xlsx` | 2026 | 2027 | 2027-05, odhad | Není na webu; slouží dokladu teze 4. |
| `cermat-maturita` | web | 2026 | `MZ2026j_SC_skolobory.xlsx` | — | — | 2027-08, odhad | Předchozí jarní ročníky zůstávají ve výstupu; stránka školy z nich počítá počet let nad skupinou oborů. |
| `cermat-maturita-podzim` | web | nic | `Zatím nepřevzato; převezme datová linka úlohou ze souboru MZ{rok}jap (#584).` | — | 2026 | 2026-12, odhad | Stav po podzimu předchozích let zůstává ve výstupu; stránka školy ukazuje jen stav po podzimu téhož roku jako nejnovější jarní výsledky, odděleně od nich. |
| `cermat-jpz-skoly-2017-2023` | nepoužito | nic | `Uzavřená řada, soubory nejsou stažené.` | — | — | neznámo | Nepřepíná se. |
| `msmt-rejstrik-snimky` | web | 2026-09-30 | `data/msmt_rejstrik/rssz-2026-09-30.jsonld` | 2025-06-30, 2025-09-30 | — | 2027-01, odhad | Starší snímky zůstávají pro návaznost oborů mezi roky. |
| `msmt-rejstrik-csv` | web | 2026-02-11 | `data/Rejstrik_skol/SkolyAMista.csv` | — | — | neznámo | Nahrazuje se celý. |
| `msmt-akko` | analýza | 2026-03-08 | `data/AKKO-Kmenové_obory vzdělání (KKOV 5místné).csv` | — | — | neznámo | Nahrazuje se celý. |
| `csi-inspekce` | web | 2026-10-05 | `data/csi_snapshots/csi_inspections_2026-10-05T12-16-15-633Z.json` | — | — | 2026-10neznámo | Starší snímky zůstávají v data/csi_snapshots s manifestem. |
| `csi-extrakce` | web | 2026-06-16 | `data/inspection_extractions.json` | — | — | 2026-11, odhad | Starší zpráva téže školy zůstává sbalená pod novější. |
| `csi-inspis` | web | 2026-02-11 | `data/inspis_school_profiles.json` | — | — | neznámo | Nahrazuje se celý. |
| `doprava-gtfs` | web | 2026-10-15 | `jizdnirady-gtfs.zip` | — | — | 2026-12, odhad | Nahrazuje se celý. |
| `katalog-historie` | web | 2025 | `public/schools_data.json` | — | — | neznámo | Nepřepíná se. |
| `school-analysis-legacy` | nezobrazovat | 2025 | `public/school_analysis.json` | — | — | neznámo | Nepřepíná se. |
| `cermat-kolo2-agregaty` | web | 2026 | `PZ2026_kolo2_skolobory_vysledky.xlsx` | — | 2027 | 2027-09, odhad | Předchozí rok zůstává ve výstupu a na stránce slouží k větě, zda škola 2. kolo vypsala i tehdy. |
| `msmt-harmonogram` | web | 2027 | `src/data/admissions-2027.json` | — | 2028 | 2027-08, odhad | Termíny předchozího ročníku se nezobrazují; soubor zůstává jako doklad, co web ukazoval. |
| `skolni-novinky-rss` | web | prubezne | `public/skoly_feedy.json` | — | prubezne | — | Nepřepíná se. Stará položka se nemaže; po konci platnosti přestane být pozvánkou a zůstane v seznamu novinek. |
| `veletrhy-skol` | web | 2027 | `src/data/veletrhy-2027.json` | — | 2028 | 2027-08, odhad | Akce předchozí sezóny se nezobrazují; soubor zůstává jako doklad, co web ukazoval, a jako podklad pro odhad termínu další sezóny. |
| `cermat-prevod-testu` | web | 2024 | `` | — | 2025 | 2027-09, odhad | Testy předchozího roku zůstávají v TAU; jejich převodní tabulka zůstává v souboru prevod_testu_{rok}.json a může se nabízet dál. |
| `dipsy-kriteria` | web | 2026 | `data/dipsy-kriteria-2026/manifest.jsonl` | — | 2027 | 2027-02, odhad | Kritéria 2026 zůstávají jen jako historie; pro rok 2027 se nesmí tiše použít. |
| `ruian-kraje` | web | 2026-09-27 | `src/data/mapa-kraju.json` | — | — | neznámo | Nahrazuje se celý. |
| `kriteria-konzervatori-odkazy` | web | 2027/2028 | `src/data/kriteria-konzervatori-2027.json` | — | 2028/2029 | 2027-10, odhad | Odkazy na starší školní rok se nahradí novými; staré se nezobrazují. |

#### Aktualizace a automatizace

| Sada | Automatizace | Jak zjistíme nová data | Import | Co musí udělat člověk |
|---|---|---|---|---|
| `cermat-kapacity` | jen detekce | HTTP HEAD: před zveřejněním 404, po revizi nové Last-Modified; katalogová stránka vypisuje dostupné roky. | Chybí udržovaný importér pro fázi před výsledky. scripts/import_cermat_2026_real.py je podle docs/aktualizace-kalendar-data-2027.md zastaralý; scripts/refresh_cermat_data.py čte až soubor výsledků. | Napsat importér kapacit a přihlášek pro jarní fázi, pak revize importu a přepnutí. |
| `cermat-prihlasky` | jen detekce | HTTP HEAD: před zveřejněním 404, po revizi nové Last-Modified; katalogová stránka vypisuje dostupné roky. | Chybí udržovaný importér pro fázi před výsledky. scripts/import_cermat_2026_real.py je podle docs/aktualizace-kalendar-data-2027.md zastaralý; scripts/refresh_cermat_data.py čte až soubor výsledků. | Napsat importér kapacit a přihlášek pro jarní fázi, pak revize importu a přepnutí. |
| `cermat-vysledky` | příprava | HTTP HEAD a katalogová stránka, stejně jako u kapacit. | scripts/refresh_cermat_data.py --input-dir s výsledky aktuálního a předchozího roku; kontroluje hlavičky, kolize, rozsah skóre a součet priorit a ukládá sha256 a datum platnosti. | Stáhnout oba soubory, spustit import a testy, zrevidovat rozdíly počtů a přepnout. |
| `cermat-uchazeci-kolo1` | příprava | HTTP HEAD a katalogová stránka Datové soubory. | scripts/build-pasma-prijeti.py, scripts/build-soubeh-prihlasek.py, scripts/build-kontext-prihlasek.py, po pásmech scripts/build-simulator-pasma.py (index simulátoru, čte i kritéria a katalog), po kontextu a souběhu scripts/build-okruhy-oboru.py (okruhy oborů a souběžné přihlášky podle obce, issue #277; oblasti přihlášek ze sloučených dat zobrazeného roku a dvou let před ním, linka je k novému souboru stáhne); doklad stability mezi ročníky scripts/validate-pasma-prijeti.py --rocniky STARY-NOVY. Výstupy nesou rok v názvu, registr ho drží zástupným {obdobi}, ne napevno. Pozor: scripts/enrich_schools_data.py čte sloupce podle pozice a s textovým příznakem přijetí by počítal chybně; datová linka ho nespouští a katalogové minimum se na webu nezobrazuje. | Převzetí mění čísla v dokladech tezí a na webu, proto revize výsledků validace před přepnutím. |
| `cermat-uchazeci-kolo2` | jen detekce | HTTP HEAD. | scripts/build-pro-novinare.py (balíček uchazečů a souhrn pro /pro-novinare); vstup se ověřuje otiskem proti zobrazenému období. | Stáhnout soubor do data/, přepnout období příkazem prepni se --soubor (zapíše otisk), přegenerovat balíčky pro novináře a zkontrolovat čísla na /pro-novinare. |
| `cermat-polozkova-jpz` | jen detekce | HTTP HEAD pro šest testů. | Jen dokladový výpočet v scripts/validate-pasma-prijeti.py. | Není na webu, převzetí podle potřeby analýzy. |
| `cermat-maturita` | příprava | HTTP HEAD a katalogová stránka. | scripts/build-maturita-skoly.py; v datové lince zpracovatel cermat-maturita stáhne k jarnímu souboru tři předchozí jarní ročníky a doplní je do stávajícího výstupu. Stav po podzimu (jap) vede samostatná sada cermat-maturita-podzim (#584). | Schválit úlohu, zkontrolovat počty v pull requestu, přepnout období v registru. |
| `cermat-maturita-podzim` | příprava | HTTP HEAD a katalogová stránka. | scripts/build-maturita-skoly.py --podzim; v datové lince zpracovatel cermat-maturita doplní do stávajícího public/maturita_skoly.json samostatný klíč stav_po_podzimu, jarní řadu nemění (pojistka v lince). | Schválit úlohu, zkontrolovat počty v pull requestu, přepnout období v registru. |
| `cermat-jpz-skoly-2017-2023` | neaktualizuje se | — | — | Uzavřená řada. |
| `msmt-rejstrik-snimky` | příprava | HTTP HEAD na adresu snímku ke konci čtvrtletí. Složka nese identifikátor ročníku, který se každý rok mění (e9c07729… pro 2025, 250d6b3f… pro 2026); na přelomu roku ho je nutné dohledat v Národním katalogu otevřených dat. | Soubory se ukládají do data/msmt_rejstrik/; zpracování scripts/enrich-continuity-registry.py a scripts/build-navaznost-notes.py. | Jednou ročně dohledat identifikátor nového ročníku. Po každém přepnutí snímku spustit scripts/build-nazvy-oboru-rejstrik.py a commitnout data/msmt_rejstrik/nazvy-oboru.json; bez toho generátory souběhu a kontextu přihlášek odmítnou běžet. |
| `msmt-rejstrik-csv` | ruční | Nelze, export z webové aplikace. | scripts/validate-pasma-prijeti.py čte SkolyAMista.csv pro převod IZO na REDIZO. | Doporučeno nahradit čtvrtletním snímkem JSON-LD, který nese IZO i REDIZO; sada by pak zanikla. |
| `msmt-akko` | ruční | Nesledováno. | Žádný. | Stáhnout při změně číselníku. |
| `csi-inspekce` | plná | Workflow CSI Weekly Refresh každé pondělí, poslední úspěšný běh 7. 9. 2026. | scripts/process-csi-data.js, snímek s manifestem a rozdílem. | Revidovat a sloučit pull request. Chybí jen tento krok. |
| `csi-extrakce` | plná | Týdenní workflow CSI Weekly Refresh po změně seznamu inspekcí vybere zprávy bez shrnutí (inspekce/scripts/vyber_chybejici.py); datová linka hlásí školy s nezpracovanou novější inspekcí a nesloučený pull request. | inspekce/scripts/run_production.sh (manifest, PDF, text, extrakce, export); týdně dílčí běh v csi-weekly-refresh.yml modelem claude_haiku_4_5, nejvýš 60 zpráv. Shrnutí na webu jsou z modelů claude_haiku_4_5, openrouter_pony_alpha a stealth_space_bunny_alpha v tomto pořadí (WEB_MODELY). | Přečíst vzorek shrnutí z tabulky v pull requestu proti zprávě ČŠI a pull request sloučit. |
| `csi-inspis` | ruční | Datová sada 70 z otevřených dat ČŠI zmizela: stránka vrací 404 a v seznamu sad chybí. Workflow InspIS Weekly Refresh proto padá od 10. 8. 2026; pull request #34 s daty z 3. 8. 2026 je otevřený od 16. 2. 2026. | scripts/import-inspis-data.js | Najít nový zdroj profilů InspIS, nebo workflow vypnout. Soubor workflow je v pracovním stromu smazaný, necommitováno. |
| `doprava-gtfs` | příprava | Zdroj vychází denně, linka proto sleduje období jízdního řádu (aktualizace.obdobi = jizdni-rad): úloha vznikne v týdnu po celostátní změně druhou neděli v prosinci. | Datová linka (zpracovatel doprava-gtfs) stáhne GTFS a scripts/build_transit_graph_v2.py postaví data/transit_graph.json jen ze spojů prvního školního pondělí nového jízdního řádu; pokrytí kontroluje proti grafu na webu. Zastávky škol v data/school_locations.json přepočte na nový graf (scripts/prepocet_zastavek_skol.py). | Schválit úlohu linky, sloučit její PR (graf a přepočtené zastávky škol) a přepnout sadu příkazem stav-datovych-sad.py prepni doprava-gtfs <období>. Našeptávač public/pid_stops_compact.json linka neobnovuje (scripts/build_pid_stops_compact.py). |
| `katalog-historie` | neaktualizuje se | — | — | Nepřepíná se. |
| `school-analysis-legacy` | neaktualizuje se | — | — | Generátor není dohledaný, soubor nejde aktualizovat, jen nahradit katalogem. |
| `cermat-kolo2-agregaty` | příprava | HTTP HEAD. | scripts/build-druhe-kolo.py; v datové lince zpracovatel cermat-kolo2-agregaty stáhne k souboru 2. kola i výsledky 1. kola téhož roku a doplní ročník do stávajícího výstupu. | Schválit úlohu, zkontrolovat počty v pull requestu a přepnout období v registru. |
| `msmt-harmonogram` | ruční | Ruční kontrola stránky MŠMT o přijímání na střední školy. Adresy souborů nesou ročník i měsíc vydání, takže se mění celé; HTTP HEAD na starou adresu nová data neodhalí. | Ruční opis do src/data/admissions-2027.json. Čte ho stránka přijímaček a hlavní stránka (termín zveřejnění kritérií). | Po vydání harmonogramu na další přijímací řízení opsat termíny do nového souboru, přepnout období a zkontrolovat věty na hlavní stránce. |
| `skolni-novinky-rss` | plná | Podmíněný požadavek na feed (ETag, If-Modified-Since); stav zdroje je v tabulce skola_feed. | scripts/sklizec-novinek.py vyrobí dávku, scripts/skolni-novinky-zapis.mjs ji zapíše do databáze. | Žádný pro běžný provoz. Vadnou položku, zdroj nebo celou třídu vypne přepínač v tabulce skola_prepinac; změna pravidel klasifikace jde přes pull request. |
| `veletrhy-skol` | ruční | Ruční kontrola webů pořadatelů plus nahlášení z formuláře /veletrhy/nahlasit. Jednotný celostátní kalendář veletrhů SŠ neexistuje. | Ruční zápis do src/data/veletrhy-2027.json. Nahlášení z formuláře se zapisuje až po ověření termínu na stránce pořadatele. | Před sezónou projít weby pořadatelů, doplnit potvrzené termíny a rozepsat série na jednotlivá města. Průběžně vyřizovat nahlášení z formuláře. |
| `cermat-prevod-testu` | ruční | Ručně: nabídka testů v TAU se načítá až po souhlasu s cookies, strojově ji nečteme. | python3 scripts/build-prevod-testu.py | Po přepnutí cermat-uchazeci-kolo1 spustit build-prevod-testu.py; jednou ročně zkontrolovat, jestli TAU nepřidalo nový rok. |
| `dipsy-kriteria` | ruční | python3 scripts/dipsy-kriteria-scan.py --rok 2027 --redizo … (jen dotaz po jedné škole) | scripts/dipsy-kriteria-sber.py, přepis úsporným schématem, pak python3 scripts/build-kriteria-prijeti.py | Před placeným přepisem ověřit rozpočet (limit 10 USD, docs/podklady/dipsy-kriteria-rozpocet-10-usd-2026.md). |
| `ruian-kraje` | ruční | Nesledováno: soubor se přegenerovává denně, změna hranic kraje je vzácná a přišla by zákonem. | scripts/build-mapa-kraju.mjs --vstup 1/VUSC_P.shp --stazeno RRRR-MM-DD | Při změně hranic krajů stáhnout zip (asi 250 MB), rozbalit VUSC_P a spustit skript. |
| `kriteria-konzervatori-odkazy` | ruční | Ručně: každá škola vyhlašuje kritéria na vlastním webu. | Ruční úprava src/data/kriteria-konzervatori-2027.json po ověření odkazů, přepis skriptem scripts/kriteria-konzervatori-prepis.py s ruční kontrolou. | Jednou ročně (říjen) projít weby konzervatoří, ověřit letopočet školního roku ve vyhlášení, přepsat odkazy a kritéria a přepis zkontrolovat proti dokumentům škol. |

<!-- stav-datovych-sad:do -->

## 6. Jak přidat zdroj nebo sloupec

1. Zapiš zdroj do oddílu 1 s původem, rozsahem, klíčem a četností aktualizace.
2. Vypiš jeho sloupce do oddílu 2 včetně těch, které nepoužiješ. Sloupec, který v soupisu chybí, nikdo podruhé nenajde.
3. U každého sloupce napiš otázku rodiče, na kterou by šel použít. Když žádná není, napiš to.
4. Nepoužité sloupce s reálnou hodnotou přidej do oddílu 3.
5. Zapiš sadu do registru `public/stav_datovych_sad.json` s obdobím, očekávaným termínem a rolí starých dat, viz oddíl 5.
6. Zavádíš-li z toho ukazatel, zapiš ho do [slovníku ukazatelů](slovnik-ukazatelu.md) dřív, než ho zobrazíš, a v registru ho přiřaď sadě.

## 7. Historie

| Verze | Změna |
|---|---|
| 1.42 | Nedenní nabídky 1. a 2. kola v `src/data/obory-bez-jpz-2026.json` (pole `nedenni`, sloupec `FORMA VZDĚLÁVÁNÍ` jako zdroj nedenní nabídky; projekt #593, E1). |
| 1.41 | Stav maturity po podzimním období (`MZ{rok}jap`): nová sada `cermat-maturita-podzim`, blok společné části se používá, předmětové bloky ne (oddíl 1, oddíl 2.11, oddíl 5; #584). |
| 1.40 | Oddíl 2.13a: přepis kritérií konzervatoří (pole `kriteria`, `kriteriaPoznamka`, `prepis`; etapy 2 a 3 #504); zamítnuté údaje přepisu zapsány. |
| 1.39 | Nový zdroj: odkazy na kritéria přijetí konzervatoří z webů škol (oddíl 1, oddíl 2.13a, #504); všechna pole použita, obsah kritérií soubor nenese. V registru není podle mandátu #504 (sada `dipsy-kriteria` beze změny do únorové etapy #181). |
| 1.38 | Oddíl 2.19: pole `obor_doplneny` (obor doplněný školou do nabídky 2027, #541), jen uloženo, web ho nečte; žádný nový sloupec zdroje. |
| 1.37 | Nový zdroj: seznamy vystavovatelů od pořadatelů veletrhů (oddíl 1, oddíl 2.15a). První je seznam SOKRATES 1 od OHK Most (27. 10. 2026, 28 škol a 3 firmy), zaslaný v rámci mediálního partnerství a zveřejněný i na webu pořadatele. Oprávnění k zobrazení otevřené, v registru zatím není, web z něj nic nezobrazuje. Oddíl 2.15 a 3 opraveny: seznam vystavovatelů už „v žádném zdroji“ není, existuje pro jednu akci. |
| 1.36 | Oddíl 2.4 a 2.19a: název školy v portálu pro školy z `identifikace.uplny_nazev` rejstříku (po ruční opravě, před katalogem), #515; tři ruční opravy názvu, které rejstřík nese shodně, odstraněny, seznam prázdný; žádný nový sloupec zdroje. |
| 1.35 | Oddíl 2.10: soubor nabídek bez JPZ nese identitu škol z rejstříku pro školy mimo katalog (etapa 3b, issue #244); oddíl 2.4 `typZrizovatele` a kód okresu nově i pro web. |
| 1.34 | Oddíl 2.18: Clarity i na stránkách škol a oborů, události čtení a rozbalení oddílů (#386); web z nich nic nezobrazuje. |
| 1.33 | Oddíl 2.10: odvozený soubor `src/data/obory-bez-jpz-2026.json`, který od etapy 3a (issue #244) čte web; žádný nový sloupec zdroje. |
| 1.34 | Oddíl 4: past 8, nedenní formy se stejným id v katalogu 2025 a jejich přenos do ročníku 2026 (#365). |
| 1.32 | Nový zdroj 2.18 Microsoft Clarity, souhrny chování na simulátoru (#329); web z něj nic nezobrazuje. |
| 1.30 | Oddíl 4, past 7: úplný název školy z rejstříku pro zobrazení u názvů se zkratkou (#363); oddíl 2.4 `identifikace.uplny_nazev` nově i pro web. |
| 1.29 | Oddíl 2.10: souhrny 1. kola nesou i ročník 2024 (`PZ2024_kolo1_skolobory_vysledky.xlsx`, rozhodnutí vlastníka 3. 10. 2026 v #277). Žádný nový sloupec. |
| 1.28 | Oddíl 4: past 7, zkrácený název školy z rejstříku není jedinečný (okruhy a další obory na stránce města ukazovaly „Gymnázium / Gymnázium“). Žádný nový zdroj ani sloupec. |
| 1.27 | Oddíl 2.10: odvozený soubor `okruhy_oboru_{rok}.json` (okruhy oborů, souhrn po obcích), žádný nový sloupec. |
| 1.26 | Oddíl 2.2: data uchazečů 1. kola 2024 stažena (revize s REDIZO) pro rozbor okruhů oborů; žádný nový sloupec, web beze změny. |
| 1.25 | Oddíl 2.14: zprávy z výpisu aktualit se zobrazují na stránce školy s označením zdroje a výhradou ke čtení. |
| 1.24 | Oddíl 2.14: výpis aktualit v provozu sklízeče jako zdroj `typ` html a tinyfish (registr `public/skoly_vypisy.json`), pole výpisu a co z nich nebereme; na stránce školy zatím skryté. |
| 1.23 | Oddíl 2.14 doplněn o výpis aktualit a sitemap u škol bez kanálu novinek (sonda 1. 10. 2026, [rozbor](sonda-mimo-rss-2026.md)): zatím jen změřené a zobrazené v nezalistovaném prototypu, ne v provozu. |
| 1.22 | Index simulátoru `public/simulator_pasma_{rok}.json` jako odvozený výstup dat uchazečů (2.2) a blok `pravidla` (počet přihlášek) v harmonogramu MŠMT (2.13). Žádný nový zdroj ani sloupec. |
| 1.21 | Kritéria přijetí: portál pro školy jako zdroj se strukturovaným zadáním (`portal_kriteria.struktura`) a soubor předvyplnění `kriteria_predvyplneni_{rok}.json` z dosud zahazovaných polí přepisu (maxima JPZ, pravidla při rovnosti); zbylá pole schématu přepisu zvážena a zamítnuta (oddíl 2.16). |
| 1.20 | Hranice krajů z RÚIAN (oddíl 2.17) jako nový zdroj pro mapu krajů na `/veletrhy`: kód NUTS 3 a geometrie používané, název kraje, kód VÚSC a kód REGS ne. Zamítnut kartogram podle počtu akcí a přepočet na obyvatele. |
| 1.19 | Místní sběr všech 3 091 nabídek katalogu 1. kola 2026: 3 089 platných PDF, dvě oddělené chyby (nulový soubor a rozpor REDIZO). Textová vrstva, OCR a sedm modelových návrhů se uchovávají mimo git; ověřený bodovací postup a veřejný import zůstávají zvláštní krok. |
| 1.18 | Rešerše veletrhů 24. 9. 2026 (Exa po krajích, Parallel FindAll): 95 záznamů místo 47, zobrazitelných 77 místo 41. Souhrnné záznamy sérií (Úřad práce ve Středočeském kraji, Ústecký kraj, Vysočina, Uherské Hradiště a Vsetín) rozepsány na jednotlivá města. Opraveny Opava (potvrzena, dvoudenní), Kolín (potvrzen webem místa konání), Hitparáda (termín doložen u pořadatele, místo 2026 neuvedeno). Zapsáno, co se počítá za web pořadatele. |
| 1.17 | Doplněn lokální pilot 100 PDF DiPSy 2026, z toho 91 s alespoň 100 znaky přímo extrahovaného textu a devět po OCR. Prototyp portálu čte nabídky DiPSy pro výběr oboru; nepřebírá z nich bodování do veřejného katalogu a registr datových sad se zatím nemění. |
| 1.16 | Přidány veřejné karty a přílohy DiPSy jako dosud neimportovaný zdroj: soupis polí, vazba na `source_id`, rozdíl mezi příznakem školní zkoušky a skutečným bodováním v PDF, další veřejné statistiky a kola. Ověřeno, že dotaz na 2027 může vrátit karty 2026; samotný stav HTTP nestačí. |
| 1.15 | Zapsáno, proč kontaktní sloupce zůstávají ve zdrojovém sešitu veletrhů: jsou to pracovní kontakty publikované na oficiálních webech pořadatelů a na stránku se nedostanou. Pravidlo z verze 1.13 se tím zúžilo na zobrazení, ne na zdroj. |
| 1.14 | Dohledání termínů na webech pořadatelů rozšířilo veletrhy z 39 na 47 akcí, z toho 41 zobrazitelných; pokrytí stouplo z devíti na **všech čtrnáct krajů**. Zavedeny tři stupně doloženosti termínu místo dvou: k `terminPotvrzen` přibyly `terminPribligny` (pořadatel uvádí rozsah, ne harmonogram) a `zdrojJenAgregator` (termín z agregátoru, web pořadatele ho neuvádí). Vzniklo z oponentury: přepis „~21.–30. 11. dle okresů“ na souvislý potvrzený termín tvrdil víc, než zdroj říká. |
| 1.13 | Veletrhy a přehlídky středních škol jako nový zdroj (oddíl 2.15): 25 pořadatelů rozepsaných na 39 jednotlivých akcí. Zavedeno oddělení ověřeného pořadatele od potvrzeného termínu — sloupec `overeno` v xlsx znamená to první, ne druhé, takže odvozený soubor nese vlastní `terminPotvrzen` a zobrazuje se 29 z 39 akcí. Zváženo a zamítnuto: `priorita` (pořadník pro obesílání, na webu by se spletl s řazením akcí), `kontaktni_osoba`, `email`, `telefon` (na web nepatří stejně jako kontakt na školu), `typ_poradatele` a interní poznámky. Do oddílu 3 přibyly tři položky, z toho záporný nález o tom, že seznam vystavovatelů neexistuje v žádném zdroji. |
| 1.12 | Index názvů z rejstříku nese oddíl `identifikace` (plný název, IČO, adresa sídla středních škol a konzervatoří) pro hlavičku vstupu do portálu pro školy. Zváženo a zamítnuto: `reditel` a `emaily` (osobní údaje, k poznání školy nejsou potřeba), `mistaVyuky` (pro identifikaci stačí sídlo), ID datové schránky z CSV (nic nepřidá k IČO a REDIZO). |
| 1.11 | Příznak `dobihajiciObor` se poprvé používá na webu: `build-dobihajici-obory.py` vyrábí `public/dobihajici_obory.json` a stránka školy jím v bloku „Obory z dřívějších let“ odlišuje obor, který se už nenabírá, od oboru, který škola v tomto roce jen nevypsala. Párování REDIZO + KKOV + denní forma + délka; nula dobíhajících mezi vypsanými nabídkami tím zůstává respektovaná. Soubor doplněn do výstupů sady `msmt-rejstrik-snimky`. |
| 1.10 | Zapsán **záporný nález o absolventech** (oddíl 3): na otázku, jak si vedou absolventi konkrétní školy, nemá odpověď žádný z šesti prověřených veřejných zdrojů. Soubor MPSV nese IZO, ale chybí mu jmenovatel a ten sám MŠMT označuje za nevěrohodný; krajová míra nezaměstnanosti za skupinu oborů zamítnuta, protože popisuje trh práce v kraji, ne školu. Rešerše ze 17. 9. 2026 tím přestává žít jen v návrhu. |
| 1.9 | Harmonogram přijímacího řízení MŠMT (`src/data/admissions-2027.json`) zapsaný jako zdroj, protože z něj od 17. 9. 2026 čerpá i hlavní stránka, a jako sada `msmt-harmonogram` v registru; termíny se opisují z webu MŠMT ručně, detekce nového ročníku dotazem HEAD nejde. |
| 1.8 | Maturitní výsledky přes datovou linku do `public/maturita_skoly.json`; zpracovatel sady `cermat-maturita`. |
| 1.7 | Kontext přihlášek po oborech (`kontext_prihlasek_{rok}.json`), web škol z rejstříku (`skoly_web.json`), kraj a body přijatých po předmětech v souhrnech. |
| 1.6 | Souhrny 1. kola po ročnících v `souhrny_kolo1.json`: přijatí podle priority, konající, průměrná percentilová umístění přijatých a uchazečů, oficiální percentil nejnižšího přijatého. |
| 1.5 | Úplný soupis 91 sloupců souboru výsledků, druhé kolo a párování nabídek mezi koly. Opravena nepravdivá tvrzení o nejnižším přijatém výsledku a o přijatých podle priority 2026. |
| 1.4 | Doplněna aktualizace a automatizace datových sad, příkaz `zjisti`, agregáty 2. kola jako nový zdroj; opraveno tvrzení, že data uchazečů 2026 nevyšla. |
| 1.3 | Doplněn oddíl 5 o stavu datových sad: registr období, očekávaných termínů a přepínání, kontrolní skript. |
| 1.2 | Doplněn odvozený soubor pásem přijetí; výsledky všech uchazečů už nejsou nevyužité. |
| 1.1 | Doplněny maturitní výsledky a školní agregáty JPZ 2017–2023, tedy ověřené zdroje, které nejsou stažené v repozitáři. První verze je vynechala, protože vznikla procházením adresáře `data/`. |
| 1.0 | První soupis. Vznikl po zjištění, že tři použitelné údaje ležely nepoužité ve zdrojích, které projekt už zpracovával. |
