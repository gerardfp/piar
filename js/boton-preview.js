{
  const preview = document.querySelector('#boton-preview');
  const mode = preview.querySelector('select');
  const button = preview.querySelector('button');
  const help = preview.querySelector('p');
  const status = preview.querySelector('output');
  const held = new Set();
  let lit = false;

  function showLight(on) {
    lit = on;
    preview.classList.toggle('encendido', on);
    status.textContent = on ? 'LED encendido' : 'LED apagado';
  }

  function press(input) {
    if (held.has(input)) return;
    held.add(input);
    showLight(mode.value === 'linterna' || !lit);
  }

  function release(input) {
    if (held.delete(input) && mode.value === 'linterna') {
      showLight(held.size > 0);
    }
  }

  mode.addEventListener('change', () => {
    held.clear();
    showLight(false);
    help.textContent = mode.value === 'linterna'
      ? 'Mantén pulsado el botón o la tecla A para encender el LED.'
      : 'Pulsa el botón o la tecla A una vez para encender el LED y otra para apagarlo.';
  });

  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    button.setPointerCapture(event.pointerId);
    press(event.pointerId);
  });
  button.addEventListener('lostpointercapture', (event) => release(event.pointerId));

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const activatesButton = event.target === button && (key === ' ' || key === 'enter');
    const pressesA = key === 'a' && !event.target.closest('input, textarea, select, [contenteditable]');
    if ((!activatesButton && !pressesA) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) press(key);
  });
  window.addEventListener('keyup', (event) => release(event.key.toLowerCase()));
  window.addEventListener('blur', () => {
    held.clear();
    if (mode.value === 'linterna') showLight(false);
  });

  // Assistive technology can activate the button without pointer or key events.
  button.addEventListener('click', (event) => {
    if (event.detail !== 0) return;
    press('click');
    if (mode.value === 'linterna') {
      window.setTimeout(() => release('click'), 250);
    } else {
      release('click');
    }
  });
}
