document.addEventListener('DOMContentLoaded', () => {
  const copyButtons = document.querySelectorAll('[data-copy-target]');

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.copyTarget;
      const defaultLabel = btn.dataset.defaultLabel || 'Kopieren';
      const copiedLabel = btn.dataset.copiedLabel || 'Kopiert ✓';
      const targetElement = document.getElementById(targetId);

      if (!targetElement) return;

      try {
        await navigator.clipboard.writeText(targetElement.textContent.trim());
        btn.textContent = copiedLabel;
        btn.classList.add('copied');

        setTimeout(() => {
          btn.textContent = defaultLabel;
          btn.classList.remove('copied');
        }, 2000);
      } catch (error) {
        console.error('Fehler beim Kopieren:', error);
      }
    });
  });
});
