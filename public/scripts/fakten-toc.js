// Active ToC highlighting for the Fakten page.
//
// The active section is the last one (in document order) whose top has passed
// the activation line. Chapters precede their subsections in the DOM, so this
// picks the deepest section the reader is in; its chapter is highlighted too.
document.addEventListener('DOMContentLoaded', () => {
  const tocLinks = document.querySelectorAll('[data-toc-link]');
  const sections = [...document.querySelectorAll('.chapter, .subsection, #quellenverzeichnis')];

  if (!tocLinks.length || !sections.length) return;

  // Distance from the viewport top a section's top must pass to become active:
  // just below the fixed header, past the 5rem scroll-margin of anchor jumps
  const ACTIVATION_LINE_PX = 120;

  let activeId = undefined;
  let frame = 0;

  const findActive = () => {
    // At the bottom, the last sections may never reach the line
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) return sections[sections.length - 1].id;

    let id = null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= ACTIVATION_LINE_PX) id = section.id;
      else break;
    }
    return id;
  };

  const update = () => {
    frame = 0;
    const id = findActive();
    if (id === activeId) return;
    activeId = id;

    const activeSection = id ? document.getElementById(id) : null;
    tocLinks.forEach((link) => {
      const linkId = link.getAttribute('data-toc-link');
      const isActive = linkId === id;
      const isParentActive = Boolean(
        activeSection && linkId?.startsWith('kapitel-') && activeSection.closest(`#${linkId}`)
      );
      link.classList.toggle('is-active', isActive || isParentActive);
    });
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  update();
});
