// Hintergrundvideo im Hero (MitmachenHero): <video data-hero-video> über dem Foto und
// [data-hero-video-controls] mit Nachweis und <button data-hero-video-toggle> zum Anhalten (WCAG 2.2.2).
// Das Video spielt nur ab 1024 px Breite, ohne „Bewegung reduzieren“ (prefers-reduced-motion)
// und ohne Datensparmodus. Sonst wird es nicht geladen (preload="none") und das Foto bleibt
// stehen. Außerhalb des sichtbaren Bereichs pausiert es, damit es keine Rechenzeit kostet.
document.addEventListener('DOMContentLoaded', () => {
  const video = document.querySelector('[data-hero-video]');
  const toggle = document.querySelector('[data-hero-video-toggle]');
  const controls = document.querySelector('[data-hero-video-controls]');
  if (!video || !toggle || !controls) return;

  const label = toggle.querySelector('[data-hero-video-label]');
  const iconPause = toggle.querySelector('[data-icon-pause]');
  const iconPlay = toggle.querySelector('[data-icon-play]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wide = window.matchMedia('(min-width: 1024px)');
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  let pausedByUser = false;
  let visible = true;

  const allowed = () => !reduceMotion.matches && wide.matches && !saveData;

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
      controls.classList.replace('flex', 'hidden');
      return;
    }
    if (visible && !pausedByUser) play();
    else video.pause();
  };

  video.addEventListener('playing', () => {
    video.classList.replace('opacity-0', 'opacity-100');
    controls.classList.replace('hidden', 'flex');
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

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(video);
  } else {
    update();
  }
});
