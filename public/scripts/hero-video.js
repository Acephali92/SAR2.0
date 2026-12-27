// Stumme Hintergrundvideos: MitmachenHero, Slide 2 der Startseite und Hero von /mitmachen/aufruf/.
// Je Wurzel [data-hero-video-root] ein <video data-hero-video> und eine Leiste
// [data-hero-video-controls] mit <button data-hero-video-toggle> zum Anhalten (WCAG 2.2.2).
// Das Video spielt nur ab 1024 px Breite, ohne „Bewegung reduzieren“ (prefers-reduced-motion)
// und ohne Datensparmodus. Sonst wird es nicht geladen (preload="none") und das Foto bleibt
// stehen. Außerhalb des sichtbaren Bereichs pausiert es, damit es keine Rechenzeit kostet.
// Liegt die Wurzel in einem Slide des Startseiten-Karussells (.hero-slide), spielt das Video nur,
// solange der Slide aktiv ist (homepage.js setzt dann opacity-100). Im inaktiven Slide pausiert
// es, und die Leiste ist verborgen.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const wide = window.matchMedia('(min-width: 1024px)');
const saveData = Boolean(navigator.connection && navigator.connection.saveData);

const allowed = () => !reduceMotion.matches && wide.matches && !saveData;

function setup(root) {
  const video = root.querySelector('[data-hero-video]');
  const toggle = root.querySelector('[data-hero-video-toggle]');
  const controls = root.querySelector('[data-hero-video-controls]');
  if (!video || !toggle || !controls) return;

  const label = toggle.querySelector('[data-hero-video-label]');
  const iconPause = toggle.querySelector('[data-icon-pause]');
  const iconPlay = toggle.querySelector('[data-icon-play]');
  const slide = root.closest('.hero-slide');

  let pausedByUser = false;
  let visible = true;
  let started = false;

  const active = () => !slide || slide.classList.contains('opacity-100');

  const showControls = (show) => {
    if (show) controls.classList.replace('hidden', 'flex');
    else controls.classList.replace('flex', 'hidden');
  };

  const render = () => {
    const playing = !video.paused;
    if (label) label.textContent = playing ? 'Video anhalten' : 'Video abspielen';
    if (iconPause) iconPause.classList.toggle('hidden', !playing);
    if (iconPlay) iconPlay.classList.toggle('hidden', playing);
  };

  const play = () => {
    // Verweigert der Browser das Abspielen, bleibt das Foto sichtbar.
    video.play().catch(() => {});
  };

  const update = () => {
    if (!allowed()) {
      video.pause();
      video.classList.replace('opacity-100', 'opacity-0');
      showControls(false);
      return;
    }
    if (!active()) {
      video.pause();
      showControls(false);
      return;
    }
    if (started) showControls(true);
    if (visible && !pausedByUser) play();
    else video.pause();
  };

  video.addEventListener('playing', () => {
    // Der Slide kann gewechselt haben, während das Video noch lud.
    if (!active()) {
      video.pause();
      return;
    }
    started = true;
    video.classList.replace('opacity-0', 'opacity-100');
    showControls(true);
    render();
  });
  video.addEventListener('pause', render);

  toggle.addEventListener('click', () => {
    if (!allowed()) return;
    pausedByUser = !video.paused;
    if (pausedByUser) video.pause();
    else play();
  });

  reduceMotion.addEventListener('change', update);
  wide.addEventListener('change', update);

  if (slide) {
    new MutationObserver(update).observe(slide, { attributes: true, attributeFilter: ['class'] });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(video);
  } else {
    update();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-hero-video-root]').forEach(setup);
});
