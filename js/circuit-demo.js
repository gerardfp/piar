(() => {
  const panel = document.querySelector('.circuit-demo');
  const mode = panel.dataset.demo;
  const piano = mode === 'piano';
  const cascade = mode === 'cascada';
  const keyboard = mode === 'buzzer';
  const notes = ['Do', 'Re', 'Mi', 'Fa'];
  const keys = cascade ? ['Avanzar'] : ['A', 'S', 'D', 'F'];
  const instructions = {
    buzzer: 'Pulsa los botones o usa A, S, D y F para tocar cada nota.',
    tira: 'Pulsa la tecla situada bajo la luz. Si fallas, espera 0,4 segundos.',
    cascada: 'Pulsa Avanzar o la barra espaciadora para bajar las luces una fila.',
    piano: 'Toca la luz de la fila inferior con A, S, D y F. Cada fallo bloquea las teclas durante 0,8 segundos.'
  };
  panel.innerHTML = `
    <h3 class="step-title">Prueba el resultado final</h3>
    <p>${instructions[mode]}</p>
    <div class="demo-board">
      ${piano ? '<div class="demo-score"></div>' : ''}
      <div class="demo-lights"></div>
      <div class="demo-keys"></div>
      <output></output>
      ${piano ? '<button class="btn btn-primary" type="button">Empezar</button>' : ''}
    </div>`;
  const message = panel.querySelector('output');
  const score = panel.querySelector('.demo-score');
  const start = panel.querySelector('button');
  const lights = panel.querySelector('.demo-lights');
  const randomColumn = () => Math.floor(Math.random() * 4);
  const rows = Array.from({ length: keyboard ? 0 : piano || cascade ? 3 : 1 }, randomColumn);
  let audio;
  let points = 0;
  let deadline = 0;
  let timer;
  let penalty;

  function play(note, ms) {
    if (!window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const hz = { 'Do grave': 130.81, Do: 261.63, Re: 293.66, Mi: 329.63, Fa: 349.23 }[note];
    const gain = audio.createGain();
    gain.gain.value = 0.08;
    const oscillator = audio.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.value = hz;
    oscillator.connect(gain).connect(audio.destination);
    oscillator.addEventListener('ended', () => {
      oscillator.disconnect();
      gain.disconnect();
    }, { once: true });
    oscillator.start();
    oscillator.stop(audio.currentTime + ms / 1000);
  }

  function render() {
    lights.replaceChildren();
    rows.forEach(column => {
      for (let i = 0; i < 4; i++) {
        const led = document.createElement('span');
        if (column === i) led.className = 'lit';
        lights.append(led);
      }
    });
    lights.setAttribute('aria-label', rows.map((col, i) =>
      `Fila ${i + 1}: ${col < 0 ? 'apagada' : cascade ? col + 1 : keys[col]}`).join(', '));
    buttons.forEach(button => button.disabled = piano && !deadline);
    if (piano) updateScore();
  }

  function updateScore() {
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    score.textContent = `Tiempo: ${deadline ? remaining : 15} s · Puntos: ${points}`;
  }

  function tick() {
    if (Date.now() >= deadline) {
      clearInterval(timer);
      clearTimeout(penalty);
      penalty = null;
      panel.classList.remove('miss');
      rows.fill(-1);
      message.textContent = `¡Fin! Puntos: ${points}`;
      render();
      deadline = 0;
      buttons.forEach(button => button.disabled = true);
      return;
    }
    updateScore();
  }

  start?.addEventListener('click', () => {
    clearInterval(timer);
    clearTimeout(penalty);
    penalty = null;
    panel.classList.remove('miss');
    points = 0;
    deadline = Date.now() + 15000;
    rows.forEach((_, i) => rows[i] = randomColumn());
    start.textContent = 'Reiniciar';
    message.textContent = '¡Adelante!';
    timer = setInterval(tick, 250);
    render();
  });

  function press(index) {
    if (penalty || (piano && !deadline)) return;
    if (piano && Date.now() >= deadline) return tick();
    if (keyboard) {
      message.textContent = notes[index];
      play(notes[index], 120);
      return;
    }
    if (!cascade && rows.at(-1) !== index) {
      panel.classList.add('miss');
      message.textContent = 'Fallo · espera';
      penalty = setTimeout(() => {
        panel.classList.remove('miss');
        message.textContent = 'Inténtalo de nuevo';
        penalty = null;
      }, piano ? 800 : 400);
      if (piano) play('Do grave', 200);
      return;
    }
    rows.pop();
    rows.unshift(randomColumn());
    points++;
    message.textContent = cascade ? `Paso ${points}` : piano ? notes[index] : `Aciertos: ${points}`;
    render();
    if (piano) play(notes[index], 90);
  }

  const buttons = keys.map((key, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = keyboard ? `${key} · ${notes[i]}` : key;
    button.addEventListener('click', () => press(i));
    panel.querySelector('.demo-keys').append(button);
    return button;
  });
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, [contenteditable]')) return;
    const index = cascade && event.key === ' ' ? 0 : keys.indexOf(event.key.toUpperCase());
    const rect = panel.getBoundingClientRect();
    if (index < 0 || rect.bottom < 0 || rect.top > innerHeight || buttons[index].disabled) return;
    if (cascade && event.target.closest('a, button')) return;
    event.preventDefault();
    if (!event.repeat) buttons[index].click();
  });
  render();
})();
