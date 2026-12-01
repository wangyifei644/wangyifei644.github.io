(() => {
  const strip = document.getElementById('film-cells');
  const frames = Array.from({length: 10}, (_, index) => {
    const frame = document.createElement('i');
    frame.textContent = String(index + 1).padStart(2, '0');
    return frame;
  });
  strip.append(...frames);

  const button = document.getElementById('sound-switch');
  const label = button.querySelector('.sound-label');
  let audio;
  let enabled = false;
  let previousCount = null;

  function play(notes) {
    if (!enabled || !audio || audio.state !== 'running') return;
    notes.forEach(([pitch, delay, length]) => {
      const start = audio.currentTime + delay;
      const voice = audio.createOscillator();
      const envelope = audio.createGain();
      voice.type = 'sine';
      voice.frequency.value = pitch;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(0.075, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + length);
      voice.connect(envelope).connect(audio.destination);
      voice.start(start);
      voice.stop(start + length + 0.03);
      voice.onended = () => { voice.disconnect(); envelope.disconnect(); };
    });
  }

  function setSound(value) {
    enabled = value;
    label.textContent = value ? '音效开' : '音效关';
    const description = value ? '关闭游戏音效' : '开启游戏音效';
    button.title = description;
    button.setAttribute('aria-label', description);
    button.setAttribute('aria-pressed', String(value));
  }
  button.addEventListener('click', async () => {
    if (enabled) {
      setSound(false);
      return;
    }
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      await audio.resume();
      setSound(true);
      play([[523.25, 0, .25], [783.99, .12, .45]]);
    } catch {
      label.textContent = '音效不可用';
      button.setAttribute('aria-label', '此浏览器无法播放音效');
      button.title = '此浏览器无法播放音效';
      button.disabled = true;
    }
  });

  window.addEventListener('shop:hint', () => {
    const map = document.getElementById('walk-map');
    const rect = map.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      map.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'center'
      });
    }
  });

  window.addEventListener('shop:unwrap', ({detail}) => {
    if (detail.index === 1) play([[1046.5, 0, .45], [1568, .02, .5], [1046.5, .22, .55]]);
    if (detail.index === 3) play([[150, 0, .06], [88, .055, .07]]);
  });
  window.addEventListener('shop:inspect', () => play([[440, 0, .17], [554.37, .075, .21]]));
  window.addEventListener('shop:progress', ({detail}) => {
    const found = new Set(detail.found);
    frames.forEach((frame, index) => frame.classList.toggle('filled', found.has(index)));
    if (previousCount !== null && found.size > previousCount) {
      play([[659.25, 0, .25], [783.99, .12, .3], [1046.5, .25, .6]]);
    }
    previousCount = found.size;
  });
})();
