// Beleg-Vorschau: Ein Klick auf einen Beleg [n] (Link auf #quelle-n) zeigt die Quelle in einem Popover,
// statt ans Seitenende zu springen. Inhalt kommt aus dem Quellenverzeichnis der Seite (li#quelle-n).
//
// - Popover-API: Escape und ein Klick daneben schließen; danach geht der Fokus zurück zum Beleg.
// - Das Popover steht im DOM direkt hinter dem Beleg, damit Tab von dort hinein- und wieder herausführt.
// - Ohne Popover-API oder ohne JavaScript bleibt der normale Sprung ins Quellenverzeichnis.
// - Mit Strg/Cmd/Umschalt oder mittlerer Maustaste bleibt der Link ein normaler Link.

const BELEG = 'a[href^="#quelle-"]';

if ('popover' in HTMLElement.prototype) {
  const vorschau = document.createElement('div');
  vorschau.className = 'beleg-vorschau';
  vorschau.setAttribute('popover', 'auto');
  vorschau.setAttribute('role', 'dialog');

  let ausloeser = null;
  let fokusLassen = false;
  let breite = innerWidth;
  let geplant = false;

  const element = (tag, klasse, inhalt) => {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    if (inhalt) el.textContent = inhalt;
    return el;
  };

  const istBeleg = (link) => link && !link.closest('.sources-list') && !vorschau.contains(link);

  function quelle(nr) {
    const link = document.querySelector(`li#quelle-${CSS.escape(nr)} a.source-link`);
    return link ? { label: link.textContent.replace(/\s+/g, ' ').trim(), url: link.href } : null;
  }

  function fuellen(nr, q) {
    vorschau.setAttribute('aria-label', `Quelle ${nr}`);

    const zu = element('button', 'beleg-vorschau-zu', '×');
    zu.type = 'button';
    zu.setAttribute('aria-label', 'Vorschau schließen');
    zu.addEventListener('click', () => vorschau.hidePopover());
    const kopf = element('div', 'beleg-vorschau-kopf');
    kopf.append(element('span', '', `Quelle ${nr}`), zu);

    const titel = element('a', 'beleg-vorschau-titel', q.label);
    titel.href = q.url;
    titel.target = '_blank';
    titel.rel = 'noopener noreferrer';
    titel.append(element('span', 'sr-only', ' (öffnet in neuem Tab)'));

    let host = '';
    try {
      host = new URL(q.url).hostname.replace(/^www\./, '');
    } catch {
      host = '';
    }

    const liste = element('a', 'beleg-vorschau-liste', 'Im Quellenverzeichnis anzeigen');
    liste.href = `#quelle-${nr}`;
    liste.addEventListener('click', () => {
      fokusLassen = true;
      vorschau.hidePopover();
    });

    vorschau.replaceChildren(kopf, titel, ...(host ? [element('span', 'beleg-vorschau-host', host)] : []), liste);
  }

  // Popover liegt in der obersten Ebene, position: fixed (Fensterkoordinaten). Beim Scrollen folgt es dem Beleg.
  // (position: absolute bezieht sich dort in Firefox nicht verlässlich auf das Dokument.)
  function positionieren(link) {
    const r = link.getBoundingClientRect();
    const rand = 8;
    const abstand = 6;
    const w = vorschau.offsetWidth;
    const h = vorschau.offsetHeight;
    const sichtbar = document.documentElement.clientWidth;
    const links = Math.max(rand, Math.min(r.left, sichtbar - w - rand));
    const passtDarunter = r.bottom + abstand + h <= innerHeight - rand;
    const passtDarueber = r.top - abstand - h >= rand;
    const oben = !passtDarunter && passtDarueber ? r.top - abstand - h : r.bottom + abstand;
    vorschau.style.left = `${links}px`;
    vorschau.style.top = `${oben}px`;
  }

  function mitfuehren() {
    if (geplant || !ausloeser) return;
    geplant = true;
    requestAnimationFrame(() => {
      geplant = false;
      if (ausloeser) positionieren(ausloeser);
    });
  }

  function oeffnen(link, nr, q) {
    if (vorschau.matches(':popover-open')) vorschau.hidePopover();
    fuellen(nr, q);
    link.after(vorschau);
    ausloeser = link;
    vorschau.showPopover();
    positionieren(link);
    addEventListener('scroll', mitfuehren, { passive: true });
    link.setAttribute('aria-expanded', 'true');
    vorschau.querySelector('.beleg-vorschau-titel').focus({ preventScroll: true });
  }

  vorschau.addEventListener('toggle', (event) => {
    if (event.newState !== 'closed') return;
    const link = ausloeser;
    ausloeser = null;
    removeEventListener('scroll', mitfuehren);
    if (!link) return;
    link.setAttribute('aria-expanded', 'false');
    if (fokusLassen) {
      fokusLassen = false;
      return;
    }
    if (document.activeElement === document.body || vorschau.contains(document.activeElement)) {
      link.focus({ preventScroll: true });
    }
  });

  // Mit Tab aus der Vorschau heraus: schließen, Fokus bleibt, wohin er gegangen ist.
  vorschau.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !vorschau.contains(event.relatedTarget) && vorschau.matches(':popover-open')) {
      fokusLassen = true;
      vorschau.hidePopover();
    }
  });

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest(BELEG);
    if (!istBeleg(link)) return;
    const nr = link.getAttribute('href').slice('#quelle-'.length);
    const q = quelle(nr);
    if (!q) return;
    event.preventDefault();
    oeffnen(link, nr, q);
  });

  // Nur bei geänderter Breite schließen (mobil ändert Scrollen die Höhe des Fensters)
  addEventListener('resize', () => {
    if (innerWidth === breite) return;
    breite = innerWidth;
    if (vorschau.matches(':popover-open')) vorschau.hidePopover();
  });

  for (const link of document.querySelectorAll(BELEG)) {
    if (!istBeleg(link)) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-expanded', 'false');
  }
}
