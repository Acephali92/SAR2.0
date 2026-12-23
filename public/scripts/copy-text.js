// Kopierknöpfe: <button class="hidden …" data-copy-text="…"><span data-copy-label>…</span></button>
// Die Knöpfe tragen die Klasse `hidden` und erscheinen (als `inline-flex`) nur, wenn die
// Zwischenablage verfügbar ist. Rückmeldung sichtbar im Knopf und für Screenreader über [data-copy-status].
document.addEventListener('DOMContentLoaded', () => {
  if (!navigator.clipboard) return;
  const status = document.querySelector('[data-copy-status]');

  document.querySelectorAll('[data-copy-text]').forEach((button) => {
    const label = button.querySelector('[data-copy-label]');
    const original = label ? label.textContent : '';
    let timer;
    button.classList.replace('hidden', 'inline-flex');

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copyText);
      } catch {
        if (status) status.textContent = 'Kopieren nicht möglich. Bitte markieren Sie den Text.';
        return;
      }
      const message = button.dataset.copyDone || 'Kopiert';
      if (label) label.textContent = 'Kopiert';
      if (status) status.textContent = message;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (label) label.textContent = original;
        if (status) status.textContent = '';
      }, 2500);
    });
  });
});
