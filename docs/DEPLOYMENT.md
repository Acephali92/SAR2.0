# Deployment

Wie die Website gebaut und ausgeliefert wird: zuerst, was heute tatsächlich läuft, danach die Zielinfrastruktur.

## Betriebsstand

Stand 2026-12-17, per HTTP-Abfrage von außen geprüft (`curl -sI`):

| Was | Heute |
|---|---|
| `stoppramstein.de`, `www.stoppramstein.de` | Vorübergehende Weiterleitung (302) auf `https://stoppramstein.statichost.page/`, der Pfad bleibt erhalten. Die Weiterleitung ist beim bisherigen Anbieter der Domain eingerichtet, nicht in diesem Repository. |
| Ausgelieferte Seite | Die [Team-Vorschau auf statichost.eu](#team-vorschau-statichosteu), gebaut aus `master`. |
| Suchmaschinen | Die Vorschau sendet `X-Robots-Tag: noindex, nofollow`. Die öffentliche Seite wird deshalb derzeit **nicht indexiert**. Entscheidung offen, siehe [`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md#öffentliche-domain-zeigt-auf-die-noindex-vorschau). |
| Beiträge und Termine | Aus den Fixtures `src/content/_fixtures/` (Build ohne `PAYLOAD_URL`). Neue Einträge per Pull Request, siehe [`CONTRIBUTING.md`](../CONTRIBUTING.md#beiträge-und-termine-ohne-cms). |
| Redaktionsoberfläche (CMS) | Nicht gehostet. |
| Automatischer Rebuild | Nicht in Betrieb und im Container nicht funktionsfähig, siehe [Automatischer Rebuild](#automatischer-rebuild-bei-veröffentlichung-m9). |
| Backup | Zurückgestellt bis zur Hosting-Entscheidung, siehe [Backups](#backups-und-wiederherstellung-m10). |
| Vorlagen unter `deploy/` | Nicht ausgerollt. Es gibt noch keinen eigenen Server. |

## Zielinfrastruktur

| Komponente | Anforderung |
|------------|-------------|
| Hosting | Europäischer Anbieter (z. B. Hetzner, Uberspace, Infomaniak), Anbieter noch offen |
| Server | Statischer File-Server (Caddy oder nginx) |
| TLS | Let's Encrypt (automatisiert) |
| Domain | stoppramstein.de |
| Redaktion | Payload CMS + PostgreSQL per Docker Compose auf demselben Server, Subdomain `redaktion.stoppramstein.de` |

## Team-Vorschau (statichost.eu)

- **URL:** https://stoppramstein.statichost.page
- **Branch:** `master`, wird bei jedem Push neu gebaut
- **Konfiguration:** `statichost.yml`: `npm ci && npm run build && node scripts/write-preview-headers.mjs`, ausgeliefert wird `dist/`
- **Header:** `scripts/write-preview-headers.mjs` schreibt `dist/_headers` mit CSP und Sicherheits-Headern wie in den Server-Vorlagen, dazu `X-Robots-Tag: noindex, nofollow` und `Cache-Control: no-cache`. Das Skript läuft nur hier, nie im Produktions-Build.
- **Zugang:** ohne Anmeldung erreichbar (HTTP 200, geprüft am 2026-12-17). Ein Passwortschutz wäre eine Einstellung bei statichost.eu, nicht im Repository.
- **Inhalte:** ohne `PAYLOAD_URL` gebaut, also mit den Fixtures.

## Zwei Wege zur Veröffentlichung

Beide Wege bleiben bestehen:

1. **Von Hand (Code-Änderungen):** bauen, prüfen, hochladen (nächster Abschnitt). Die CI (`.github/workflows/ci.yml`) prüft nur, sie deployt nicht.
2. **Automatisch (Redaktion):** Payload ruft nach jeder Veröffentlichung den Rebuild-Webhook auf, der die Seite neu baut ([Automatischer Rebuild](#automatischer-rebuild-bei-veröffentlichung-m9)).

### Von Hand bauen und hochladen

```bash
PAYLOAD_URL=https://redaktion.stoppramstein.de PAYLOAD_API_TOKEN=<api-key> npm run verify
rsync -avz --delete dist/ user@server:/var/www/stoppramstein/
```

`npm run verify` baut (der `postbuild`-Hook erzeugt dabei den Pagefind-Suchindex) und prüft die Ausgabe mit `check-dist`. **Ohne `PAYLOAD_URL` baut Astro aus den Fixtures.** Sobald das CMS läuft, würde ein solcher Upload alle Beiträge und Termine aus dem CMS durch den Fixture-Stand ersetzen. `PAYLOAD_API_TOKEN` ist der API-Key des Service-Nutzers (siehe [CMS-Infrastruktur](#cms-infrastruktur-docker)); er gehört in die Umgebung des Build-Rechners, nie ins Repository.

Solange es kein CMS gibt, entfallen `PAYLOAD_URL` und `PAYLOAD_API_TOKEN`.

## CMS-Infrastruktur (Docker)

Payload CMS 3 + PostgreSQL laufen per Docker Compose **auf demselben Server** wie die statische Seite. Alles CMS-Bezogene liegt in `cms/`.

```bash
cd cms
cp .env.example .env               # Werte ausfüllen (Secrets, Webhook, SMTP)
echo "<starkes-passwort>" > secrets/postgres_password.txt
docker compose up -d
```

Das Passwort in `secrets/postgres_password.txt` muss mit dem in `DATABASE_URI` übereinstimmen. Beschreibung aller Variablen: [`cms/README.md`](../cms/README.md#umgebungsvariablen).

Dienste (`cms/docker-compose.yml`):

| Dienst | Zweck |
|---------|-------|
| `postgres` | Datenbank, Volume `pgdata` |
| `payload` | Redaktionsoberfläche (Next.js), nur auf `127.0.0.1:3000`, nie direkt aus dem Internet erreichbar |
| `rebuild-webhook` | M9: nimmt den Webhook entgegen, baut die Astro-Seite, tauscht die Ausgabe aus (derzeit fehlerhaft, siehe unten) |
| `backup` | M10: nächtliches Backup (zurückgestellt, siehe unten) |

**Erstes Setup:**

1. `/admin` aufrufen. Payload fragt beim ersten Aufruf nach dem ersten Nutzer; Rolle **Admin** wählen.
2. Weitere Nutzer mit passender Rolle (`autor`, `redaktion`, `admin`) in der Admin-Oberfläche anlegen. Weil Payload keine Mails verschickt, setzt Admin die Passwörter.
3. Für den Astro-Build einen Service-Nutzer mit Rolle `autor` anlegen, dort „API-Schlüssel aktivieren“, den Schlüssel als `PAYLOAD_API_TOKEN` in der Build-Umgebung hinterlegen.

Lokale Entwicklung: [`cms/README.md`](../cms/README.md#schnellstart-lokale-entwicklung).

## Reverse-Proxy für die Redaktionsoberfläche

Eigene Subdomain `redaktion.stoppramstein.de` statt Pfad auf der Hauptdomain: Die Admin-Oberfläche braucht lockerere Header als die strikte CSP der öffentlichen Seite, und Cookies bleiben getrennt. Dieser Block steht nur hier, nicht in `deploy/`:

```caddyfile
redaktion.stoppramstein.de {
    reverse_proxy 127.0.0.1:3000

    header {
        X-Content-Type-Options nosniff
        X-Frame-Options DENY
        Referrer-Policy strict-origin-when-cross-origin
    }
}
```

Die Redaktionsoberfläche ist damit aus dem Internet erreichbar. Payload sperrt einen Zugang nach zehn Fehlversuchen für zehn Minuten (`cms/src/collections/Users.ts`). Ein Rate-Limit pro IP-Adresse vor dem Login (Caddy-Modul oder fail2ban) ist empfohlen und noch nicht beschrieben.

## Automatischer Rebuild bei Veröffentlichung (M9)

Ändert sich die öffentliche Fassung eines Beitrags oder Termins, ruft Payload den Dienst `rebuild-webhook` auf (`cms/src/hooks/triggerRebuild.ts` → `cms/webhook/rebuild-server.mjs`):

1. Prüft das gemeinsame Geheimnis `REBUILD_WEBHOOK_SECRET`.
2. Baut die Seite: `npm ci && npm run build && npm run check-dist`. Schlägt ein Schritt fehl, wird nicht getauscht; die zuletzt gebaute Fassung bleibt.
3. Bei Erfolg: Symlink-Wechsel auf ein neues Release-Verzeichnis.
4. Bei Fehlschlag: Log in `LOG_FILE` (Standard `/var/log/stoppramstein-rebuild.log`), E-Mail an `REDAKTION_NOTIFY_EMAIL`, falls `SMTP_HOST` gesetzt ist.

Mehrere Aufrufe kurz hintereinander werden nicht parallel gebaut.

**Derzeit nicht funktionsfähig.** Aus Code und Compose-Datei abgeleitet, nicht im Container geprüft; Behebung im Audit-Paket P2:

- `rename()` von `/site/dist` nach `/releases/…` geht über zwei Mounts und scheitert unter Linux (`EXDEV`).
- `cms/docker-compose.yml` setzt für den Dienst kein `PAYLOAD_URL`. Der Build nimmt deshalb die Fixtures statt der CMS-Inhalte.
- Der Symlink liegt im Docker-Volume `releases`; der Webserver liefert `/var/www/stoppramstein` aus und sieht ihn nicht.
- Das Löschen eines veröffentlichten Beitrags löst keinen Rebuild aus (nur `afterChange`, kein `afterDelete`).

## Backups und Wiederherstellung (M10)

**Zurückgestellt, bis Website und CMS beim endgültigen Anbieter laufen.** Der Code liegt vollständig auf GitHub; Daten gibt es erst mit dem CMS.

`cms/backup/backup.sh` ist gedacht für: nächtlich 03:00 Uhr `pg_dump` (gzip) und `tar` der Uploads, 14 Tage Aufbewahrung im Volume `backups`, optional eine Offsite-Kopie per `rclone` (`OFFSITE_RCLONE_REMOTE`, `secrets/rclone.conf`). **Ungetestet, nicht produktiv nutzen:** Der Datenbank-Dump ist vermutlich leer, und die Offsite-Kopie läuft vermutlich nie (Befunde in [`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md#backup-erzeugt-vermutlich-leere-datenbank-dumps)).

**Wiederherstellung:** noch nicht beschrieben. Sie wird zusammen mit dem Backup erarbeitet und einmal vollständig durchgespielt, bevor das CMS produktiv geht.

**Export als Markdown/JSON** (unabhängig von Payload, geprüft):

```bash
cd cms
npm run export   # schreibt nach cms/exports/{beitraege,termine}/
```

## Server-Konfiguration

Versionierte Vorlagen, Domain und TLS-Pfade beim Ausrollen anpassen:

- [`deploy/Caddyfile.example`](../deploy/Caddyfile.example) → `/etc/caddy/Caddyfile`
- [`deploy/nginx.conf.example`](../deploy/nginx.conf.example) → `/etc/nginx/sites-available/`

Beide setzen dieselbe CSP und dieselben Sicherheits-Header wie die Vorschau, liefern `/404.html` für fehlende Seiten aus und haben `/var/www/stoppramstein` als Wurzel. Die nginx-Vorlage ergänzt fehlende Schrägstriche per 301. `npm run check-source` prüft, dass die drei Header-Quellen übereinstimmen (`guidelines.md` §14.1). Welcher Webserver produktiv läuft, ist offen ([`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md#hosting-und-webserver)).

## 404-Handling

`src/pages/404.astro` wird als `dist/404.html` gebaut. Nach dem Deployment prüfen, dass Status 404 ankommt, nicht 200 oder eine Weiterleitung (`guidelines.md` §17.7):

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://stoppramstein.de/gibt-es-nicht/   # erwartet: 404
```

## Weiterleitungen

Veröffentlichte URLs bleiben erreichbar (`guidelines.md` §17.8). Zitate in Presse und Wissenschaft dürfen nicht ins Leere laufen.

- **Wo:** als feste 301-Paare in der Server-Konfiguration, also in den Vorlagen unter `deploy/` und von dort auf dem Server. Sie werden nie entfernt.
- **Alte WordPress-URLs:** Jede alte URL bekommt ein Ziel: die passende neue Seite, sonst die nächsthöhere Rubrik, nie pauschal die Startseite.
- **www:** `www.stoppramstein.de` wird per 301 auf `https://stoppramstein.de` umgeleitet, der Pfad bleibt erhalten.
- **Sicherheit:** Ziele sind feste interne Pfade, nie aus Query-Parametern übernommen (`guidelines.md` §14.8).
- **Stand:** Weiterleitungstabelle und `www`-Umleitung fehlen in beiden Vorlagen noch ([`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md#weiterleitungen-für-alte-urls-fehlen)). Die heutige 302-Weiterleitung auf die Vorschau ersetzt das nicht.

Prüfen nach dem Deployment:

```bash
curl -sI https://www.stoppramstein.de/fakten/ | grep -iE '^(HTTP|location)'   # erwartet: 301, location: https://stoppramstein.de/fakten/
```

## Header nach dem Deployment prüfen

Nach jedem Deployment, jeder Änderung der Server-Konfiguration und mindestens vierteljährlich (`guidelines.md` §14.9):

```bash
for path in / /404.html /gibt-es-nicht/; do
  echo "== $path"
  curl -sI "https://stoppramstein.de$path" | grep -iE '^(HTTP|content-security-policy|x-content-type-options|x-frame-options|referrer-policy|x-robots-tag)'
done
```

CSP, `X-Content-Type-Options`, `X-Frame-Options` und `Referrer-Policy` müssen bei jedem Pfad erscheinen, auch bei der Fehlerseite. `X-Robots-Tag` darf in der Produktion **nicht** erscheinen.

## Skripte und CSP

Die Produktion erlaubt nur `script-src 'self'`. Alle Skripte liegen als Dateien unter `public/scripts/` und werden per `<script type="module" src="…">` eingebunden. Kein `<script>` ohne `src`, keine `onclick="…"`-Attribute. `npm run check-dist` weist beides in der Build-Ausgabe ab (`guidelines.md` §6.2).
