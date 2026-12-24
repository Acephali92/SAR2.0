// Aufklappbare Vertiefungen im Dossier (src/lib/dossier.ts, Frontmatter-Block dossier.vertiefungen).
//
// Ohne JavaScript ist der ganze Text sichtbar. Mit JavaScript fasst das Skript je Vertiefung die Blöcke
// unter einer Überschrift zusammen: vom Block, dessen Text mit „ab“ beginnt, bis vor den Block mit „bis“
// (ohne „bis“: bis zur nächsten Überschrift). Daraus wird <details class="vertiefung">.
// Die Textanfänge prüft der Build (pruefeDossier); findet das Skript einen trotzdem nicht, bleibt der Text offen.

const prosa = document.querySelector('.prose-argument[data-vertiefung]');
const steuerung = document.querySelector('[data-vertiefung-steuerung]');

const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
const istUeberschrift = (el) => /^H[1-6]$/.test(el.tagName);

function einklappen(v) {
  const ueberschrift = document.getElementById(v.abschnitt);
  if (!ueberschrift || !prosa.contains(ueberschrift)) {
    console.warn(`Vertiefung „${v.titel}“: Überschrift #${v.abschnitt} fehlt.`);
    return null;
  }
  const bloecke = [];
  for (let el = ueberschrift.nextElementSibling; el && !istUeberschrift(el); el = el.nextElementSibling) bloecke.push(el);

  const start = bloecke.findIndex((b) => text(b).startsWith(v.ab));
  const ende = v.bis ? bloecke.findIndex((b, i) => i > start && text(b).startsWith(v.bis)) : bloecke.length;
  if (start < 0 || ende < 0) {
    console.warn(`Vertiefung „${v.titel}“: Textstelle „${start < 0 ? v.ab : v.bis}“ nicht gefunden, Text bleibt offen.`);
    return null;
  }

  const details = document.createElement('details');
  details.className = 'vertiefung';
  const summary = document.createElement('summary');
  summary.textContent = `Vertiefung: ${v.titel}`;
  bloecke[start].before(details);
  details.append(summary, ...bloecke.slice(start, ende));
  return details;
}

function schalterEinrichten(alle) {
  const schalter = document.createElement('button');
  schalter.type = 'button';
  schalter.className = 'vertiefung-schalter';
  const beschriften = () => {
    schalter.textContent = alle.every((d) => d.open) ? 'Alle Vertiefungen schließen' : 'Alle Vertiefungen öffnen';
  };
  schalter.addEventListener('click', () => {
    const oeffnen = !alle.every((d) => d.open);
    for (const d of alle) d.open = oeffnen;
    beschriften();
  });
  for (const d of alle) d.addEventListener('toggle', beschriften);
  beschriften();
  steuerung.append(schalter);
}

// Ein Sprungziel in einer zugeklappten Vertiefung öffnet sie.
function zielOeffnen() {
  const id = decodeURIComponent(location.hash.slice(1));
  const ziel = id && document.getElementById(id);
  const details = ziel && ziel.closest('details.vertiefung');
  if (details && !details.open) {
    details.open = true;
    ziel.scrollIntoView();
  }
}

if (prosa) {
  let konfiguration = [];
  try {
    konfiguration = JSON.parse(prosa.dataset.vertiefung);
  } catch {
    console.warn('Vertiefungen: data-vertiefung ist kein gültiges JSON.');
  }
  const alle = konfiguration.map(einklappen).filter(Boolean);

  if (alle.length > 0) {
    if (steuerung) schalterEinrichten(alle);

    // Zum Drucken alles öffnen, danach den vorigen Zustand wiederherstellen
    let vorDemDruck = [];
    addEventListener('beforeprint', () => {
      vorDemDruck = alle.map((d) => d.open);
      for (const d of alle) d.open = true;
    });
    addEventListener('afterprint', () => {
      alle.forEach((d, i) => (d.open = vorDemDruck[i] ?? d.open));
    });

    addEventListener('hashchange', zielOeffnen);
    zielOeffnen();
  }
}
