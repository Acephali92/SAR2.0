## Was und warum

<!-- Was ändert sich, und warum? Bei Inhalten: Quellen nennen (guidelines.md §4.6). -->

## Prüfung

<!-- Was wurde wie geprüft? Was nicht, und warum nicht? -->

## Definition of Done (guidelines.md §18.2)

- [ ] Vollständig: keine Platzhalter, keine auskommentierten Reste; Offenes steht in `docs/OFFENE-PUNKTE.md` bzw. `docs/REDAKTION-TODO.md`
- [ ] `npm run verify` läuft fehlerfrei; bei CMS-Änderungen auch `cd cms && npx tsc --noEmit && npm run build`
- [ ] Bestehende Funktionen und Adressen funktionieren weiter; umbenannte oder gelöschte Seiten haben eine Weiterleitung (§17.8)
- [ ] Barrierefreiheit nicht verschlechtert: Tastatur, Fokus, Kontrast, Überschriften (§8)
- [ ] Doku beschreibt den neuen Stand (`guidelines.md`, `README.md`, `CONTRIBUTING.md`, `docs/`)
- [ ] Commits nach §13.1; Fehlerbehebung oder Umbau mit Eintrag in `docs/AENDERUNGSPROTOKOLL.md`
- [ ] Neue Ausnahme in `scripts/regel-ausnahmen.json` nur mit Begründung und Verweis (§12.3)
