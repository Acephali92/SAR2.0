// Scroll companion for the Fakten page: a drone in the right margin that
// follows the reader through the chapters marked with data-drone-zone.
//
// - Aligns with the active heading and pitches toward it; springs, no library.
// - Turns its nose toward a mouse pointer (never touch or pen).
// - Static under prefers-reduced-motion; loop stops when settled or the tab is hidden.
// - Only runs where the CSS shows it (wide screens with a free right margin).

const companion = document.querySelector('[data-drone]');
const content = document.querySelector('.dossier-content');

if (companion && content) {
  const wideScreen = window.matchMedia('(min-width: 96rem)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  const headings = [...content.querySelectorAll('.chapter-title, .subsection > h3')].map((el) => ({
    el,
    inZone: el.closest('[data-drone-zone]') !== null,
  }));

  // Heading that counts as "active" once its top passes this share of the viewport
  const ACTIVATION_LINE = 0.35;
  // Band the drone stays in while following a heading (share of the viewport)
  const BAND_TOP = 0.22;
  // Resting position under reduced motion
  const STATIC_Y = 0.28;
  // Spring period in seconds: higher is slower
  const PERIOD_Y = 1.6;
  const PERIOD_X = 1.4;
  const MAX_AIM_DEG = 6;
  const MAX_POINTER_DEG = 5;
  const MAX_PITCH_DEG = 8;
  const POINTER_HOLD_MS = 1500;

  const state = {
    y: 0, vy: 0,
    x: 0, vx: 0,
    rot: 0,
    present: false,
    shown: false,
    pointerY: 0,
    pointerAt: -Infinity,
  };

  let frame = 0;
  let lastTime = 0;
  let enabled = false;

  // Layout size, unaffected by the transform
  const size = () => ({ w: companion.offsetWidth, h: companion.offsetHeight });

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const findActive = (viewportHeight) => {
    const line = viewportHeight * ACTIVATION_LINE;
    let active = null;
    for (const heading of headings) {
      if (heading.el.getBoundingClientRect().top <= line) active = heading;
      else break;
    }
    return active;
  };

  const setVars = () => {
    companion.style.setProperty('--drone-x', `${state.x.toFixed(2)}px`);
    companion.style.setProperty('--drone-y', `${state.y.toFixed(2)}px`);
    companion.style.setProperty('--drone-r', `${state.rot.toFixed(3)}deg`);
  };

  const setPresent = (present) => {
    if (present === state.present) return;
    state.present = present;
    companion.classList.toggle('is-present', present);
  };

  // Critically damped spring step
  const spring = (pos, vel, target, period, dt) => {
    const omega = (2 * Math.PI) / period;
    const acc = omega * omega * (target - pos) - 2 * omega * vel;
    const nextVel = vel + acc * dt;
    return [pos + nextVel * dt, nextVel];
  };

  const step = (time) => {
    frame = 0;
    if (!enabled || document.hidden) return;

    const dt = lastTime ? Math.min((time - lastTime) / 1000, 1 / 30) : 1 / 60;
    lastTime = time;

    const vh = window.innerHeight;
    const { w, h } = size();
    const active = findActive(vh);
    const present = Boolean(active && active.inZone);

    if (reducedMotion.matches) {
      setPresent(present);
      state.x = 0; state.vx = 0;
      state.y = vh * STATIC_Y; state.vy = 0;
      state.rot = 0;
      state.shown = present;
      setVars();
      return;
    }

    // Enter nose first from beyond the right edge
    if (present && !state.shown) {
      state.x = w * 1.25; state.vx = 0;
    }

    let targetY;
    let headingCenter = vh * ACTIVATION_LINE;
    if (present) {
      const rect = active.el.getBoundingClientRect();
      headingCenter = rect.top + rect.height / 2;
      const minY = vh * BAND_TOP;
      const maxY = Math.min(vh * ACTIVATION_LINE, vh - h - 16);
      targetY = clamp(headingCenter - h / 2, minY, maxY);
      if (!state.shown) state.y = targetY;
    } else {
      // Climb out over the top
      targetY = state.shown ? -h * 1.5 : state.y;
    }
    const targetX = 0;

    [state.y, state.vy] = spring(state.y, state.vy, targetY, PERIOD_Y, dt);
    [state.x, state.vx] = spring(state.x, state.vx, targetX, PERIOD_X, dt);

    // Positive rotation lifts the nose (the drone faces left)
    const droneCenter = state.y + h / 2;
    const droneLeft = companion.getBoundingClientRect().left;
    const contentRight = content.getBoundingClientRect().left + 120;
    const dx = Math.max(droneLeft - contentRight, 200);

    const pointerActive = finePointer.matches && time - state.pointerAt < POINTER_HOLD_MS;
    const aimDeg = pointerActive
      ? clamp((Math.atan2(droneCenter - state.pointerY, dx) * 180) / Math.PI, -MAX_POINTER_DEG, MAX_POINTER_DEG)
      : clamp((Math.atan2(droneCenter - headingCenter, dx) * 180) / Math.PI, -MAX_AIM_DEG, MAX_AIM_DEG);
    const pitchDeg = clamp(-state.vy * 0.012, -MAX_PITCH_DEG, MAX_PITCH_DEG);
    const targetRot = clamp(aimDeg + pitchDeg, -10, 10);
    state.rot += (targetRot - state.rot) * (1 - Math.exp(-dt / 0.25));

    setPresent(present);
    setVars();

    const settled =
      Math.abs(state.y - targetY) < 0.3 && Math.abs(state.vy) < 0.5 &&
      Math.abs(state.x - targetX) < 0.3 && Math.abs(state.vx) < 0.5 &&
      Math.abs(state.rot - targetRot) < 0.02 && !pointerActive;

    if (!present && settled) state.shown = false;
    else if (present) state.shown = true;

    if (!settled) frame = requestAnimationFrame(step);
  };

  const wake = () => {
    if (!enabled || frame || document.hidden) return;
    lastTime = 0;
    frame = requestAnimationFrame(step);
  };

  const onPointerMove = (event) => {
    if (event.pointerType !== 'mouse' || !state.present) return;
    state.pointerY = event.clientY;
    state.pointerAt = performance.now();
    wake();
  };

  const onVisibility = () => {
    companion.classList.toggle('is-paused', document.hidden);
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      wake();
    }
  };

  const enable = () => {
    enabled = true;
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    onVisibility();
    wake();
  };

  const disable = () => {
    enabled = false;
    cancelAnimationFrame(frame);
    frame = 0;
    window.removeEventListener('scroll', wake);
    window.removeEventListener('resize', wake);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('visibilitychange', onVisibility);
    setPresent(false);
    state.shown = false;
  };

  const update = () => (wideScreen.matches ? enable() : disable());

  wideScreen.addEventListener('change', update);
  reducedMotion.addEventListener('change', wake);
  update();
}
