// Hebt im Inhaltsverzeichnis der Kernargumente das Kapitel hervor, in dem man gerade liest.
// Die Liste selbst entsteht beim Build (src/layouts/ArgumentLayout.astro) und funktioniert ohne JavaScript.
// Aktiv ist die letzte Überschrift, die schon über die Lesemarke (120 px unter dem Fensterrand) gescrollt ist.

const LESEMARKE = 120;

const links = [...document.querySelectorAll('#toc [data-toc-link]')];
const ziele = links
  .map((link) => ({ link, ziel: document.getElementById(link.dataset.tocLink) }))
  .filter((eintrag) => eintrag.ziel);

let aktiv = null;
let geplant = false;

function aktualisieren() {
  geplant = false;
  let neu = null;
  for (const eintrag of ziele) {
    if (eintrag.ziel.getBoundingClientRect().top <= LESEMARKE) neu = eintrag;
    else break;
  }
  if (neu === aktiv) return;
  if (aktiv) {
    aktiv.link.classList.remove('is-active');
    aktiv.link.removeAttribute('aria-current');
  }
  if (neu) {
    neu.link.classList.add('is-active');
    neu.link.setAttribute('aria-current', 'location');
  }
  aktiv = neu;
}

function planen() {
  if (geplant) return;
  geplant = true;
  requestAnimationFrame(aktualisieren);
}

if (ziele.length > 0) {
  addEventListener('scroll', planen, { passive: true });
  addEventListener('resize', planen, { passive: true });
  // Auf- und Zuklappen einer Vertiefung verschiebt die folgenden Kapitel (toggle steigt nicht auf)
  document.addEventListener('toggle', planen, true);
  aktualisieren();
}
