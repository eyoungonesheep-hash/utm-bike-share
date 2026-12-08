(() => {
  const music = document.querySelector('#map-music');
  const buttons = document.querySelectorAll('[data-music-toggle]');
  const notices = document.querySelectorAll('[data-music-status]');

  function updateButtons() {
    const playing = !music.paused && !music.ended;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(playing));
      button.title = playing ? 'Pause map music' : 'Play map music';
    }
  }

  function announce(message) {
    for (const notice of notices) notice.textContent = message;
  }

  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      announce('');
      if (!music.paused) {
        music.pause();
        return;
      }
      try {
        await music.play();
      } catch (error) {
        if (error.name !== 'AbortError') announce('Map music could not play. Try again.');
      }
      updateButtons();
    });
  }
  for (const event of ['play', 'pause', 'ended', 'error']) {
    music.addEventListener(event, updateButtons);
  }
  window.addEventListener('pagehide', () => music.pause());
  updateButtons();
})();
