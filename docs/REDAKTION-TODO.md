# Redaktion-TODO

Offene Punkte für die **Redaktion**: Aussagen ohne Beleg, inhaltliche Lücken und Entscheidungen, die die Redaktion treffen muss. Referenziert in `CLAUDE.md`.

Was nicht hierher gehört:

- Technische und betriebliche offene Punkte: [`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md)
- Erledigte Fehlerbehebungen und Umbauten: [`AENDERUNGSPROTOKOLL.md`](./AENDERUNGSPROTOKOLL.md)
- Anleitung zum Pflegen von Inhalten: [`INHALTE-PFLEGEN.md`](./INHALTE-PFLEGEN.md)

## Unbelegte Aussagen

- **Mitgliedsbeitrag bestätigen:** `src/pages/mitmachen/mitglied-werden.astro` nennt 120 € im Jahr, ermäßigt 60 € („ab 5 € im Monat“), weitere Ermäßigungen möglich. Quelle ist der Antrag auf Fördermitgliedschaft von 05/2023 aus den alten WordPress-Uploads. Vom Verein bestätigen lassen, dass die Beträge noch gelten. Die alte Angabe „Höhe selbst bestimmen, Mindestbeitrag 5 €“ hatte keine Quelle und ist gestrichen.

## Inhaltliche Lücken

- **Pressearchiv verweist auf die alte Website:** `src/content/seiten/presse.md` verlinkt „Ältere Pressemitteilungen“ auf `https://www.stoppramstein.de/presse/`. Die alte Seite ist nicht mehr erreichbar, nach dem Umzug zeigt die Adresse auf die neue Seite. Ältere Pressemitteilungen werden mit der Migration der Altdaten übernommen (Branch `feat/wordpress-altdaten`). Danach den Link auf die neue Stelle setzen.
- **Titel der Analyse zu Venezuela kürzen:** Der Titel „Was hat der US-Völkerrechtsbruch gegenüber Venezuela mit der Air Base Ramstein zu tun?“ ergibt mit dem Zusatz „— Stopp Air Base Ramstein“ 112 Zeichen. Suchmaschinen zeigen etwa 60–70 Zeichen; `guidelines.md` §17.1 erlaubt höchstens 70. Die Redaktion schlägt einen kürzeren Titel vor (höchstens 44 Zeichen ohne Zusatz). Die Adresse `/analysen/venezuela-ramstein/` bleibt unverändert.
- **Gendersprache im Aufruf-Text:** `src/content/mitmachen/aufruf.md` enthält jetzt den unveränderten Originaltext des ersten Aufrufs von 2015, mit `MitarbeiterInnen` und `BürgerInnen`. `/mitmachen/aufruf/` zeigt ihn als Archiv und kennzeichnet ihn als Wortlaut der früheren Website. Die Redaktion bestätigt, dass das als Zitat so stehen bleibt.

- **Laufzeit des Films „Ramstein – Das letzte Gefecht“:** Weder NuoFlix noch YouTube nennen sie auf der Filmseite. Bei Bedarf beim Filmemacher erfragen und im Film-Abschnitt der Startseite (`src/pages/index.astro`, Objekt `film`) ergänzen.

- **Antrag auf Fördermitgliedschaft fehlt:** Die Mitgliedsseite bietet nur E-Mail und Post an. Der alte Antrag (PDF, 05/2023) wird bewusst nicht verlinkt, weil er eine abweichende Postanschrift nennt. Sobald der Verein einen aktuellen Antrag liefert, als PDF unter `public/` ablegen und auf `/mitmachen/mitglied-werden/` im Abschnitt „So werden Sie Mitglied“ verlinken.
- **Bildnachweis Mitgliedsseite:** Die Fotos `public/images/mitglied-werden-hero-*` (Demonstrationszug am durchgestrichenen Air-Base-Wegweiser) und `public/images/mitglied-werden-gemeinschaft-*` (Lagerfeuer) stammen aus der Kampagne. Falls gewünscht, Urheber und Jahr als Bildnachweis ergänzen.

## Offene Entscheidungen

- **Bildnachweis Hero `/mitmachen/aufruf/` vervollständigen:** Das Drohnenfoto (`public/images/aufruf-hero-*`) stammt von Defence Images und steht unter CC BY-NC 2.0. Die Seite nennt „Foto: Defence Images, CC BY-NC 2.0, bearbeitet“ mit Link zur Lizenz. Die Lizenz verlangt, soweit möglich, auch Titel und Adresse der Originalseite sowie den Fotografen, falls genannt. Beides nachreichen und in `heroImage` in `src/pages/mitmachen/aufruf.astro` ergänzen. „NC“ heißt: keine kommerzielle Nutzung. Für die Seite des gemeinnützigen Vereins ist das gegeben, das Bild darf aber nicht in Merchandise oder bezahlte Anzeigen wandern. Aufnahmeort ist nicht Ramstein; Bildunterschriften dürfen keinen Ort behaupten.
- **Beschluss zu den Aufrufen belegen:** Vorstand und Datenschutzbeauftragter haben beschlossen, ausdrücklich auf den neuen Aufruf auf ramsteinschliessen.de hinzuweisen und vom ersten Aufruf nur das Ergebnis zu veröffentlichen (25.305 Unterschriften, 59 Erstunterzeichnende), keine Namen. Datum und Fundstelle (z. B. Protokoll) außerhalb des Repositorys ablegen und hier nachtragen. Zu klären bleibt, wie lange die Rohdaten der alten Unterschriften aufbewahrt und wann sie gelöscht werden.
- **Neuer Aufruf aktuell halten:** Titel, Wortlaut und Unterschriftswege in `src/data/aufrufe.ts` stammen von ramsteinschliessen.de (abgerufen am 05.12.2026). Ändert sich der Aufruf dort, hier nachziehen. Die Seite zeigt keinen Zähler. Falls ramsteinschliessen.de später einen veröffentlicht, kann die Redaktion ihn mit Stand und Quelle ergänzen.

- **Bildrechte Film „Ramstein – Das letzte Gefecht“ belegen:** Norbert Fleischer (Filmemacher) und Frank Höger (Herausgeber) haben erlaubt, das Vorschaubild selbst zu hosten (`public/images/film-ramstein-das-letzte-gefecht.*`). Die Erlaubnis schriftlich (z. B. E-Mail) außerhalb des Repositorys ablegen, damit sie bei Nachfragen vorliegt.
- **Datenschutz-Abschnitt zum Odysee-Video prüfen:** `src/content/seiten/datenschutz.md`, „Video von Odysee (nur nach Klick)“. Bei der rechtlichen Prüfung der Datenschutzerklärung mitprüfen: Rechtsgrundlage für die Übermittlung in die USA, den Anbieter und die Google-Dienste, die der Odysee-Player nach dem Klick nachlädt (Tag Manager, Analytics, DoubleClick, geprüft am 2026-11-10). Space Odysee Inc., New York, ist der Name aus der Datenschutzerklärung von Odysee (Stand 2025-02-13). Er wurde nur über ein Suchergebnis ermittelt, weil die Seite ohne JavaScript leer bleibt.

- **Ziele für alte Adressen ohne Gegenstück:** Alte Adressen der WordPress-Seite müssen weiter funktionieren (`guidelines.md` §17.8). Für einige ist unklar, wohin sie führen sollen, weil es die Seite so nicht mehr gibt: `/nachrichten/`, `/infomaterial/`, `/newsletter`, `/impressionen-2025/`, `/event/`. Zu entscheiden ist je Adresse: passende neue Seite, nächsthöhere Rubrik (z. B. `/aktionen/`, `/analysen/`) oder bewusst „nicht mehr vorhanden“ (404). Ebenso offen: `/aufruf-zur-demo-am-14-februar-2026-in-muenchen/`, falls der Aufruf nicht als Beitrag oder Termin übernommen wurde. Weitere alte Adressen kommen hinzu, sobald das vollständige Inventar aus den alten WordPress-Daten vorliegt. Die Liste aller alten Adressen steht in [`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md#weiterleitungen-für-alte-urls-fehlen).

- **Kategorie und „Verwandte Beiträge“:** Im CMS muss jeder Beitrag als „Nachricht“ oder „Analyse“ eingeordnet werden, die Website zeigt aber alle gemeinsam unter „Analysen“. Das Feld „Verwandte Beiträge“ erscheint auf der Website gar nicht. Zu entscheiden: Sollen Nachrichten getrennt erscheinen (eigene Liste oder Kennzeichnung), und sollen verwandte Beiträge unter dem Beitrag stehen? Sonst werden die Felder entfernt. Technik: [`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md#cms-felder-ohne-wirkung-auf-der-website).

- **Titelbild im Artikel:** Das Titelbild eines Beitrags aus dem CMS erscheint bisher nur als Vorschaubild beim Teilen in sozialen Medien (`og:image`), nicht im Artikel selbst. Zu entscheiden ist, wo es im Artikel stehen soll. Vorschlag: unter dem Anrisstext, so wie in der Vorschau der Redaktionsoberfläche. Die technische Umsetzung folgt danach, siehe [`OFFENE-PUNKTE.md`](./OFFENE-PUNKTE.md#titelbild-im-artikel-anzeigen).

- **Postanschrift des Vereins klären:** Drei Quellen nennen verschiedene Anschriften. Das Impressum (und damit `/kontakt/`, `/datenschutz/` und die Mitgliedsseite) nennt Saarstr. 2, 67366 Weingarten. Der Antrag von 05/2023 nennt Postfach 51 11 40, 13371 Berlin, die alte WordPress-Seite „Werde Mitglied“ Postfach 27 04 15, 13474 Berlin. Klären, welche Anschrift für Mitgliedsanträge gilt.
