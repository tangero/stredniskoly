# Spolupráce na GitHubu

Verze 1.4 · 7. 10. 2026

Jak spolu na repozitáři pracují Patrick (schvaluje a slučuje), Eduarda (píše zadání), Claude Code
(realizuje) a komunita (hlásí chyby). Pravidla pro Claude Code jsou závazně v `CLAUDE.md`; tento
dokument popisuje nastavení GitHubu, na kterém stojí.

## 1. Issues a štítky

| štítek | význam |
|---|---|
| `interni` | interní zadání nebo připomínka týmu |
| `navrh` | čeká na schválení Patrickem, nerealizovat |
| `schvaleno` | Claude Code může realizovat; přidává jen Patrick |
| `zamitnuto` | nerealizovat |
| `stop` | veto; PR ani issue se nesloučí; odebrat smí jen ten, kdo ho přidal, nebo Patrick |
| `rutina` | režim R: oprava rozporu z vlastních dat nebo kódu, do 150 řádků v jedné oblasti |
| `projekt` | práce s cílem a etapami; etapy v dohodnutém rozsahu bez lhůty |
| `puvod:hlaseni`, `puvod:email` | zadání z veřejného hlášení nebo neověřeného e-mailu; jen se `schvaleno` |
| `otazka` | AI se ptá vlastníka; otázka mu jde do Telegramu (workflow Otázka vlastníkovi), štítek zmizí po jeho odpovědi |
| `oponentura` | problém pro nový projekt projde oponenturou (workflow Oponentura) a štítek se sám odebere; mezitím nerealizovat |
| `k-overeni` | otevřený PR s protokolem z preview (ověřuje AI, vlastník volitelně); po sloučení ho z otevřeného issue (etapa projektu) odebere workflow Tabule |
| `pripominka` | úkol s termínem; před termínem se nerealizuje |
| `potrebuje-cloveka` | u PR: smyčka oprav z review skončila (strop 5 kol nebo oprava cesty H2), rozhodne člověk; vypisuje ho týdenní přehled |
| `bug-report`, `portal-skoly`, `feature-request` | veřejná hlášení (tlačítko na webu, portál škol) |
| `zjevna-chyba` | ověřené veřejné hlášení, které AI opraví bez `schvaleno` (PR v limitu rutiny s testem chyby, režim L); přidává jen vlastník, asistent zadání nebo automatika (RA55) |

**Formuláře v „New issue“** (`.github/ISSUE_TEMPLATE/`):

- **Interní zadání** přidá `interni` + `navrh`. Tělo se stejnými poli pro zakládání přes `gh` je v
  `.github/INTERNAL_TEMPLATES/interni-zadani.md`.
- **Připomínka s termínem** přidá `interni` + `pripominka` a má povinné pole Termín (RRRR-MM-DD).
- Prázdné issue zůstává povolené kvůli komunitě; nabídka odkazuje na hlášení chyb přes web.

Formuláře vidí i veřejnost. Realizaci podmiňuje štítek `schvaleno`, ne formulář.

## 2. Připomínky s termínem

GitHub sám připomínky neposílá. Připomínka je proto issue, které Claude Code najde při každém
zpracování issues: štítek `pripominka` a termín v těle, buď z pole formuláře, nebo řádkem
`Termín: RRRR-MM-DD`. Příkaz, který je vypíše a označí splatné, je ve skillu `trideni-issues` (pravidlo 1 v `CLAUDE.md`).

- Před termínem se připomínka nerealizuje, ani se `schvaleno`.
- Od termínu ji Claude Code se `schvaleno` zpracuje, bez něj ji jen připomene.
- Výstupem vyhodnocení je komentář v issue se zjištěními a doporučením; rozhodnutí z něj dělá Patrick.

První připomínka: #240, vyhodnocení sklizně výpisů aktualit k 8. 10. 2026.

## 2b. Kritéria přínosu a jejich vyhodnocení

Zadání nové funkce nebo změny webu může mít v těle oddíl „Přínos a vyhodnocení“ (pole formuláře, zadání #326).
Druhy kritérií:

- **správnost**: dělá funkce, co tvrdí, změřitelně z vlastních dat (například o kolik se liší výsledek s funkcí a bez ní);
- **použití**: kolik lidí funkci použije a co udělají dál (události v Matomu);
- **vnímání**: krátká otázka na stránce, jen když je to opravdu potřeba;
- **předpoklad**: přínos, který změřit neumíme; zapíše se jako předpoklad s podmínkou, kdy funkci zjednodušit nebo zrušit.

Postup:

1. Řádek `Termín: RRRR-MM-DD` v oddílu je termín vyhodnocení. Ke sloučení zadání založí Claude Code (nebo asistent
   zadání) připomínku (štítek `pripominka`, řádek `Termín:`, odkaz na zadání), zpracuje se podle oddílu 2.
2. Od termínu Claude Code vyhodnocení provede a zapíše komentářem do zadání: co se měřilo, jaká čísla vyšla,
   které kritérium splněno a které ne. Čísla, která nemá z čeho vzít (chybí signál), označí jako nezměřená.
3. Rozhodnutí z vyhodnocení (ponechat, zjednodušit, zrušit) dělá Patrick. Do jeho rozhodnutí funkci nerušíme.

## 2a. Ruční zásahy

Když vlastník ručně odblokuje něco, co měla zvládnout automatika (zaseknutý náhled, restart běhu,
oprava štítku, vysvětlení zadání po otevření PR), zapíše do issue nebo PR komentář, který začíná:

```
Zásah: 10 min - odblokování náhledu
```

Počet minut a krátký důvod. Týdenní přehled zásahy za týden sečte v oddílu Měřítka a vypíše důvody
(zadání #324). Asistent zadání může zásah z briefingu zapsat za vlastníka, ale jen s odkazem na zápis
z briefingu; zásahy z jiných účtů se nepočítají. Nezapsaný zásah přehled nevidí, „minuty vlastníka“
jsou proto dolní odhad.

## 3. Tabule projektu

Projekt **Přijímačky – vývoj webu** (`github.com/users/tangero/projects/1`). Stav karty issue
dopočítává ze štítků a otevřených PR workflow `.github/workflows/tabule.yml` (`scripts/tabule/`)
při každé změně štítků, issues a PR, po každém běhu brány sloučení a jednou denně. Ruční přesun karty se při dalším běhu srovná.

| stav | podle čeho | kdo je na tahu |
|---|---|---|
| Hlášení | veřejná hlášení, připomínky a issues bez stavového štítku | třídění (AI) |
| Návrh | `navrh` (bez `schvaleno`), `stop` nebo `otazka` (AI čeká na odpověď) | **vlastník** |
| Oponentura | `oponentura` (má přednost i před `navrh`): návrh posuzuje workflow Oponentura, pak jde k vlastníkovi | AI |
| Schváleno | `schvaleno` nebo doklad `Zdroj:` v interním zadání, žádný otevřený PR | denní úloha podle Směru vývoje |
| V PR | otevřený PR s `Closes #N` nebo `Souvisí s #N` (CI, review, vypořádání, lhůta) | AI |
| Čeká na souhlas s merge | otevřený PR, brána chce `schvaleno` | **vlastník** |
| Hotovo | zavřené issue | |

Workflow navíc při přidání `schvaleno` odebere `navrh` a při odebrání `schvaleno` vrátí otevřené
interní zadání do `navrh`; řídí se aktuálními štítky issue, ne pořadím doručených událostí. Po sloučení PR odebere `k-overeni` z propojených issues, která zůstala otevřená (etapy projektu). Stavy hledá podle názvu; chybějící stav jen ohlásí varováním v běhu.
Karty PR nemění, kromě pole níže.

**Přehlednost nástěnky (RA48, 7. 10. 2026).** Drobné úkoly projektu nejsou samostatná issues, ale zaškrtávací
seznam v oddílu `## Etapy` issue projektu (mimo `## Rozsah`, takže úprava neruší schválení). PR úkolu nese
„Souvisí s #N“. Sub-issue vzniká jen pro úkol, který potřebuje vlastní rozhodnutí nebo diskusi, a pro hlášení
připojená k projektu (RA39). Nastavení nástěnky dělá vlastník (API je neumí):

- v tabulkovém pohledu zapnout pole **Parent issue** a **Sub-issue progress** (tlačítko + v záhlaví → Hidden fields);
- hlavní pohled s filtrem `no:parent-issue` a uložit: na kartě projektu zůstane jen postup („2/6“);
- druhý pohled „Úkoly“ seskupený podle pole **Parent issue** (Group by) pro detail;
- Workflows → **Auto-archive items** pro zavřené položky (například `is:closed updated:<@today-7d`): hotové karty
  zmizí z nástěnky, issues zůstanou dohledatelné;
- Workflows → „Auto-add sub-issues to project“ vypnout (oddíl 15 návrhu řízení).

Pole **„Na co čeká“** (text, založí ho skript) vyplní workflow u issues i PR jednou větou: výsledek brány lidsky
(chybí protokol, lhůta na veto do…, čeká na tvé schvaleno, konflikt s main, prošlo a sloučí se samo) se stavem
review asistenta zadání k aktuálnímu commitu, u schválených issues bez PR „čeká na realizaci“ nebo postup projektu,
u návrhu „čeká na tvé rozhodnutí“, u připomínky termín a u hlášení projekt, ke kterému patří. Na kartách ho zapneš
v nastavení pohledu (šipka u názvu pohledu → Fields → Na co čeká).

**Pilot přehledné tabule (#561, od 1. 11. 2026).** Workflow navíc založí tři pole a plní je u otevřených issues (u otevřených PR jen „Čeká na“):

| pole | typ | odkud |
|---|---|---|
| **Pro lidi** | text | řádek `Pro lidi: …` v těle issue (u formuláře oddíl „Pro lidi“), jinak název issue; interní zadání bez řádku běh ohlásí varováním |
| **Čeká na** | volba Patrick / kolega / AI / nikdo | přiřazení kolegovi (účty v `rezimy.yml`, seznam `kolegove` nebo jeden účet `kolega`, zatím žádný) má přednost; jinak Patrick u stavů Návrh a Čeká na souhlas s merge, u veřejného hlášení bez rozhodnutí a u splatné připomínky; nikdo u zavřených a připomínek před termínem; AI ostatní. U PR: Patrick, když brána čeká na jeho souhlas |
| **Termín** | datum | `Termín: RRRR-MM-DD` u připomínek |

Workflow běží i při úpravě těla issue a při přiřazení. Úkoly jsou seskupené do celků, tedy issues se štítkem
`projekt` (#306 Řízení vývoje, #331 Měření a přínos, #181 Data 2027, #523 Aktuality a odběry, #541 Opravy údajů
škol). Pravidla třídění jsou ve skillu `trideni-issues`, body 9 a 10. Pohledy nastaví vlastník (API je neumí):

- **Celky:** filtr `no:parent-issue -label:trvale`, pole Pro lidi, Čeká na, Sub-issue progress;
- **Moje:** `čeká-na:Patrick is:open`, řazení podle Updated vzestupně;
- **Hoří:** `čeká-na:Patrick is:open updated:<@today-3d`;
- **Měření:** `parent-issue:tangero/stredniskoly#331` a připomínky (`label:pripominka`), řazení podle Termínu.

Vyhodnocení pilotu je v #561 (15. 11. 2026); vlastník 18. 11. rozhodl pokračovat šablonou pro další repozitáře.

**Šablona pro další repozitáře** (`docs/sablony/tabule-repozitar/`, #561, E3). Jednoduché workflow bez logiky štítků
brány, které do stejné tabule přidá issues dalšího repozitáře. Karty ostatních repozitářů nemění, stejně jako
`scripts/tabule/` tady mění jen karty tohoto repozitáře.

| co | podle čeho |
|---|---|
| přidání na tabuli | otevřené issue, které na tabuli chybí (zavřená se nepřidávají) |
| stav **Nové** / **V práci** / **Hotovo** | zavřené issue je Hotovo; otevřené s otevřeným PR, který má v popisu `Closes #N`, `Fixes #N` nebo `Souvisí s #N`, je V práci; jinak Nové |
| **Pro lidi** | řádek `Pro lidi: …` v těle issue (nebo oddíl „### Pro lidi“), jinak název issue |
| **Čeká na** | přiřazení: kolega (účty v proměnné repozitáře `TABULE_KOLEGOVE`) má přednost, pak vlastník repozitáře (Patrick), jiný přiřazený účet (agent, bot) je AI; zavřené nikdo; otevřené bez přiřazení prázdné |

Workflow běží při založení, úpravě, zavření a přiřazení issue, při otevření, úpravě a zavření PR, denně ve 4:17 UTC
a ručně (Actions → Tabule → Run workflow, volba „Jen vypsat změny“). Kód z PR nespouští (`pull_request_target`,
checkout jen složky `.github/tabule` z výchozí větve), oprávnění má jen na čtení; do tabule zapisuje tokenem
`PROJECT_TOKEN`. Stavy a pole hledá podle názvu a nezakládá je; co chybí, ohlásí varováním v běhu.

Nasazení do repozitáře (sezení nad daným repozitářem podle jeho pravidel, postup se odškrtává v `## Etapy` v #561;
neveřejné repozitáře se tam uvádějí jen jako „neveřejný repozitář 1 až 3“):

1. Zkopírovat `tabule.yml` do `.github/workflows/tabule.yml` a `tabule.mjs` do `.github/tabule/tabule.mjs`.
2. Vlastník vloží do repozitáře secret `PROJECT_TOKEN` (klasický token se scopes `project` a `repo`; `repo` kvůli
   neveřejným repozitářům, `public_repo` jim nestačí).
3. Vlastník jednou přidá v nastavení tabule do pole Status volby **Nové** a **V práci** (Hotovo už existuje; API
   volby stavu měnit neumí). Pole „Pro lidi“ a „Čeká na“ založil skript tohoto repozitáře, šablona je jen používá.
4. Nepovinné proměnné repozitáře: `TABULE_KOLEGOVE` (účty kolegů oddělené čárkou), `TABULE_CISLO_PROJEKTU`
   (výchozí 1).
5. Ověření: ruční běh „Jen vypsat změny“, pak ostrý běh. Nové issue se má objevit ve stavu Nové, zavřené
   v Hotovo (kritérium K4 v #561); výpis běhu se zapíše do #561.


**Oponentura** (`.github/workflows/oponentura.yml`, skill `.claude/skills/oponentura`, #358): slouží při rozjezdu
nového projektu, rutinně se nespouští. Vlastník nebo asistent zadání popíše problém formulářem **Problém pro nový
projekt** (`.github/ISSUE_TEMPLATE/problem.yml`, pro `gh` `.github/INTERNAL_TEMPLATES/problem.md`): co chceme
získat, pro koho, podle čeho poznáme úspěch, mantinely, pohledy k posouzení a nepovinný nápad. Štítek `oponentura`
od vlastníka nebo asistenta pak spustí čtyři fáze: průzkum (Claude Code, smí na web), návrhy naslepo (Claude
a Kimi K3 zvlášť, bez znalosti nápadu z issue), anonymní kritika kandidátů z pohledu hodnot projektu a person
a syntéza (Kimi, náhradně Claude). Komentář `## Oponentura` nese doporučení, 2 až 3 varianty, pohledy person,
rozhodující test a otázky; průzkum, kandidáti i kritiky jsou pod ním sbalené. Pak workflow odebere štítek
a issue bez `navrh` a `schvaleno` vrátí do `navrh`. Issue bez šablony se zpracuje taky (problém odvodí průzkum).
Běh trvá desítky minut. Modely mají jen čtení (průzkum navíc web), každý krok dostane jen svůj klíč.
Secrets: `CLAUDE_CODE_OAUTH_TOKEN`, `KIMI_API_KEY` (klíč z konzole Kimi Code, ne z platform.moonshot.ai)
a token App `prijimacky-ai` na změnu štítků (oddíl 4a). Výchozí rozhraní Kimi je `https://api.kimi.ai/coding/`; účet z kimi.com
(Čína) potřebuje proměnnou repozitáře `KIMI_BASE_URL` s hodnotou `https://api.kimi.com/coding/`. Verze Claude
Code je ve workflow připnutá; novější připni až po ověření s Kimi.

**Otázka vlastníkovi** (`.github/workflows/otazka.yml`, `scripts/brana/otazka.mjs`, #385): AI píše z účtu vlastníka,
takže mu GitHub o jejích otázkách nic neoznámí. Když se ptá, přidá štítek `otazka`; workflow pošle poslední
komentář AI do Telegramu s odkazem. Komentář vlastníka bez patičky AI, nebo zápis jeho odpovědi s nadpisem
„Odpověď vlastníka“ (od něj nebo od asistenta zadání), štítek odebere (tokenem App `prijimacky-ai`, aby se srovnala tabule).

**Hlášení škol z portálu** (RA52, #461): nesrovnalost, kterou pošle přihlášená škola (štítek `portal-skoly`, v těle
řádek `**Kanál:**` zapsaný webem), realizuje rutina bez `schvaleno`. Ověří ji proti datům: údaje, o kterých rozhoduje
škola, opraví v souborech oprav (`hlaseni_skol` v `rezimy.yml`), oficiální statistiky nepřepisuje a v issue vysvětlí
proč. PR, který mění i kód nebo texty webu, brána pustí jen se `schvaleno`. Hlášení od veřejnosti (`bug-report`)
potřebují `schvaleno` dál; denní zpráva Čeká na tebe je ukazuje.

**Automatické obnovy dat** (RA46): PR z větví `auto/veletrhy-snimek` a `codex/csi-weekly-refresh`, které mění jen
cesty uvedené u větve v `datove_obnovy` v `rezimy.yml`, brána pustí v režimu R bez souhlasu a review; po CI se
sloučí samy. Změna jiné cesty se posuzuje jako dřív. Totéž platí pro předání z datové linky (větve `data/*` od App
`prijimacky-ai`, jen výstupy linky): potvrzení „schvaluji KÓD“ je souhlas, druhé `schvaleno` není potřeba (RA49, #440).

**Rutina z automatiky** (RA49): issue se štítkem `rutina`, které založil `github-actions[bot]` (výpadek z hlídání
dostupnosti, regrese z ověření v produkci), bere rutina Claude Code do práce bez dokladu „Zdroj:“ a brána opravu
pustí v režimu R (přes limit rutiny jako L).

**Čeká na tebe** (`.github/workflows/ceka-na-tebe.yml`, `scripts/prehled/ceka-na-tebe.mjs`, #440): denně v 8:52
jedna zpráva do Telegramu, jen když něco čeká na vlastníka. Skupiny: PR ke schválení (věta z oddílu „Pro vlastníka“
a odkaz na stránku v náhledu), otázky, hotové oponentury, návrhy, splatné připomínky, uvízlé opravy z review
a oponentury, hlášení od veřejnosti bez rozhodnutí (#461) a PR, které stojí (#306, Hlídač uvízlých PR). PR stojí, když od
posledního pushe nebo komentáře uplynul přes den a PR nečeká na souhlas ani nemá `schvaleno`, `stop` nebo `potrebuje-cloveka`;
u položky je důvod: konflikt s `main`, červené testy (názvy kontrol), jinak výsledek brány (například lhůta L). V oddílu „Co udělat“ pokyn ke každé skupině, která má ve zprávě zobrazenou položku, pod zprávou
tlačítka na PR nebo issue. Spouští ji Plánovač; ručně v Actions (Čeká na tebe, Run workflow).
Od #561 stojí na začátku zprávy oddíl „Ke schválení“ se všemi PR, kterým chybí jedině souhlas (od nejstaršího, jejich
tlačítka jdou první); večerní souhrn v něm ukáže jen PR, které do skupiny přibyly od ranní zprávy.
Od #562 je ranní zpráva řazená podle stáří: pod ním „Čeká přes 3 dny“ od nejstarší s počtem dní, pak „Nové od minulé
zprávy“, zbytek jen počty po skupinách s odkazem na seznam issues. Stáří je doba od přidání štítku otázky, návrhu nebo
oponentury, u ostatních od založení; u PR od první kontroly brány, která chtěla jen souhlas (když se ten čas nezjistí,
od otevření PR). „Nové od minulé zprávy“ se řídí časem vstupu do skupiny, ne stářím: u připomínky je to pozdější z přidání
štítku `pripominka` a termínu, u hlášení přidání štítku hlášení.
Večer v 18:30 UTC (19:30 SEČ, v létě 20:30 SELČ) přijde souhrn „Večer na tebe“ jen s položkami, které přibyly od
minulé zprávy. Její čas se bere z pevných časů Plánovače (ranní 06:52 UTC, večerní 18:30 UTC); historii běhů workflow
nečteme, protože by potřebovala oprávnění `actions: read`. Bez nových se neposílá.
Hlášení od veřejnosti a návrh, které čekají přes 7 dní, dostanou od rutiny jeden komentář `Doporučení: opravit | zavřít
(důvod) | duplicita #N | potřebuje tvůj úsudek (proč)` s nejvýš třemi větami zdůvodnění (skill `trideni-issues`, bod 11;
seznam vypíše `ceka-na-tebe.mjs --k-doporuceni`). Zpráva ukáže doporučení u položky místo prvního odstavce. Doporučení
nic nerealizuje ani nemění štítky; nové se píše jen po komentáři někoho jiného než AI.
Návrhy funkcí (`feature-request`) uvedené v otevřeném týdenním issue „Návrhy od veřejnosti: týden RRRR-TT“
(`scripts/prehled/navrhy-tyden.mjs`, RA55, #564) zpráva neukazuje jednotlivě; čekají v ní jako jedna položka, týdenní issue.

**Tep rutiny** (`.github/workflows/tep-rutiny.yml`, `scripts/provoz/tep-rutiny.mjs`, #440, #461): rutina Claude Code
na začátku každého běhu přepíše komentář se značkou `tep-rutiny` v issue #462 (štítek `trvale`); spustit workflow
neumí (403). Kontrola (Plánovač každou hodinu) počítá ticho od poslední úpravy komentáře: po 12 hodinách přijde
zpráva do Telegramu, pak jednou denně, dokud tep nepřijde. Kdy naposledy hlásila, si pamatuje ve vlastním komentáři.

**Hlídač PR** (`.github/workflows/hlidac-pr.yml`, `scripts/provoz/hlidac-pr.mjs`, #306, varianta A z 18. 11. 2026):
jednou za hodinu projde otevřené PR vlastníka a asistenta zadání. U PR s konfliktem s `main` nebo s červenými testy
(joby workflow Testy kromě nasazení na Vercel, až všechny doběhnou) napíše tokenem App jeden komentář `@claude` se
značkou `<!-- hlidac-pr:sha=…;duvod=konflikt|testy -->`; za hlavu PR a důvod jen jednou, nejvýš 3 komentáře za běh.
PR se `schvaleno`, `stop` nebo `potrebuje-cloveka` nechá být. Komentář spustí Opravu z review: u testů Claude opraví
příčinu, u konfliktu job Oprava sloučí `main` do větve, Claude vyřeší jen konflikty a job Zápis pushne slučovací
commit, jen když je jeho první rodič hlava PR, druhý commit z `main`, v cestách H2 převzal stav `main` a nepřináší
změny workflow. Jinak nic nepushne a PR dál ukazuje Čeká na tebe ve skupině „PR stojí přes den“. Kola hlídače se
počítají do stropu kol oprav a stagnace se jich netýká.

**Plánovač** (`.github/workflows/planovac.yml`, `scripts/provoz/planovac.mjs`, #461): GitHub spouští plánované běhy
tohoto repozitáře jen 4 až 5krát denně (měřeno 5. až 9. 10. 2026: hlídání dostupnosti místo 288 běhů 5). Workflow
Plánovač proto každých 5 minut spouští cron-job.org a Plánovač spustí, co je na řadě podle doby od posledního běhu:
Dostupnost (5 min), Datová linka ve kroku schválení (15 min), Brána, Triáž, Tep rutiny, Hlídač PR (hodina) a Čeká na tebe
(denně 6:52 UTC a souhrn v 18:30 UTC). Plány GitHubu u workflow zůstávají jako záloha (kromě Čeká na tebe, ta by přišla dvakrát).

Nastavení cron-job.org (vlastník, jednou, asi 10 minut):

1. GitHub, Settings, Developer settings, Fine-grained tokens, Generate new token: název `cron-job-planovac`,
   platnost 1 rok, Repository access jen `tangero/stredniskoly`, Permissions: Actions **Read and write** (nic dalšího).
   Token zkopíruj; do repozitáře ani secrets nepatří.
2. cron-job.org, Create cronjob: URL
   `https://api.github.com/repos/tangero/stredniskoly/actions/workflows/planovac.yml/dispatches`, rozvrh každých
   5 minut. V Advanced: metoda **POST**, hlavičky `Authorization: Bearer <token>`,
   `Accept: application/vnd.github+json`, `X-GitHub-Api-Version: 2022-11-28`, tělo `{"ref":"main"}`. Úspěch je
   odpověď 204. Zapni upozornění e-mailem při selhání.
3. Dej Test run a pak v Actions ověř, že Plánovač běží každých 5 minut (událost `workflow_dispatch`) a spouští
   Dostupnost.

Úloha běží od 3. 12. 2026, token má podle názvu úlohy platit do 12/2027. Když Test run nevrátí 204:

| odpověď | příčina |
|---|---|
| 404 | metoda je GET místo POST, nebo překlep v URL |
| 401 | hlavička `Authorization` chybí, nebo v ní není celý platný token po slově `Bearer` |
| 403 | token nemá Actions: Read and write nebo přístup k tomuto repozitáři |
| 422 | v těle požadavku chybí `{"ref":"main"}` |

Únik tokenu dovolí jen spouštět a rušit workflow v tomto repozitáři (ne číst secrets ani měnit kód); token pak
zruš v nastavení GitHubu a vytvoř nový. Expiraci hlídej podle data v názvu úkolu na cron-job.org.

**Selhání oponentury** (#440): workflow odebere štítek `oponentura`, napíše do issue a pošle zprávu do Telegramu;
znovu ji spustíš přidáním štítku.

Tabule potřebuje secret `PROJECT_TOKEN`, klasický token se scopes `project` a `public_repo` (fine-grained token
ani GitHub App do projektu na osobním účtu zapisovat neumí). Token má omezenou platnost; expiraci hlídá týdenní
přehled. Od #403 ho používá jen Tabule (a týdenní přehled na dotaz na expiraci).

Nastavení projektu (dělá vlastník, API stavy neumí měnit):

- stavy: Hlášení, Návrh, Oponentura, Schváleno, V PR (dříve „Ke schválení merge“), Čeká na souhlas s merge, Hotovo;
- Auto-add jen issues: `is:issue is:open -label:trvale`; karty PR archivovat;
- vestavěnou automatizaci „Item added to project“ (nastavuje Návrh) vypnout, stav určuje workflow;
- „Item closed“ může zůstat (Hotovo), „Auto-close issue“ a „Pull request linked to issue“ zůstávají vypnuté.

Do projektu vidí `gh` jen s oprávněním `project` (`gh auth refresh -s project`).

## 4. Ochrana `main`

Ruleset **Ochrana main** (Settings → Rules):

- do `main` jen přes PR;
- musí projít kontroly *Python testy a kontroly dat*, *TypeScript* a *Integrace katalogu*;
- `main` nejde smazat ani přepsat force pushem;
- admin smí pravidla obejít **jen při merge PR, ne přímým pushem**.

Claude Code pracuje s Patrickovým tokenem. Kdyby admin směl obcházet pravidla i přímým pushem,
ochrana by agenta nezastavila. Proto i dokumentace a prototypy jdou přes krátký PR. Přímé pushe
pro admina vrátí přepnutí bypass na *Always*.

Žádný workflow do `main` nepushuje:

- datová linka zapisuje do větve `linka/stav`;
- `csi-weekly-refresh` a `veletrhy-snimek` zakládají PR přes `create-pull-request`.

`veletrhy-snimek` i `csi-weekly-refresh` zakládají PR tokenem App `prijimacky-ai` (oddíl 4a), takže na něm
povinné kontroly běží a brána ho pozná jako automatickou obnovu dat. Bez secrets App krok tokenu selže
a PR nevznikne; náhradní `GITHUB_TOKEN` se záměrně nepoužívá (dřív `CSI_PR_TOKEN`, #266).

## 4a. GitHub App `prijimacky-ai` (automatika ve workflow)

Od #403 (RA47) jedná automatika ve workflow vlastní identitou `prijimacky-ai[bot]`, ne účtem vlastníka.
Token vzniká v každém jobu krokem `actions/create-github-app-token@v3`, platí hodinu, jen pro tento repozitář
a jen s právy, která job potřebuje:

| workflow | k čemu | práva tokenu |
|---|---|---|
| Sloučení (`slouceni.yml`) | žádost o vyhodnocení brány a sloučení PR | contents, pull-requests, issues zápis; checks čtení |
| Otázka vlastníkovi (`otazka.yml`) | odebrání štítku `otazka` | issues zápis |
| Oponentura (`oponentura.yml`, kroky Štítky a Oznámení o selhání) | štítky po oponentuře, odebrání `oponentura` po selhání (#440) | issues zápis |
| CSI Weekly Refresh, Záloha veletrhů | PR s obnovou dat | contents, pull-requests zápis |
| Datová linka | PR z předání schválených dat (jen `gh pr create`, větev pushuje `GITHUB_TOKEN`, #440) | pull-requests zápis, contents čtení |
| Oprava z review (`oprava-z-review.yml`, job Zápis, #410) | push opravy do větve PR, aby testy u PR běžely bez schvalování spuštění | contents zápis |
| Hlídač PR (`hlidac-pr.yml`, #306) | komentář `@claude` se značkou hlídače u konfliktu nebo červených testů (komentář od App spustí smyčku oprav) | issues, pull-requests zápis; contents čtení |
| Review (`review.yml`, job Zápis, #455) | komentář s automatickým review a žádost `@claude` o opravu (komentář od App spustí bránu i smyčku oprav) | issues, pull-requests zápis; contents čtení |
| Týdenní přehled | jen ověření, že se App přihlásí | metadata čtení |

Brána App věří jen u automatických obnov dat (`automatika` v `rezimy.yml`) a u review se značkou automatického
review (#455, RA50); `schvaleno`, odebrání `stop`, doklad `Zdroj:`, jiné review ani protokol od ní neplatí. Beze změny zůstávají Claude Code v relacích (účet
vlastníka), Eduarda, Tabule (`PROJECT_TOKEN`) a workflow na `GITHUB_TOKEN` (brána, testy, ověření, datová
linka). Push od App nespouští nasazení náhledu (job deploy v `testy.yml`), protože by běžel skript z větve
s `VERCEL_TOKEN`; testy u PR běží normálně.

**Založení (vlastník, asi 15 minut). Pořadí je důležité: nejdřív App a secrets, pak sloučit PR z #403.**
Po sloučení bez secrets by sloučení PR a obnovy dat selhaly.

1. GitHub → Settings → Developer settings → GitHub Apps → New GitHub App. Název `prijimacky-ai`, Homepage
   `https://www.prijimackynaskolu.cz`, Webhook vypnout (Active odškrtnout), „Only on this account“.
2. Repository permissions: Contents **Read and write**, Pull requests **Read and write**, Issues **Read and
   write**, Checks **Read-only**, Metadata **Read-only**. Vše ostatní **No access**, hlavně Administration,
   Workflows, Secrets, Actions a Environments. Žádná práva k účtu.
3. Install App → Only select repositories → `tangero/stredniskoly`.
4. V nastavení App „Generate a private key“; stáhne se soubor `.pem`.
5. Do secrets repozitáře (Settings → Secrets and variables → Actions) vložit `PRIJIMACKY_AI_CLIENT_ID`
   (Client ID z nastavení App, ne App ID) a `PRIJIMACKY_AI_PRIVATE_KEY` (celý obsah souboru `.pem`). Soubor pak smazat.
6. Ruleset „Ochrana main“: App **nepřidávat** do Bypass list.
7. Sloučit PR z #403 a ručně spustit (Actions → Run workflow) Sloučení, CSI Weekly Refresh, Zálohu veletrhů
   a Týdenní přehled. Ověřit, že sloučení a nové PR jsou od `prijimacky-ai[bot]` a že na PR běží povinné kontroly.
8. `CSI_PR_TOKEN` smazat až po dvou týdnech bez chyb; `PROJECT_TOKEN` zůstává pro Tabuli (stačí mu scope `project`
   a `public_repo`, jiná práva neodebírat bez ověření Tabule).

**Únik klíče.** Soukromý klíč App nevyprší a v secrets ho může přečíst kterýkoli workflow z `main`. Při podezření
na únik: v nastavení App smazat klíč (Private keys → Delete); tím přestane platit okamžitě a workflow s App
selžou. Okamžitě odstřihne App i odinstalování z repozitáře (Settings → Applications → Configure → Uninstall).
Pak vygenerovat nový klíč, vyměnit secret `PRIJIMACKY_AI_PRIVATE_KEY` a v historii repozitáře (Pull requests,
štítky) zkontrolovat akce `prijimacky-ai[bot]` od posledního známého dobrého stavu.

Před merge se dělá review přes `codex review --base origin/main`, nejvýš 10 kol.

## 5. Další nastavení

- Větve se po merge mažou automaticky.
- **Dependabot alerts** zapnuté (1. 10. 2026: 0 nálezů). Automatické PR s aktualizacemi závislostí
  vypnuté: závislosti se mimo zadání nemění (`CLAUDE.md`, pravidlo 6).
- **Secret scanning** a **push protection** zapnuté: GitHub odmítne push s rozpoznaným klíčem.
- **Cloudová rutina Claude Code** potřebuje pro `npm test` balíček `openpyxl` (CI si ho instaluje ve workflow
  `Testy`). Setup script prostředí má obsahovat `pip install openpyxl`; bez něj se 8 testových modulů nenačte
  (`ModuleNotFoundError`), což je chyba prostředí, ne kódu. `npm run test:mesto` workflow `Testy` spouští od kroku
  „Testy přehledu města“; pod novějším tsx musí testy tras nastavovat pool přes `createRequire`
  (viz komentář v `tests/veletrhy-api-trasy.test.mjs`).
- **Politika Actions „Skoly“** (Settings → Actions → Policies) povoluje `pull_request_target` pro Bránu sloučení,
  Review, Tabuli a Oblasti PR. Bez ní je GitHub ve veřejném repozitáři od 2. 12. 2026 blokuje (`startup_failure`
  bez jobů). Nový trigger v těchto workflow je potřeba přidat i do politiky; podrobnosti v `docs/gotchas.md` (#628).
- **Saved replies** jsou osobní pro každý účet (Settings → Saved replies), přes API se nastavit nedají.

## 5a. Kontrolní situace pro pravidla AI (#468)

Měření, zda zkrácená pravidla vedou AI ke stejným rozhodnutím. `tests/pravidla/kontrolni-situace.json` obsahuje
situace ze skutečných případů (otázka ano/ne, správná odpověď, akce, pravidlo). `scripts/pravidla/vyhodnot.mjs`
položí každou situaci modelu (Claude Code bez nástrojů) jen s pravidly (`CLAUDE.md`, `.claude/claude.md`, skilly)
a spočítá skóre zvlášť pro „ano“ a „ne“, nestálost a neshody. Workflow Kontrolní situace (ruční spuštění) porovná
`main` se zadanou větví a výsledek zapíše do souhrnu běhu a komentářem do PR. Zadání rutiny leží mimo repozitář,
proto se do měření nezapočítává. Klíč `CLAUDE_CODE_OAUTH_TOKEN` dostane jen krok s modelem.

## 5b. Ponaučení ze selhání agentů (#521)

Týdenní přehled (`scripts/prehled/tydenni.mjs`, workflow Týdenní přehled) má oddíl **Ponaučení**: návrhy změny
pravidel AI (`CLAUDE.md`, skills) podložené doloženými selháními práce agentů za posledních 7 dní. Myšlenka je
převzatá z Harness² (rozhodnutí vlastníka 18. 10. 2026); samotný nástroj se nenasazuje. Kód je v
`scripts/prehled/ponauceni.mjs`, testy v `tests/ponauceni.test.mjs`.

**Signály** (jen GitHub tohoto repozitáře, `GITHUB_TOKEN`):

| druh | odkud |
|---|---|
| `potrebuje-cloveka` | PR se štítkem `potrebuje-cloveka`, se kterým se v týdnu pracovalo |
| `kola-oprav` | sloučené PR s komentáři kola Opravy z review (`<!-- oprava-z-review:kolo=N -->`), nejvyšší kolo |
| `zavreno-bez-slouceni` | PR zavřené bez sloučení. PR od botů (automatické obnovy dat) do signálů nevstupují vůbec |
| `odpoved-vlastnika` | komentář vlastníka bez patičky AI, nebo zápis s nadpisem „Odpověď vlastníka“ od vlastníka či asistenta (stejné pravidlo jako u štítku `otazka`) |
| `kontrola-neprosla` | neúspěšná kontrola práce na poslední hlavě PR s věcnou chybou: joby Testy (Python testy a kontroly dat, TypeScript, Integrace katalogu) a Brána sloučení. Nasazení náhledu na Vercel a Tabule se nepočítají (nasazení padá i po smazání větve sloučeného PR) |
| `review-nalezy` | automatické review s verdiktem „Nálezy k opravě“ |
| `regrese-produkce` | issue „Regrese v produkci“ od workflow Ověření v produkci (`github-actions[bot]`, štítek `rutina`) založené v týdnu (#559, E4) |
| `opakovany-nalez` | skupina opakovaných nálezů review ze sloučených PR za 60 dní (`scripts/review/opakovane-nalezy.mjs`), do které v týdnu přibyl nález (#559, E4). Když se nálezy načíst nepodaří, oddíl to vypíše jako „nenačteno“ a ostatní signály platí |

**Selhání prostředí se nepočítá** jako selhání agenta a vypíše se zvlášť: review „Review se nepodařilo“, kontrola
s vypršeným časem nebo s textem o limitu, kvótě, odpovědi 429/5xx, výpadku či nedostupnosti. Brána, která čeká
na souhlas vlastníka nebo na lhůtu, není selhání.

**Návrhy** píše model Codex od OpenAI přes OpenRouter (rozhodnutí vlastníka v #521; klíč `OPENROUTER_API_KEY`
jako triáž, model v konstantě `MODEL` s přepisem proměnnou `PONAUCENI_MODEL`, ve workflow z proměnné repozitáře
`vars.PONAUCENI_MODEL`; výchozí `openai/gpt-5.3-codex`, nejnovější Codex v katalogu OpenRouter 18. 10. 2026). Model
dostane jen druh signálu, číslo PR nebo issue, zkrácený titulek a úryvek komentáře do 200 znaků bez účtů, zmínek,
e-mailů a telefonů, k tomu `CLAUDE.md` a seznam skills s popisem. Skript výstup ověří: nejvýš 3 návrhy, cíl jen
`CLAUDE.md` nebo `.claude/skills/<název>/SKILL.md`, doklady jen čísla ze signálů (vymyšlený odkaz se zahodí),
aspoň dva doklady nebo jeden s popsanou věcnou škodou, klíč, který není v evidenci. Bez klíče, při selhání modelu
nebo s neplatným výstupem ukáže oddíl jen výpis signálů. Bez signálů napíše „žádné ponaučení“ a model nevolá.
Do Telegramu jde jedna věta (počet návrhů, nebo počet signálů bez návrhu).

**Evidence návrhů** (vzor stavu Dostupnosti): stavový komentář `<!-- ponauceni:stav -->` v issue „Ponaučení: evidence
návrhů“ (štítky `interni`, `trvale`, `oblast:provoz`; založí ho první běh s návrhem). Návrh, který šel do přehledu,
se zapíše jako navržený a znovu se nenavrhuje. Vlastník návrh zamítne nebo přijme komentářem v tom issue s řádkem
`zamítnuto: <klíč>` nebo `přijato: <klíč>` (platí komentář vlastníka bez patičky AI nebo zápis „Odpověď vlastníka“);
zamítnutý ani přijatý klíč se už nenavrhne. Evidence se ukládá až po odeslání přehledu, při `--nanecisto` nikdy.

**Co se nemění:** workflow nemá `contents: write` ani `pull-requests: write`, nemění `CLAUDE.md`, `.claude/` ani
skills a nezakládá PR. Přijatý návrh realizuje AI na pokyn vlastníka jako běžné zadání přes bránu (změna
`CLAUDE.md` je cesta H2). `issues: write` je jen na stavový komentář evidence.

**Poučení týdne v #559** (etapa E4, varianta A podle rozhodnutí vlastníka 21. 12. 2026): rutina ve středu spustí
`node scripts/prehled/ponauceni.mjs --souhrn` (skill `trideni-issues`, bod 15). Skript model nevolá a nic nezapisuje:
vypíše selhání za 7 dní podle druhů a poučení, která k nim už jsou (opakované nálezy jako kandidáti kontroly
v `scripts/pravidla/`, návrhy zapsané do evidence za posledních 7 dní). AI doplní poučení k ostatním selháním
a souhrn vloží komentářem do #559; úprava v cestách H2 jde do čtvrteční dávky. Týden bez selhání se nekomentuje.

**Vyhodnocení:** když vlastník do konce roku 2026 nepřijme žádný návrh, oddíl se zruší nebo zúží na výpis signálů
(odebráním volání `pripravPonauceni` z `nactiData` v `tydenni.mjs`, případně jen modelu).

## 5c. Otázka třikrát = pravidlo (#306)

Rozhodnutí vlastníka 3. 11. 2026: na co vlastník odpověděl dvakrát stejně, má se stát trvalým pravidlem, aby se
AI neptala potřetí. `scripts/prehled/otazky-pravidla.mjs` (testy `tests/otazky-pravidla.test.mjs`) jen čte GitHub:

- **Otázka** je komentář vlastnického účtu s nadpisem „Otázka pro vlastníka“ (pravidlo 8). **Odpověď** je první
  další komentář v témže issue: komentář vlastníka bez patičky AI a bez značky automatiky (`<!--`), nebo zápis
  s nadpisem „Odpověď vlastníka“ od vlastníka či asistenta (stejné pravidlo jako u štítku `otazka`).
- Bere odpovědi za posledních 60 dní (`--dni`). Dvě otázky z různých issues patří do jedné skupiny, když mají
  podobný text (`podobnost` ze `scripts/review/stagnace.mjs`, práh 0,6, `--prah`) a stejnou odpověď: stejnou
  zvolenou variantu („A“, „(B)“, „Varianta 2“, „ano“, „ne“), jinak podobný text odpovědi.
- `--seznam` vypíše skupiny jako JSON, `--navrh` podklad do týdenní dávky H2 (#560): u každé skupiny odkazy na
  otázky, úryvky otázky a odpovědi bez e-mailů a telefonů a místo pro znění pravidla, které napíše AI.

Nic se nezapisuje a pravidlo neplatí bez souhlasu vlastníka s dávkou. Rutina skript spouští jednou týdně ve
čtvrtek, než požádá o souhlas s dávkou H2 (skill `trideni-issues`, bod 13): ke každé skupině napíše znění pravidla
a vloží ho do dávky `rizeni/davka-RRRR-TT` s odkazy na otázky a s novou kontrolní situací. Bez skupiny se nic
nezapisuje; skupinu, kterou vlastník v dávce odmítl, rutina znovu nenavrhuje.

## 6. Otevřené

- **Nález secret scanningu č. 1:** klíč Google Maps JavaScript API v
  `.playwright-mcp/console-2026-02-07T13-03-09-386Z.log` (commit z 7. 2. 2026, soubor stále v `main`).
  Klíče Maps JS jsou v prohlížeči veřejné. Bezpečné jsou jen s omezením na povolené domény v Google
  Cloud. Ověřit omezení, nález uzavřít a log z repozitáře odstranit samostatným PR.
- **Claude Code v GitHubu (`@claude`):** Eduarda by spouštěla Clauda komentářem v issue nebo PR.
  Odloženo. Staré `auto-fix-issues.yml`, `auto-fix-iterative.yml` a `notify-new-issue.yml` jsou od
  3. 10. 2026 odstraněné; spouštění z GitHubu řeší návrh řízení vývoje (oddíl 19: jen štítkem od
  vlastníka, nikdy komentářem `@claude`).
- **Discussions** pro dotazy komunity (oddělit otázky od hlášení chyb) a uložené pohledy tabule
  podle rolí: navrženo, nezavedeno.
