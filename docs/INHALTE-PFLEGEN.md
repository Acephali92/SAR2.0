# Beiträge und Termine pflegen

Anleitung für alle, die auf stoppramstein.de Nachrichten, Analysen und Termine schreiben, prüfen und veröffentlichen. Du brauchst dafür nur einen Zugang zur Redaktionsoberfläche, kein Technikwissen.

Feste Seiten wie „Warum Ramstein“, „Mitmachen“, Impressum oder Datenschutz ändert das Technikteam. Änderungswünsche dafür bitte dort melden.

> **Stand Dezember 2026:** Die Redaktionsoberfläche ist noch nicht in Betrieb, und die Website aktualisiert sich noch nicht automatisch. Bis dahin stellt das Technikteam Beiträge und Termine von Hand ein. Die Schreibregeln unten gelten schon jetzt.

## 1. Zugang und Rollen

Den Zugang richtet eine Person mit der Rolle Admin ein. Du meldest dich mit E-Mail-Adresse und Passwort an. Nach zehn falschen Versuchen ist der Zugang für zehn Minuten gesperrt.

**Passwort vergessen:** Der Link „Passwort vergessen?“ auf der Anmeldeseite verschickt derzeit keine E-Mail. Wende dich an Admin; dort kann dir ein neues Passwort gesetzt werden.

Jede Person hat genau eine Rolle:

| Rolle | Darf |
|---|---|
| **Autor** | Beiträge und Termine anlegen, eigene bearbeiten und zur Freigabe einreichen. Eigene veröffentlichte Beiträge korrigieren (Abschnitt 7). Eigene Entwürfe löschen. Bilder hochladen. Sieht von anderen nur, was schon veröffentlicht ist. |
| **Redaktion** | Alles von Autor, dazu: alle Beiträge und Termine bearbeiten, freigeben, veröffentlichen, zeitlich planen, zurückziehen und löschen. Bilder ändern und löschen. |
| **Admin** | Alles von Redaktion, dazu: Zugänge anlegen, Rollen vergeben, Passwörter setzen. |

Zwei Grenzen setzt das System noch nicht durch. Halte dich trotzdem daran, das Technikteam schließt beide Lücken:

- Neue Beiträge und Termine legst du als **Entwurf** an. So ist das Statusfeld voreingestellt. Lass es so.
- Das Feld **Geplante Veröffentlichung** füllt nur die Redaktion aus (siehe Abschnitt 5).

## 2. Die Übersicht nach dem Anmelden

Oben auf der Startseite der Redaktionsoberfläche stehen vier Listen:

| Liste | Zeigt |
|---|---|
| Offene Entwürfe | Status „Entwurf“ |
| Warten auf Freigabe | Status „Zur Freigabe“ |
| Geplante Veröffentlichungen | eingetragene Veröffentlichungszeit, die noch bevorsteht |
| Anstehende Termine | Veranstaltungen ab heute, ohne abgesagte |

Mit der Rolle Autor siehst du nur deine eigenen Einträge. Ein Klick öffnet den Eintrag. Die Listen zeigen den zuletzt mit „Änderungen veröffentlichen“ bestätigten Status (siehe Abschnitt 5). Was nur automatisch zwischengespeichert ist, erscheint dort noch nicht.

## 3. Einen Beitrag schreiben

**Beiträge → Erstellen.** Das System speichert beim Schreiben alle paar Sekunden automatisch. Öffentlich wird dadurch nichts.

| Feld | Was hinein gehört |
|---|---|
| **Titel** (Pflicht) | Eindeutig und beschreibend, möglichst höchstens 50 Zeichen. Der Zusatz „Stopp Air Base Ramstein“ wird automatisch angehängt. |
| **Slug** (rechte Spalte) | Die Adresse des Beitrags: `stoppramstein.de/analysen/<slug>/`. Entsteht beim ersten Speichern aus dem Titel und bleibt danach gleich, auch wenn du den Titel änderst. Das System macht daraus Kleinbuchstaben mit Bindestrichen (aus „ä“ wird „ae“). Vor dem Einreichen prüfen, ob er kurz und verständlich ist und zum endgültigen Titel passt. Nach der Veröffentlichung nicht mehr ändern (Abschnitt 6). |
| **Beschreibung** (Pflicht, höchstens 160 Zeichen) | Ein bis zwei eigene Sätze. Erscheinen in Suchmaschinen, beim Teilen in sozialen Medien und in der Beitragsliste. Das System lässt nicht mehr als 160 Zeichen zu. |
| **Kategorie** (Pflicht) | Nachricht oder Analyse. Die Website zeigt derzeit alle Beiträge gemeinsam unter „Analysen“, ohne Unterschied. |
| **Inhalt** (Pflicht) | Der Text. Werkzeugleiste: Zwischenüberschriften (zwei Ebenen), fett, kursiv, Links, Zitate, Listen, Bilder. Die wichtigste Aussage gehört an den Anfang. |
| **Autor (Anzeige)** | Wählst du eine Person, steht ihr Name sichtbar am Beitrag. Leer lassen, wenn kein Name erscheinen soll. |
| **Themen/Tags** | Schlagworte. Erscheinen am Beitrag, die ersten zwei auch in der Beitragsliste. |
| **Quellen** | Je Eintrag eine Bezeichnung und eine Adresse. Erscheinen unter dem Beitrag als Liste „Quellen“. Bei Analysen mindestens eine (Abschnitt 6). |
| **Verwandte Beiträge** | Wird auf der Website derzeit nicht angezeigt. |
| **Verknüpfter Termin** | Wenn sich der Beitrag auf eine Veranstaltung bezieht. Der Beitrag verlinkt dann den Termin, und der Termin verlinkt den Beitrag. Beim Termin selbst ist dafür nichts einzutragen. |
| **Titelbild** | Erscheint derzeit nur als Vorschaubild beim Teilen in sozialen Medien, nicht im Beitrag selbst. |

**Bilder** (im Text oder als Titelbild): erlaubt sind PNG, JPEG und WebP, für Dokumente PDF. Beim Hochladen ist der **Alternativtext** Pflicht. Er beschreibt in einem Satz, was zu sehen ist, und wird Menschen vorgelesen, die das Bild nicht sehen können. Beispiel: „Demonstrierende mit Transparenten vor dem Haupttor der Air Base Ramstein.“ Bei PDFs: kurze Inhaltsangabe. Hochgeladene Bilder ändern oder löschen kann nur die Redaktion.

## 4. Einen Termin anlegen

**Termine → Erstellen.** Titel, Slug, Beschreibung und Titelbild wie beim Beitrag; die Adresse lautet `stoppramstein.de/aktionen/<slug>/`.

| Feld | Was hinein gehört |
|---|---|
| **Inhalt** (Pflicht) | Beschreibung der Veranstaltung: Ablauf, Programm, was mitzubringen ist. |
| **Art der Veranstaltung** (Pflicht) | Friedenswoche, Demonstration, Konferenz, Workshop oder Sonstiges. |
| **Beginn** (Pflicht), **Ende** | Ende nur bei mehrtägigen Veranstaltungen. |
| **Ort** | Name des Orts (Pflicht), Adresse, Stadt. |
| **Anmeldelink** | Vollständige Adresse ab `https://`. Wird nur angezeigt, solange der Termin „Demnächst“ ist. |
| **Veranstaltungsstatus** | Demnächst, Läuft gerade, Abgeschlossen, Abgesagt. Ändert sich **nicht** von selbst (siehe unten). |
| **Zugehörige Beiträge** | Füllt sich von selbst, sobald ein Beitrag diesen Termin verknüpft. |

Den **Veranstaltungsstatus** pflegst du von Hand:

- **Nach der Veranstaltung** auf „Abgeschlossen“ stellen. Solange er auf „Demnächst“ oder „Läuft gerade“ steht, führt die Website den Termin weiter unter den kommenden Terminen.
- **Fällt eine Veranstaltung aus,** auf „Abgesagt“ stellen, nicht löschen. Der Termin bleibt mit dem Hinweis „abgesagt“ sichtbar, und Links darauf funktionieren weiter.

## 5. Prüfen und veröffentlichen

Jeder Beitrag und jeder Termin durchläuft drei Stufen. Den Status stellst du in der rechten Spalte um.

**Wichtig:** Eine Änderung des Status wird erst wirksam, wenn du danach oben auf **„Änderungen veröffentlichen“** klickst. Das automatische Zwischenspeichern reicht dafür nicht. Der Klick macht den Beitrag nur dann öffentlich, wenn der Status „Veröffentlicht“ ist.

1. **Entwurf:** Du schreibst in Ruhe. Niemand außer dir, der Redaktion und Admin sieht den Text.
2. **Zur Freigabe:** Ist der Text fertig, stellst du den Status auf „Zur Freigabe“ und klickst „Änderungen veröffentlichen“. Der Beitrag erscheint bei der Redaktion unter „Warten auf Freigabe“. Öffentlich ist er noch nicht. Zurück auf „Entwurf“ stellen kann ihn nur die Redaktion, etwa mit einem Korrekturwunsch.
3. **Veröffentlicht:** Die Redaktion prüft Fakten, Quellen, Rechtschreibung, Bilder und Adresse. Dann stellt sie den Status auf „Veröffentlicht“ und klickt „Änderungen veröffentlichen“. Jetzt ist der Beitrag freigegeben. Das Datum „Veröffentlicht am“ setzt das System beim ersten Mal selbst.

**Vorschau:** Oben rechts im Beitrag öffnet der Knopf **Vorschau** (Symbol „Link nach außen“) eine Ansicht in einem neuen Tab. Sie zeigt den aktuellen Stand samt Entwurf ungefähr so, wie er auf der Website aussieht, mit dem gelben Hinweis „Vorschau — nicht öffentlich“. Kopf- und Fußzeile der Website fehlen dort. Die Vorschau funktioniert nur angemeldet; ein Link darauf lässt sich nicht an Außenstehende weitergeben. Mit der Rolle Autor siehst du nur deine eigenen Beiträge in der Vorschau.

**Zeitgesteuert veröffentlichen (nur Redaktion):** Soll ein geprüfter Beitrag erst später online gehen, zum Beispiel am Morgen einer Aktion:

1. Im Feld **Geplante Veröffentlichung** Datum und Uhrzeit eintragen.
2. Status auf „Zur Freigabe“ lassen bzw. stellen.
3. „Änderungen veröffentlichen“ klicken.

Das System schaut alle fünf Minuten nach und veröffentlicht den Beitrag, sobald die Zeit erreicht ist. Es veröffentlicht dabei jeden Beitrag mit Status „Zur Freigabe“ und erreichter Zeit, ohne weitere Prüfung. Deshalb trägt nur die Redaktion eine Zeit ein, und erst nachdem sie den Text geprüft hat.

## 6. Schreibregeln

Vor dem Einreichen und vor dem Veröffentlichen durchgehen:

- [ ] **Belegt:** Jede Zahl und jede Tatsachenbehauptung hat eine Quelle, möglichst die Originalquelle (Behörde, Studie, Gericht), nicht nur einen Zeitungsartikel, der sie zitiert. Die Bezeichnung nennt Urheber und Titel, zum Beispiel „Statistisches Bundesamt, Bevölkerungsbericht 2026“. Belege stehen als Link an der Aussage und zusätzlich im Feld „Quellen“. Bei Analysen ist mindestens eine Quelle Pflicht.
- [ ] **Nichts erfunden:** Keine Zahlen, Zitate, Personen oder Quellen ergänzen, die du nicht nachweisen kannst. Lässt sich eine Aussage nicht belegen, lass sie weg und gib sie an die Redaktion weiter.
- [ ] **Keine Gendersprache:** Keine Formen mit Doppelpunkt, Sternchen, Unterstrich oder Binnen-I (`Autor:innen`, `Leser*innen`, `Helfer_innen`, `BürgerInnen`). Stattdessen ein neutrales Wort („Redaktion“, „Team“, „Mitglieder“) oder die generische Form („Autoren“, „Nutzer“). Ausnahme: wörtliche Zitate bleiben unverändert.
- [ ] **Links sagen, wohin sie führen:** „Bericht des Wissenschaftlichen Dienstes zu Ramstein“ statt „hier“ oder „mehr“. Adressen immer vollständig ab `https://`.
- [ ] **Nichts einbetten:** Videos, Karten oder Social-Media-Beiträge verlinken, nicht einbetten. Eingebettete Inhalte schicken beim Aufruf Daten der Lesenden an fremde Firmen. Soll ein Video doch direkt auf der Seite laufen, das Technikteam fragen.
- [ ] **Bildrechte:** Nur Bilder hochladen, für die der Verein ein Nutzungsrecht hat. Die Erlaubnis schriftlich festhalten (zum Beispiel eine E-Mail) und der Redaktion geben. Fotos, auf denen Personen erkennbar sind, nur mit deren Einwilligung.
- [ ] **Eine klare Handlung je Abschnitt:** Höchstens eine Aufforderung wie „Zur Anmeldung“ oder „Jetzt spenden“. Keine Druck- oder Lockformulierungen.
- [ ] **Querverweise:** Wo es passt, auf die Argumente unter „Warum Ramstein“, die Faktenseite oder verwandte Beiträge verlinken.
- [ ] **Adresse bleibt:** Nach der Veröffentlichung den Slug nicht mehr ändern, auch nicht, wenn sich der Titel ändert. Presse, Studien und andere Seiten verlinken darauf. Muss die Adresse doch geändert werden, zuerst das Technikteam fragen; es richtet eine Weiterleitung ein.

## 7. Korrigieren, zurückziehen, ältere Fassung

**Korrektur an einem veröffentlichten Beitrag:** Öffnen, ändern, „Änderungen veröffentlichen“ klicken. Erst dann ersetzt die Korrektur die öffentliche Fassung; bis dahin bleibt die alte stehen. Das gilt auch für die Rolle Autor bei eigenen Beiträgen: Die Korrektur geht **ohne erneute Freigabe** online. Kleine Korrekturen (Tippfehler, defekter Link) sind so in Ordnung. Neue Aussagen oder Zahlen vorher mit der Redaktion abstimmen.

**Zurückziehen (nur Redaktion):** Status auf „Entwurf“ stellen und „Änderungen veröffentlichen“ klicken. Der Beitrag verschwindet von der Website, bleibt aber in der Redaktionsoberfläche erhalten.

**Nicht löschen, was schon veröffentlicht war:** Ein gelöschter Beitrag bleibt bis zur nächsten Aktualisierung der Website sichtbar, und seine Adresse führt danach ins Leere. Zurückziehen statt löschen. Termine, die ausfallen, auf „Abgesagt“ stellen (Abschnitt 4).

**Ältere Fassung wiederherstellen:** Reiter **Versionen** im Beitrag. Dort liegen die früheren Stände, und „Wiederherstellen“ schreibt den gewählten Stand zurück. Der bisherige Stand bleibt als Version erhalten. Mit der Rolle Autor geht das nur bei eigenen Beiträgen, die noch nicht veröffentlicht sind; sonst erscheint ein Hinweis, die Redaktion anzusprechen. Nach dem Wiederherstellen den Status in der rechten Spalte prüfen und mit „Änderungen veröffentlichen“ bestätigen.

## 8. Wann ist es online?

Sobald die Redaktionsoberfläche in Betrieb ist, baut sich die Website nach jedem Klick auf „Änderungen veröffentlichen“, der die öffentliche Fassung ändert, von selbst neu. Die Änderung ist dann in der Regel nach wenigen Minuten online, bei geplanter Veröffentlichung bis zu fünf Minuten nach der eingetragenen Zeit plus diese Bauzeit. Schlägt der Neubau fehl, bleibt die bisherige Fassung der Website stehen.

Schau nach dem Veröffentlichen kurz auf der Website nach, ob alles wie gewünscht aussieht.

## 9. Häufige Probleme

**„Warten auf Freigabe“ ist leer, obwohl ich eingereicht habe.** Nach dem Umstellen auf „Zur Freigabe“ fehlt der Klick auf „Änderungen veröffentlichen“ (Abschnitt 5).

**Ich kann den Status nicht auf „Veröffentlicht“ stellen.** Das darf nur die Redaktion. Mit der Rolle Autor kommst du bis „Zur Freigabe“.

**Ich sehe die Entwürfe anderer nicht.** Absicht: Mit der Rolle Autor siehst du nur eigene Entwürfe, damit niemand versehentlich fremde, unfertige Texte ändert.

**Das Bild lässt sich nicht speichern.** Der Alternativtext fehlt, oder das Format ist nicht PNG, JPEG, WebP oder PDF.

**Die Beschreibung lässt sich nicht speichern.** Sie ist länger als 160 Zeichen.

**Meine Änderung ist nicht auf der Website.** Prüfen: Status „Veröffentlicht“ und danach „Änderungen veröffentlichen“ geklickt? Wenn ja und nach einer Viertelstunde noch nichts zu sehen ist, dem Technikteam Bescheid geben.
