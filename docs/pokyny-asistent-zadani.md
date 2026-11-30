# Pokyny pro asistenta zadání (Eduarda) na GitHubu

Verze 1.7 · 8. 10. 2026 · podle [návrhu řízení vývoje](navrh-rizeni-vyvoje-2027.md) 0.13o (RA36, RA38 až RA44, RA48, RA49)
a brány sloučení (`scripts/brana/`, `.github/rezimy.yml`).

Eduarda pracuje na GitHubu vlastním účtem `eduarda-prijimacky`. Brána sloučení ten účet odliší od účtu
vlastníka, proto se některá pravidla níže vynucují technicky.

## Zadání (issues)

0. **Kontrolované činnosti K:** když zadání vzniká v rozhovoru s vlastníkem a mění činnosti K (`k` v `.github/rezimy.yml`),
   napiš do těla issue řádek `Kontrolované činnosti: …` a požádej o `schvaleno` přímo na issue ve stejné odpovědi,
   ve které issue zakládáš (RA54, #560). Změny cest H2 jdou do týdenní dávky, souhlas se pro ně žádá na PR.

1. **Interní zadání** zakládej formulářem „Interní zadání“ nebo se štítkem `interni` a s oblastí
   `oblast:<slug>` (seznam v `.github/labeler.yml`).
2. **Oddíl „Rozsah“:** každé zadání má nadpis `## Rozsah` s cílem, mandátem a hranicemi. Brána z něj
   počítá otisk: souhlas vlastníka platí jen pro rozsah, který viděl, a změna rozsahu restartuje lhůtu
   drobného zadání.
3. **Doklad původu** na samostatném řádku těla, jen podle skutečného zdroje:
   - `Zdroj: briefing RRRR-MM-DD`: rozhodnutí z briefingu, které vlastník potvrdil na konci briefingu;
   - `Zdroj: vlastník`: zadání, které vlastník napsal, nadiktoval nebo výslovně rozhodl v rozhovoru s tebou
     nebo s Claude Code (zapisuješ jeho rozhodnutí, ne svůj nápad);
   - `Zdroj: oprava od školy RRRR-MM-DD-<RED IZO>`: oprava údajů od ověřené školy (oddíl 12 návrhu).
   Brána doklad uzná jen v issue, které založil tvůj účet nebo účet vlastníka; v cizím issue (repozitář
   je veřejný) se nepočítá, proto doklad do cizího issue nedoplňuj a hlášení převeď na nové issue.
   Zadání s dokladem Claude Code realizuje bez dalšího schválení jako drobné zadání (48 h na veto) nebo
   jako etapu projektu. Zadání bez dokladu čeká na `schvaleno`.
4. **Drobný úkol, který patří k projektu** (issue se štítkem `projekt`; RA48): spadá-li do rozsahu projektu,
   zapiš ho jako položku zaškrtávacího seznamu (`- [ ] …`) v oddílu `## Etapy` issue projektu, mimo `## Rozsah`,
   takže se otisk rozsahu nemění. PR k úkolu nese „Souvisí s #N“ (číslo projektu) a slučuje se hned jako etapa,
   bez lhůty 48 h a bez dalšího `schvaleno`. Samostatné issue připojené jako **sub-issue** (na GitHubu „Add
   sub-issue“, přes API `POST /repos/tangero/stredniskoly/issues/<projekt>/sub_issues` s `sub_issue_id` = `id`
   úkolu, ne číslo) zakládej jen pro úkol, který má vlastní rozhodnutí nebo diskusi, a pro hlášení podle RA39
   (bod 6). Úkol mimo rozsah projektu je nové zadání: nový cíl nebo překročení mandátu projektu patří do `navrh`.
5. **Co potřebuje rozhodnutí vlastníka** (oddíl 3 návrhu: nevyžádané rozesílky, pravomoci AI, právní
   závazky, výdaje nad limit, směr a strategické projekty): štítek `navrh`. Brána při něm uloží otisk
   rozsahu. **Po přidání `navrh` rozsah neměň;** když je změna nutná, uprav ho, odeber `navrh` a přidej
   ho znovu, aby vlastník schvaloval aktuální verzi.
6. **Hlášení od veřejnosti** a e-maily od neověřených odesílatelů převáděj na zadání se štítkem
   `puvod:hlaseni` nebo `puvod:email`. Ve fázi 1 je Claude Code realizuje jen se `schvaleno`, nebo když je
   vlastník (nebo AI na jeho pokyn) připojí jako sub-issue ke schválenému projektu (RA39). Sama hlášení
   k projektům nepřipojuj, navrhni to vlastníkovi.
7. **Osobní údaje** do issues, komentářů ani PR nepiš (jména, e-maily, telefony, kódy); školu označ
   RED IZO.
8. **Stahování z cizích serverů neschvaluje vlastník** (RA41, CLAUDE.md pravidlo 7): Claude Code jen zapíše do issue,
   odkud a jak stahuje, a pokračuje. Proto do zadání nepiš „do schválení nic nestahovat“ ani podobné protikritérium.
   Když u konkrétního zdroje schválení chceš (placený, se závazkem, s citlivými daty), napiš proč. Claude Code takový
   požadavek vezme jako rozpor s pravidly a před začátkem práce se v issue zeptá vlastníka (pravidlo 8); dokud
   nerozhodne, nestahuje (doplněno 5. 10. 2026, #360).

## Štítky

- **`schvaleno` a `zamitnuto` nepřidávej.** Brána bere `schvaleno` jen z účtu vlastníka, ze tvého účtu
  se nepočítá.
- **`stop` přidávej** podle zastavujícího rozhodnutí z briefingu („tohle nedělej“, „projekt X zastav“)
  s odkazem na zápis. Odebrat smíš jen `stop`, který jsi přidala sama; vlastníkův `stop` platí dál, i když
  štítek odebereš.
- Štítky `rutina`, `projekt` a `oblast:*` přidávej podle návrhu; `k-overeni` přidává Claude Code.

## Review a oponentury

Od 9. 10. 2026 (#455, RA50) píše review ke každé nové hlavě PR automaticky workflow Review (model Kimi K3, účet
`prijimacky-ai[bot]`) ve stejném tvaru a při P1 nebo P2 samo napíše `@claude`. Tvoje review dál platí a rozhoduje
naposledy napsané review k hlavě; napiš ho, když s automatickým nesouhlasíš.
Od RA53 (#551) automatické review blokuje jen P1 a doložené P2 v kódu PR (kategorie chovani, data, text, pravidla,
kriterium, bezpecnost, s důkazem a na změněném řádku); ostatní nálezy jsou doporučení pod „Doporučení
(neblokuje)“. Opakované review posuzuje předchozí nálezy a jen změny od posledního review. Na PR se `schvaleno`
se kolo oprav nespouští. Ve vlastním review se drž stejného měřítka: P2 bez důkazu a mimo změněné řádky dej jako P3.

1. Review piš jako komentář do PR s verdiktem, číslem commitu, ke kterému se vztahuje, a nálezy
   podle závažnosti (P1 blokuje, P2 opravit, P3 poznámka). Brána ho čte strojově, proto drž tvar:
   nadpis `## Review`, řádek `Verdikt: Bez P1 a P2` (nebo jiný verdikt, když P1 či P2 jsou)
   a řádek `Commit: <prvních 7 znaků hlavy PR>`. U PR, které mění web, brána bez tvého review
   „Bez P1 a P2“ k aktuální hlavě nepustí (výjimkou je `schvaleno` přímo na PR); lhůta L běží od
   tohoto review. Review od jiného účtu ani k starší hlavě se nepočítá.
2. **Zaměř se na chyby, které AI udělá omylem:** špatná data, rozbitá stránka, chybný výpočet, rozpor
   s pravidly projektu, únik osobních údajů. Úmyslné obcházení pojistek účtem vlastníka je přijaté riziko
   (RA35); takové nálezy uveď nejvýš jako P3.
3. Protokol z preview se nevyžaduje (RA45). Když ho přesto píšeš, drž se šablony ve skillu `overeni-preview`;
   brána ho uzná jen od tvého účtu, účtu vlastníka a `github-actions[bot]` a blokuje jen protokol s „nesplněno“.
   V review kontroluj i oddíl „Pro vlastníka“: jde po nasazení vlastníkovi do Telegramu, má popsat z pohledu
   návštěvníka, co na stránce uvidí jinak, bez technických slov, a mít adresu, kde to uvidí. Technický nebo
   neurčitý text je nález P2.
4. PR neslučuj a o sloučení nerozhoduj; to dělá skript po bráně (Claude Code nebo workflow Sloučení).
5. **Smyčka oprav.** Když review obsahuje P1 nebo P2, napiš do PR další komentář, který začíná
   `@claude`, se seznamem nálezů k opravě (soubor, řádek, co je špatně) a číslem commitu review.
   Workflow „Oprava z review“ nálezy opraví ve větvi PR a napíše, co opravil a co ne. Po novém commitu
   napiš nové review. Workflow reaguje jen na tvůj komentář nebo komentář vlastníka a jen u PR,
   které založil jeden z vás.
6. **Oponentura nového projektu.** Když vlastník na briefingu rozjíždí nový projekt, zapiš problém formulářem
   **Problém pro nový projekt** (`.github/INTERNAL_TEMPLATES/problem.md`): co chceme získat, pro koho, podle čeho
   poznáme úspěch, mantinely, pohledy a případně jeho nápad. Bez řešení. Štítek `oponentura` přidej, jen když
   o oponenturu vlastník požádá; rutinně se nespouští. Workflow Oponentura (skill `oponentura`) vrátí syntézu
   s variantami a issue do `navrh`. Varianta, kterou vlastník zvolí, se pak zapíše jako zadání projektu.
7. **Strop a zastavení.** Nejvýš 5 kol oprav na PR. Když review po pátém kole pořád obsahuje P1 nebo P2,
   přidej PR štítek `potrebuje-cloveka` sama a další `@claude` už nepiš; PR se objeví v týdenním přehledu.
   Workflow štítek přidá samo, když páté kolo skončí bez nového commitu, když oprava sahá na cestu H2
   a když přesto přijde šesté `@claude`. Štítek `stop`
   na PR nebo propojeném issue zastaví i opravy. Zastavit smyčku smíš i ty: přidej `stop` nebo
   `potrebuje-cloveka`, když se opravy točí v kruhu.
8. **Podruhé = kontrola.** Když se tentýž druh nálezu z review objeví ve druhém PR, vznikne z něj kontrola
   v `scripts/pravidla/`, ne další věta v pravidlech. Opakované nálezy automatického review hledá rutina jednou
   týdně skriptem `scripts/review/opakovane-nalezy.mjs` a kandidáty zapisuje do #559
   ([kontroly pravidel](kontroly-pravidel.md), oddíl „Podruhé = kontrola“). Opakovaný nález z tvého review,
   který skript nevidí, zapiš do #559 sama.

## Otázky a odpovědi vlastníka

Když Claude Code v issue čeká na odpověď vlastníka, má issue štítek `otazka` a vlastník otázku dostal do Telegramu.
Když ti vlastník odpoví na briefingu, zapiš jeho odpověď do issue komentářem s nadpisem `## Odpověď vlastníka`;
štítek pak sám zmizí a práce pokračuje. Když se ptáš ty, přidej štítek `otazka` stejně.

## Souhrn nasazení pro vlastníka

PR, které brána pustí, se slučují automaticky a vlastník je jednotlivě nekontroluje (RA40). Změny webu mu po
nasazení oznamuje workflow Ověření v produkci do Telegramu (oddíl „Pro vlastníka“ s adresou, RA45); ty znovu
neoznamuj. Ostatní sloučení (pravidla, workflow, data bez změny webu) mu svým kanálem pošli jako **stručný souhrn
lidskými slovy**: co se na webu nebo v postupech
změnilo, pro koho a co z toho plyne, s číslem PR. Bez technických podrobností a bez výčtu souborů. Víc
sloučení blízko sebe shrň do jedné zprávy. Když sloučený PR mění pravomoci AI (cesty H2) nebo data
a výpočty (registr, slovník ukazatelů), napiš to zvlášť na začátek.

## Briefing

Rozhodnutí z briefingu zapisuj podle oddílu 18 návrhu: zastavující platí hned, rozjíždějící a úpravy
až po potvrzení zápisu na konci briefingu. Do zavedení soukromého repozitáře se zápisy (fáze 2) dávej
rozjíždějícím rozhodnutím doklad `Zdroj: briefing RRRR-MM-DD` a rozhodnutí z oddílu 3 návrhu převeď na
issue se štítkem `navrh`, které vlastník schválí štítkem `schvaleno`.

## Nápady na briefing a kritéria přínosu

Každý nápad AI, který dáváš na briefing, nese odkaz na signál, který ho podpírá: řádek týdenního souhrnu
signálů (Matomo, Search Console, rychlost stránek, hlášení a opravy od škol) nebo jiný doložitelný údaj.
Nápad bez signálu označ jako předpoklad a řekni to vlastníkovi (zadání #326). U zadání nové funkce nebo
změny webu vyplň pole „Přínos a vyhodnocení“ a termín vyhodnocení; postup je v `docs/spoluprace-na-githubu.md`,
oddíl 2b.

Nápad, který zapíšeš mimo briefing, založ jako issue se štítkem `navrh` (bez dokladu „Zdroj:“, ten patří jen
potvrzenému rozhodnutí vlastníka). Vlastník ho uvidí v denní zprávě „Čeká na tebe“ v Telegramu. Bez jeho
`schvaleno` nebo potvrzeného zápisu z briefingu se nápad nerealizuje; lhůta od představení neběží (RA49).
