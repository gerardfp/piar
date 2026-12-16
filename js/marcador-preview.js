(() => {
  const panel = document.getElementById('marcador-preview');
  const reloj = panel.querySelector('[data-reloj]');
  const puntos = panel.querySelector('[data-puntos]');
  const boton = panel.querySelector('[data-pulsar]');
  const reiniciar = panel.querySelector('[data-reiniciar]');
  const estado = panel.querySelector('[role="status"]');
  let fin = null;
  let intervalo;

  function actualizar() {
    const segundos = Math.ceil((fin - performance.now()) / 1000);
    if (segundos > 0) {
      reloj.textContent = 'Tiempo: ' + segundos;
      return;
    }
    clearInterval(intervalo);
    reloj.textContent = '¡Fin!';
    boton.disabled = true;
    estado.textContent = 'Has conseguido ' + puntos.textContent + ' puntos.';
  }

  boton.addEventListener('click', () => {
    if (fin === null) {
      fin = performance.now() + 10000;
      intervalo = setInterval(actualizar, 100);
    }
    actualizar();
    if (!boton.disabled) puntos.textContent = Number(puntos.textContent) + 1;
  });

  reiniciar.addEventListener('click', () => {
    clearInterval(intervalo);
    fin = null;
    reloj.textContent = 'Tiempo: 10';
    puntos.textContent = '0';
    estado.textContent = '';
    boton.disabled = false;
    boton.focus({ preventScroll: true });
  });

  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (event.key.toLowerCase() !== 'a' && event.key !== ' ') return;
    if (event.target !== document.body && event.target !== boton) return;
    const rect = boton.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
    event.preventDefault();
    if (!event.repeat) boton.click();
  });
})();
