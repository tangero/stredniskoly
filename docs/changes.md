# Změny chování

Záznam změn chování systému: požadavek, co se změnilo a proč, datum. Nejnovější nahoře.

## 2026-12-21: Poučení týdne v #559 (#559, etapa E4)

- **Požadavek:** projekt #559, etapa E4; vlastník 21. 12. 2026 zvolil variantu A (rozšíření ponaučení z #521).
- **Co:** týdenní ponaučení (`scripts/prehled/ponauceni.mjs`) bere navíc regrese v produkci a nové opakované nálezy
  review. Režim `--souhrn` skládá středeční souhrn týdne (co selhalo, jaké poučení a kde), který rutina vloží do #559.
- **Proč:** jeden sběr signálů o selhání místo dvou; poučení z regresí a opakovaných nálezů má své místo.

## 2026-12-03: Plánovač opravdu spouští cron-job.org (#461, #620)

- **Požadavek:** vlastník 3. 12. 2026 (chodila upozornění z Better Stacku); bez nového issue.
- **Co:** vlastník založil na cron-job.org úlohu, která každých 5 minut spouští workflow Plánovač. Kód se neměnil.
  Za prvních 10 hodin byla největší mezera mezi kontrolami dostupnosti 8 minut.
- **Proč:** cron-job.org Plánovač od jeho zavedení ani jednou nespustil a kontroly běžely jen podle zpožďovaného plánu GitHubu, takže
  heartbeat s tolerancí 15 minut hlásil výpadek hlídání několikrát denně.

## 2026-11-20: nezalistovaný prototyp rozložení stránky města (varianta B)

- **Požadavek:** vlastník v rozhovoru 20. 11. 2026 (uložit rozdělanou práci z 8. 10. 2026 do PR); bez issue.
- **Co:** adresa `/mesto/{město}?varianta=b` se v `next.config.ts` (rewrite `beforeFiles`) přepíše na
  `/prototyp/mesto/{město}`. Ve velkém městě se seznam oborů otevře až po výběru směru dlaždicí, filtry platí
  uvnitř zvoleného směru, střední město ukáže dlaždice a seznam nechá otevřený, malé zůstává u rozbalených karet.
  Stránka nese `noindex`, není v sitemapě a nevede na ni odkaz. Veřejná stránka `/mesto/{město}` se nemění.
  Popis v `docs/navrh-prehled-oboru-ve-meste-2027.md`, oddíl 15.
- **Proč:** zkouška rozložení před rozhodnutím, zda veřejnou stránku města přestavět.

## 2026-10-19: týdenní souhrn signálů v administraci (#528)

- **Požadavek:** issue #528 (zdroj: vlastník, 19. 10. 2026), varianta „z artefaktu workflow“ bez databáze,
  nových secrets a nových volání Matomo nebo CrUX z webu.
- **Co:** `scripts/signaly_tyden.py` má přepínač `--json` a workflow Signály týdně přidává do artefaktu
  `souhrn.json` se stejným obsahem jako Markdown bez hledaných výrazů (z hledání bez výsledku jen počet návštěv
  a výrazů). CrUX se stahuje jednou pro text i JSON (`signaly_crux.rychlost`). Přehled provozu `/admin/provoz`
  má v oddílu 5 kartu Signály týdně: posledních nejvýš 13 běhů jako zarovnaný seznam (návštěvy, zobrazení,
  hledání bez výsledku, odkaz na běh), poslední týden rozbalený na nejnavštěvovanější a nejrychleji rostoucí
  stránky (top 5), události a rychlost. ZIP artefaktu rozbaluje `node:zlib` bez nové závislosti. Chyba API,
  chybějící nebo vypršelý artefakt, neúspěšný běh a chybějící oprávnění tokenu se ukážou jako poznámka.
- **Proč:** vlastník chce souhrn signálů i v administraci, stručně a s předchozími týdny.

## 2026-10-19: oddíl Rychlost z CrUX v týdenním souhrnu signálů (#326, etapa 2)

- **Požadavek:** projekt #326, etapa 2; rozhodnutí vlastníka z 19. 10. 2026 udělat jen CrUX, Search Console zatím neřešit.
- **Co:** nový `scripts/signaly_crux.py` stáhne z Chrome UX Report API p75 metrik LCP, INP a CLS pro origin a pět
  hlavních typů stránek (titulka, škola, obor, město, simulátor), telefon i počítač (12 dotazů, prodleva 1 s).
  `scripts/signaly_tyden.py` vloží oddíl Rychlost hned za úvod souhrnu (aby se vešel do zkrácené zprávy pro
  Telegram), do plné verze i do artefaktu. Workflow Signály týdně předává secret `CRUX_API_KEY`. Bez klíče nebo
  při odmítnutí se oddíl vynechá s poznámkou; adresa bez dat v CrUX (404) má řádek „bez dat“. Popis polí
  v `docs/zdroje-dat.md`, oddíl 2.21.
- **Proč:** zadání chce v souhrnu rychlost stránek u skutečných uživatelů pro hlavní typy stránek (K8).

## 2026-10-19: oprava týdenního souhrnu signálů z Matomu (#326, etapa 1b)

- **Požadavek:** projekt #326; workflow Signály týdně při každém běhu spadl na `HTTP Error 400` bez hlášky.
- **Co:** příčinou byl chybný název metody `Actions.getSiteSearchNoResultKeyword` (správně
  `Actions.getSiteSearchNoResultKeywords`), na který Matomo 5 odpovídá HTTP 400. `scripts/signaly_tyden.py` nově
  při chybě přečte tělo odpovědi a vypíše klíč dotazu, metodu a hlášku Matomo (bez tokenu, nejvýš 300 znaků).
  Odmítnutý dotaz nepřeruší souhrn: jeho oddíl se vynechá s poznámkou. Skript skončí chybou, jen když Matomo
  odmítne všechny dotazy (například neplatný token).
- **Proč:** souhrn nikdy nedorazil a z logu nešlo poznat, který dotaz selhal.

## 2026-10-18: týdenní ponaučení ze selhání agentů (#521)

- **Požadavek:** issue #521, rozhodnutí vlastníka z 18. 10. 2026 převzít z Harness² ponaučení podložená výsledky:
  pravidla pro AI se mají zlepšovat podle doložených selhání práce agentů, o změně rozhoduje vlastník. Model návrhů
  podle odpovědi vlastníka: Codex od OpenAI přes OpenRouter.
- **Co:** týdenní přehled má oddíl „Ponaučení“ (`scripts/prehled/ponauceni.mjs`): signály selhání agentů za týden
  (PR s `potrebuje-cloveka`, kola oprav z review u sloučených PR, PR zavřená bez sloučení, komentáře vlastníka
  a „Odpověď vlastníka“, neúspěšné kontroly a review s nálezy), selhání prostředí zvlášť a nepočítaná, a nejvýš 3 návrhy
  změny `CLAUDE.md` nebo skillu s doklady a navrženým zněním. Návrh bez dvou dokladů nebo věcné škody, s vymyšleným
  dokladem nebo už navržený či zamítnutý se nepodá. Evidence ve stavovém komentáři issue „Ponaučení: evidence návrhů“,
  rozhodnutí vlastník zapíše řádkem `zamítnuto: <klíč>` / `přijato: <klíč>`. Do Telegramu jedna věta. Workflow dostal
  `issues: write` (jen evidence) a `OPENROUTER_API_KEY`; `contents` zůstává čtení. Popis v `docs/spoluprace-na-githubu.md`, oddíl 5b.
- **Proč:** selhání agentů nechávají stopy, ale nikdo je soustavně nevyhodnocoval, takže se stejná chyba opakovala
  (například převzetí tvrzení agenta bez ověření v datech, #516).

## 2026-10-17: kontrola párů 1. a 2. kola shodou ID_SO (#516)

- **Požadavek:** interní zadání #516 a odpověď vlastníka z 17. 10. 2026 („jen kontrola shody“).
- **Co:** `scripts/build-druhe-kolo.py` (nové funkce `rozpory_id_so` a `vypis_rozpory_id_so`) i
  `scripts/build-obory-bez-jpz.py` u každého páru nabídek 1. a 2. kola ověří, že oba řádky mají shodné `ID_SO`
  (pokud je vyplněné), a rozpor vypíší jako varování. Párování ani výstupy se nemění: `public/druhe_kolo.json`
  a `src/data/obory-bez-jpz-2026.json` jsou po přegenerování bajtově shodné, rozporů je 0.
- **Proč:** `ID_SO` označuje obor na škole, ne nabídku se zaměřením; jako párovací klíč by nepřidal žádný pár
  (u oborů bez zkoušky by přidal 12 chybných). Jako nezávislá kontrola ale odhalí případný chybný pár.

## 2026-10-17: úřední název školy v portálu z rejstříku MŠMT (#515)

- **Požadavek:** issue #515, rozhodnutí vlastníka ze 17. 10. 2026: portál pro školy má brát úřední název z rejstříku
  MŠMT, ne z katalogu.
- **Co:** nadpis profilu (`/pro-skoly/profil`), přepínač škol, `/pro-skoly/kriteria` a titulky issue a zprávy
  z `/api/portal/ucet` a `/api/portal-skoly` (`getNazevSAdresou`, `nazev_s_adresou` v `src/lib/portal-skol.ts`) berou
  název v pořadí ruční oprava → úplný název z rejstříku (`identifikace.uplny_nazev` v `data/msmt_rejstrik/nazvy-oboru.json`)
  → dosavadní katalogový název s ulicí a obcí (škola mimo rejstřík). K názvu z rejstříku se ulice ani obec nepřidávají,
  sídlo už obsahuje. Veřejná stránka školy, adresy stránek (slug) a zkrácený název v katalogu se nemění.
- **Ruční opravy (odpověď vlastníka 18. 10. 2026):** tři opravy názvu (600007243 #476, 600005089 #319, 600171388 #374),
  které rejstřík od snímku k 30. 9. 2026 nese shodně, jsou odstraněné ze `src/data/opravy-nazvu-skol.json`; soubor
  a mechanismus zůstávají pro budoucí výjimky. Nadpis stránky školy i portál ukazují týž název z rejstříku. E-maily
  s přihlašovacím odkazem, stránka pozvánky a administrace (`getNazevSkoly`) u těchto tří škol nově ukážou zkrácený
  název z katalogu jako u ostatních škol. Testy mechanismu oprav běží na smyšlených datech v dočasném adresáři.
- **Odkaz na stránku školy v issue z `/api/portal-skoly`:** slug se skládá ze zkráceného názvu v katalogu stejně
  jako na stránce školy (`getAdresaStrankySkoly` v `src/lib/portal-skol.ts`, `adresaPrehledu`), ne z `getNazevSkoly`;
  s ruční opravou by vznikl jiný slug, než má stránka. Importy v `src/lib/rejstrik-nazev-skoly.ts` mají příponu `.ts`, aby
  modul šel načíst i z `portal-skol.ts` pod `node --experimental-strip-types` v testech.
- **Proč:** katalog nese zkrácený název z dat CERMAT, který se po přejmenování školy neobnoví; rejstřík se obnovuje
  čtvrtletně a ruční opravy kvůli portálu tím přestávají být potřeba.

## 2026-10-17: simulátor páruje dojezd i s nabídkami 2026 (#168)

- **Požadavek:** hlášení #168 – při hledání podle dojezdu ze zastávky Biskupcova se nenašlo Gymnázium a Hudební
  škola hl. m. Prahy (Komenského náměstí), ač je asi 9 minut daleko.
- **Co:** odhady dojezdu z `/api/dostupnost` nesou id nabídek katalogu 2025 se zaměřením, katalog simulátoru id
  nabídek 2026; nabídka bez přesné shody (3 882 z 5 993) spadla do sbalené skupiny „Dojezd zatím neověřen“.
  Simulátor teď takové nabídce přiřadí odhad její školy podle RED IZO, má-li škola jediné místo výuky
  (`indexDojezdu` v `src/lib/simulator-filter.ts`); API posílá seznam škol s víc místy výuky (`viceMistRedizo`).
- **Proč:** dojezd se počítá k poloze školy, ne k nabídce; rozdílný zápis id nesmí školu vyřadit z výsledků.
  Navíc dostane dojezd 2 922 nabídek (932 s jednotnou zkouškou, 1 990 bez ní).

## 2026-10-17: ruční oprava názvu školy v portálu bez ulice a obce (#374)

- **Požadavek:** hlášení #374 (profil RED IZO 600171388 v portálu ukazoval „Střední škola řemesel Gen. Krátkého,
  Šumperk“ místo „Střední škola řemesel, Šumperk“) a rozhodnutí vlastníka ze 17. 10. 2026.
- **Co:** když má škola ruční opravu názvu (`src/data/opravy-nazvu-skol.json`), nadpis profilu
  (`/pro-skoly/profil`), přepínač škol a další místa s `getNazevSAdresou` ukážou opravu přesně, bez doplněné ulice
  a obce. Týká se i Gymnázia Čáslav (#476). Přibyl záznam opravy pro 600171388 (portál bere název z katalogu, ne
  z rejstříku). Školy bez opravy mají název s ulicí a obcí beze změny.
- **Proč:** oprava je úplný úřední název; doplněná ulice z něj dělala jiný, neúřední název.

## 2026-10-17: počty přihlášek a přijatých na stránce školy označené jako 1. kolo (#226)

- **Požadavek:** hlášení školy #226 (počty přihlášek jsou jen za 1. kolo, školy vypisují i další kola),
  rozhodnutí vlastníka platné pro všechny školy.
- **Co:** na přehledu školy řádek oboru říká „v 1. kole přijato …“ (i záložní nadpis „Přijato … v 1. kole“)
  a úvod oddílu „Co tu lze studovat“ dodává, že počty přihlášek a přijatých jsou z 1. kola a že škola může
  vypsat 2. kolo, jehož výsledky u oboru uvádíme, kde je máme (řádek 2. kola z `public/druhe_kolo.json` tam
  už byl). Na stránce oboru má tabulka „Údaje v číslech“ řádek „Přijatí (1. kolo)“; starší podoba stránky
  oboru má „1. kolo“ v nadpisu přijetí, v počtu přihlášek, ve srovnání ročníků a v blocích podle priority;
  „v 1. kole“ nese i podíl přijatých u souběžných oborů v okolí a popis proužku obtížnosti. Slovník pojmů 1.50.
- **Proč:** počet bez kola působil jako výsledek celého přijímání, i když 2. kolo škola vypsala.

## 2026-10-17: úřední názvy škol ze snímku rejstříku MŠMT k 30. 9. 2026 (#478)

- **Požadavek:** interní zadání #478 (hromadná obnova úředních názvů z rejstříku místo ručních oprav), odpověď
  vlastníka 17. 10. 2026: převzít snímek postupem z `docs/zdroje-dat.md`, oddíl 5.
- **Co:** sada `msmt-rejstrik-snimky` přepnuta na snímek k 30. 9. 2026, `data/msmt_rejstrik/nazvy-oboru.json`
  přegenerován; nový skript `scripts/report-nazvy-skol-rejstrik.py` a jeho výstup
  `docs/podklady/nazvy-skol-rejstrik-2026-06-30-2026-09-30.json` (věcná změna proti rozdílu formátu, duplicitní ruční
  opravy). Postup čtvrtletní obnovy v `docs/zdroje-dat.md`, oddíl 2.19a.
- **Proč:** stránky škol nesly úřední názvy ze stavu k 30. 6. 2026, takže změny od 1. 9. 2026 (sloučení Gymnázia
  Čáslav, přejmenování Smíchovské SŠ, SŠ v Kolíně a dalších) chyběly.

## 2026-10-17: párování 1. a 2. kola i při změněném zaměření (#282)

- **Požadavek:** hlášení #282 (Lyceum 600007561 neukazovalo 2. kolo) a odpověď vlastníka z 17. 10. 2026.
- **Co:** `scripts/build-druhe-kolo.py` páruje nabídky, které zůstanou bez protějšku po přesném párování, ještě
  jednou bez zaměření, a to jen když na obou stranách zbývá jediný kandidát (funkce `sparuj`, kterou používá
  i `scripts/build-obory-bez-jpz.py`). Přegenerovány `public/druhe_kolo.json` (2026: 1 039 nabídek s 2. kolem
  místo 886, 2025: 1 042 místo 880) a `src/data/obory-bez-jpz-2026.json` (1 412 místo 1 261).
- **Proč:** školy zaměření mezi koly doplní, vynechají nebo přepíšou (velikost písmen, překlep), a přesné párování
  takovou nabídku ztratilo; web pak u ní tvrdil, že 2. kolo nevypsala.

## 2026-10-17: úspěšnost maturity i z těch, kdo zkoušku konali (#375)

- **Požadavek:** issue #375, rozhodnutí vlastníka 17. 10. 2026 „ukázat obě čísla“.
- **Co:** stránka školy v oddílu o maturitě ukazuje vedle počtu úspěšných z přihlášených i podíl z přihlášených
  (`passRate`) a nový ukazatel *Úspěšnost maturity z konajících* (`passed / took`, `passRateOfTakers`
  v `src/lib/skola-vyklad.ts`): souhrnná věta za celou školu a řádek každé skupiny oborů. Podíly se při méně než
  deseti konajících neukazují (příznak `counts_only`). Zapsáno ve slovníku ukazatelů 1.64, slovníku pojmů 1.50
  a v registru u sady `cermat-maturita`.
- **Proč:** škola hlásila, že úspěšnost na webu je nesprávná; čísla CERMAT platí, ale počítají z přihlášených,
  takže škola s mnoha nekonajícími vypadá hůř, než jak dopadli ti, kdo k maturitě šli.

## 2026-10-17: čerstvost dat hlídá i sady bez očekávaného období a porovnává období podle data (#507)

- **Požadavek:** interní zadání #507 (rozhodnutí vlastníka po review PR #506).
- **Co:** `scripts/provoz/cerstvost.mjs` hlásí i sadu s uplynulým `ocekavano.kdy` bez `ocekavano.obdobi`
  („termín minul, nové období nezjištěno“, Telegram ji pošle jednou za sadu a termín). Období se porovnávají podle
  konce (rok, měsíc, den), ne jako text; nerozpoznatelný tvar se nehlásí a vypíše se varováním.
- **Proč:** sady jako `csi-inspekce` nebo `cermat-maturita` administrace po termínu ukazovala, ale přehled ani
  Telegram ne; textové porovnání smíšených tvarů (`2026` proti `2026-09-30`) mohlo vyjít špatně.

## 2026-10-15: průvodce /jak-vybrat-skolu míří na výběr školy (#494)

- **Požadavek:** interní zadání #494 (stránka byla v Search Console daleko na dotazy o výběru školy).
- **Co:** nahoře blok Co dělat teď a čtyři kroky výběru (typ školy, co dítě baví, dny otevřených dveří a veletrhy,
  jakou školu podle známek), mechanika přijímání níž se stejnými kotvami; nový titulek, FAQ a strukturovaná data.
- **Proč:** stránka odpovídala hlavně na „jak funguje přijímací řízení“, ne na „jak vybrat školu“.

## 2026-10-17: upozornění na data po očekávaném termínu (#355, etapa 3)

- **Požadavek:** projekt #355, etapa 3 (čerstvost dat), kritéria K16 a K17.
- **Co:** týdenní přehled má oddíl Čerstvost dat se sadami z `public/stav_datovych_sad.json`, jejichž
  `ocekavano.kdy` minul a web pořád ukazuje starší období; ve zvýšeném režimu je kontrola dostupnosti pošle do
  Telegramu jednou za sadu a období (`scripts/provoz/cerstvost.mjs`).
- **Proč:** Datová linka hlídá zveřejnění nových dat, ale nikdo neupozornil, když očekávaný termín minul a web data
  pořád nemá (například výsledky 1. kola, cíl „na webu do 24 h“).

## 2026-10-15: datová linka předává schválený graf spojení a přepočítá zastávky škol (#500)

- **Požadavek:** interní zadání #500 po obnově grafu v #426.
- **Co:** předání úlohy `doprava-gtfs` bere výstupy z artefaktu běhu, který úlohu připravil, místo nového stažení;
  zpracování přepočte zastávky škol (`data/school_locations.json`) a oznámení hlásí změnu ID zastávek a školy se
  vzdálenou zastávkou; `zamítám KÓD` ukončí schválenou úlohu s chybou předání.
- **Proč:** schválení s odstupem přes noc nešlo předat (zdroj vychází denně), PR linky neprošel testy po změně
  ID zastávek a úlohy s chybou předání shazovaly každý běh linky.

## 2026-10-15: graf spojení z aktuálních jízdních řádů (#426)

- **Požadavek:** hlášení #426 (Dostupnost nabízela zaniklou linku XB od Divadla Gong) a rozhodnutí vlastníka
  z 12. 10. 2026 obnovit celá dopravní data.
- **Co:** `data/transit_graph.json` z úlohy datové linky MUCR9 (spojenka.cz, vydání 15. 10. 2026, referenční
  pondělí 19. 10. 2026); sada `doprava-gtfs` přepnuta na 2026-10-15. Zastávky škol v `data/school_locations.json`
  přepočtené na nová ID zastávek (`scripts/prepocet_zastavek_skol.py`). `public/pid_stops_compact.json` ze
  `stops.json` PID z 9. 10. 2026 a jeho generátor `scripts/build_pid_stops_compact.py`.
- **Proč:** graf byl z února 2026. Spojenka mezitím změnila ID zastávek, takže bez přepočtu by školy odkazovaly
  na zastávky, které v grafu nejsou.
