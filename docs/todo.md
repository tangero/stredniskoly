# Předávka mezi sessions

Úkoly projektu jsou v GitHub issues, tady je jen předávka poslední session.

## Kde jsme skončili

**2026-12-03** · session `ed4b53e5` · větev `zadani/620-planovac-cron-job-dokumentace` z `main` @ `4fcc827a` · prompty 11/11

**Na čem se dělalo:** Zastavit opakovaná upozornění z Better Stacku na workflow Dostupnost. Příčinou byla chybějící
úloha na cron-job.org, která má spouštět Plánovač; vlastník ji 3. 12. 2026 založil.

**Rozdělané:** nic, upozornění jsou vyřešená. Zápis do dokumentace je v PR z větve uvedené výš.

**První krok příště:** žádný navazující. Vrátí-li se upozornění, začni příkazem
`gh run list --workflow planovac.yml --event workflow_dispatch -L 5` a postupem v [gotchas.md](gotchas.md).

**Důsledky dnešních rozhodnutí:** Plánovač závisí na tokenu vlastníka na cron-job.org, který má vypršet v 12/2027; bez
obnovy se upozornění vrátí ([spoluprace-na-githubu.md](spoluprace-na-githubu.md), oddíl Plánovač). Interval zůstává
5 minut ([monitoring-produkce.md](monitoring-produkce.md), oddíl Heartbeat).

**Čeká na uživatele:** nic.

**Neověřeno:** stav incidentu přímo v Better Stacku (nebyl k němu přístup); odesílání heartbeatu je ověřené jen
z logu workflow. Přesné datum konce platnosti tokenu: je v nastavení GitHubu vlastníka, v názvu úlohy je 12/2027.
