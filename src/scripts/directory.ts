const rows = document.querySelectorAll<HTMLElement>('[data-call-row]');
for (const row of rows) {
  const button = row.querySelector<HTMLButtonElement>('button[data-copy]');
  const label = button?.querySelector('[data-copy-label]');
  const status = row.querySelector('.copy-result');
  const number = button?.dataset.copy;
  if (!button || !number || !label || !status || !navigator.clipboard?.writeText) continue;

  button.hidden = false;
  let timer: number;
  let pending = false;
  button.addEventListener('click', async () => {
    if (pending) return;
    pending = true;
    clearTimeout(timer);
    status.classList.add('utility-sr');
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(number);
      button.setAttribute('data-copied', '');
      label.textContent = 'Copied';
      status.textContent = `Copied ${number}`;
      timer = window.setTimeout(() => {
        button.removeAttribute('data-copied');
        label.textContent = 'Copy';
        status.textContent = '';
      }, 1450);
    } catch {
      button.removeAttribute('data-copied');
      label.textContent = 'Copy';
      const text = row.querySelector('.utility-phone')?.lastChild;
      if (text?.textContent?.trim() === number && (document.activeElement === button || document.activeElement === document.body)) {
        const range = document.createRange();
        range.selectNodeContents(text);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      status.classList.remove('utility-sr');
      status.textContent = 'Copying is blocked. Select and copy the number manually.';
    } finally {
      pending = false;
    }
  });
}
