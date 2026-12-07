(() => {
  'use strict';

  const lines = [
    'Hay recuerdos de mi infancia que siempre voy a llevar conmigo. Como cuando salías de trabajar en Carrefour y yo te esperaba, o cuando para poder dormirme necesitaba tocarte la oreja.',
    'Son pequeños momentos que guardo con muchísimo cariño y que significan mucho para mí.',
    'Te amo mucho, pa. Estoy muy agradecido de que seas mi papá.',
    'A veces quisiera que pudieras verte desde mi perspectiva, a través de mis ojos, para que así sepas lo valioso, importante y amado que sos para mí.',
    'No importa cuánta distancia haya entre nosotros, siempre vas a tener un lugar enorme en mi corazón.',
    'Te amo mucho, papi.',
    '¡Feliz cumpleaños!',
    'Con todo mi amor, tu hijo Lauti.'
  ];

  const $ = (id) => document.getElementById(id);
  const welcome = $('welcome');
  const letterScene = $('letter-scene');
  const finale = $('finale');
  const body = $('letter-body');
  const ending = $('letter-ending');
  const skip = $('skip-button');
  const musicButton = $('music-button');
  const musicLabel = $('music-label');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let typingTimer = null;
  let openingTimer = null;
  let sceneTimer = null;
  let typingRun = 0;
  let music = null;

  function seededRandom(seed) {
    let state = seed;
    return () => ((state = (state * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  function makeStars() {
    const random = seededRandom(1986);
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 34; i += 1) {
      const star = document.createElement('i');
      star.className = 'star';
      star.style.setProperty('--x', `${(random() * 100).toFixed(1)}%`);
      star.style.setProperty('--y', `${(random() * 100).toFixed(1)}%`);
      star.style.setProperty('--size', `${(1 + random() * 2.2).toFixed(1)}px`);
      star.style.setProperty('--opacity', (0.2 + random() * 0.55).toFixed(2));
      star.style.setProperty('--duration', `${(2.5 + random() * 3).toFixed(1)}s`);
      star.style.setProperty('--delay', `${(-random() * 5).toFixed(1)}s`);
      fragment.appendChild(star);
    }
    $('night-sky').appendChild(fragment);
  }

  function makeCelebration() {
    const container = $('celebration');
    if (container.childElementCount || reducedMotion.matches) return;
    const random = seededRandom(904);
    const fragment = document.createDocumentFragment();
    const colors = ['#d6ae6a', '#f0d49e', '#fff1d5', '#b87778'];
    for (let i = 0; i < 40; i += 1) {
      const piece = document.createElement('span');
      const isHeart = i % 7 === 0;
      piece.className = `confetti${isHeart ? ' heart' : ''}`;
      if (isHeart) piece.textContent = '♥';
      piece.style.setProperty('--x', `${(random() * 100).toFixed(1)}%`);
      piece.style.setProperty('--w', isHeart ? `${(14 + random() * 13).toFixed(0)}px` : `${(3 + random() * 4).toFixed(1)}px`);
      piece.style.setProperty('--h', `${(7 + random() * 9).toFixed(1)}px`);
      piece.style.setProperty('--color', colors[Math.floor(random() * colors.length)]);
      piece.style.setProperty('--rotation', `${Math.floor(random() * 360)}deg`);
      piece.style.setProperty('--duration', `${(5 + random() * 4).toFixed(1)}s`);
      piece.style.setProperty('--delay', `${(-random() * 9).toFixed(1)}s`);
      piece.style.setProperty('--drift', `${(random() * 110 - 55).toFixed(0)}px`);
      fragment.appendChild(piece);
    }
    container.appendChild(fragment);
  }

  function makeMusic() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    try {
      const context = new AudioContext();
      const master = context.createGain();
      master.gain.value = 0.16;
      master.connect(context.destination);
      const notes = [
        [0, 261.63], [0.5, 329.63], [1, 392], [1.5, 329.63],
        [2, 220], [2.5, 261.63], [3, 329.63], [3.5, 261.63],
        [4, 174.61], [4.5, 261.63], [5, 349.23], [5.5, 329.63],
        [6, 196], [6.5, 246.94], [7, 293.66], [7.5, 392],
        [8, 261.63], [8.5, 329.63], [9, 392], [9.5, 523.25],
        [10, 220], [10.5, 329.63], [11, 261.63], [11.5, 220],
        [12, 174.61], [12.5, 261.63], [13, 349.23], [13.5, 261.63],
        [14, 196], [14.5, 246.94], [15, 261.63], [15.5, 196]
      ];
      let interval = null;
      let nextLoop = 0;
      const loopLength = 16;

      function playTone(frequency, when, length, volume) {
        const envelope = context.createGain();
        envelope.gain.setValueAtTime(0.0001, when);
        envelope.gain.exponentialRampToValueAtTime(volume, when + 0.012);
        envelope.gain.exponentialRampToValueAtTime(0.0001, when + length);
        envelope.connect(master);
        [[1, 0.62], [2, 0.17], [3, 0.055]].forEach(([multiple, level]) => {
          const oscillator = context.createOscillator();
          oscillator.type = 'sine';
          oscillator.frequency.setValueAtTime(frequency * multiple, when);
          const harmonic = context.createGain();
          harmonic.gain.value = level;
          oscillator.connect(harmonic).connect(envelope);
          oscillator.start(when);
          oscillator.stop(when + length + 0.03);
        });
      }

      function schedule() {
        while (nextLoop < context.currentTime + 1.5) {
          const start = nextLoop;
          notes.forEach(([offset, frequency]) => playTone(frequency, start + offset, 1.25, 0.28));
          [[0, 130.81], [4, 110], [8, 87.31], [12, 98]].forEach(([offset, frequency]) => {
            playTone(frequency, start + offset, 3.7, 0.13);
          });
          nextLoop += loopLength;
        }
      }

      return {
        async start() {
          await context.resume();
          nextLoop = context.currentTime + 0.05;
          schedule();
          if (!interval) interval = window.setInterval(schedule, 1000);
        },
        async toggle(muted) {
          if (!muted) await context.resume();
          master.gain.setTargetAtTime(muted ? 0 : 0.16, context.currentTime, 0.08);
        }
      };
    } catch (_) {
      return null;
    }
  }

  function finishTyping() {
    window.clearTimeout(typingTimer);
    typingRun += 1;
    body.replaceChildren();
    lines.forEach((line, index) => {
      const paragraph = document.createElement('p');
      paragraph.textContent = line;
      if (index === lines.length - 1) paragraph.className = 'signoff';
      body.appendChild(paragraph);
    });
    ending.hidden = false;
    skip.hidden = true;
  }

  function typeLetter() {
    if (reducedMotion.matches) {
      finishTyping();
      return;
    }
    const run = ++typingRun;
    let paragraphIndex = 0;
    let characterIndex = 0;
    let paragraph = document.createElement('p');
    body.appendChild(paragraph);
    function next() {
      if (run !== typingRun) return;
      const text = Array.from(lines[paragraphIndex]);
      if (characterIndex < text.length) {
        paragraph.textContent += text[characterIndex++];
        typingTimer = window.setTimeout(next, /[.!?]/.test(text[characterIndex - 1]) ? 180 : 19);
      } else if (paragraphIndex < lines.length - 1) {
        paragraphIndex += 1;
        characterIndex = 0;
        paragraph = document.createElement('p');
        if (paragraphIndex === lines.length - 1) paragraph.className = 'signoff';
        body.appendChild(paragraph);
        typingTimer = window.setTimeout(next, 400);
      } else {
        ending.hidden = false;
        skip.hidden = true;
      }
    }
    next();
  }

  function showScene(from, to, delay) {
    from.classList.add('leaving');
    sceneTimer = window.setTimeout(() => {
      from.hidden = true;
      from.classList.remove('leaving');
      to.hidden = false;
      to.classList.add('entering');
      window.scrollTo(0, 0);
      const heading = to.querySelector('h2');
      if (heading) heading.setAttribute('tabindex', '-1');
      if (heading) heading.focus({ preventScroll: true });
    }, delay);
  }

  $('open-button').addEventListener('click', async () => {
    $('open-button').disabled = true;
    musicButton.classList.remove('on-welcome');
    if (!music) music = makeMusic();
    if (music && musicButton.hidden) {
      try {
        await music.start();
        musicButton.hidden = false;
      } catch (_) {
        music = null;
      }
    }
    $('envelope').classList.add('is-opening');
    openingTimer = window.setTimeout(() => {
      showScene(welcome, letterScene, reducedMotion.matches ? 0 : 650);
      window.setTimeout(typeLetter, reducedMotion.matches ? 0 : 700);
    }, reducedMotion.matches ? 0 : 1250);
  });

  skip.addEventListener('click', finishTyping);

  $('surprise-button').addEventListener('click', () => {
    makeCelebration();
    showScene(letterScene, finale, reducedMotion.matches ? 0 : 700);
  });

  $('replay-button').addEventListener('click', () => {
    window.clearTimeout(openingTimer);
    window.clearTimeout(sceneTimer);
    window.clearTimeout(typingTimer);
    typingRun += 1;
    body.replaceChildren();
    ending.hidden = true;
    skip.hidden = false;
    finale.hidden = true;
    finale.classList.remove('entering');
    letterScene.hidden = true;
    letterScene.classList.remove('entering');
    welcome.hidden = false;
    musicButton.classList.add('on-welcome');
    $('envelope').classList.remove('is-opening');
    $('open-button').disabled = false;
    window.scrollTo(0, 0);
    $('open-button').focus({ preventScroll: true });
  });

  musicButton.addEventListener('click', async () => {
    if (!music) return;
    const muted = musicButton.getAttribute('aria-pressed') === 'true';
    try {
      await music.toggle(muted);
      musicButton.setAttribute('aria-pressed', String(!muted));
      musicButton.setAttribute('aria-label', muted ? 'Activar música' : 'Silenciar música');
      musicLabel.textContent = muted ? 'Música: no' : 'Música: sí';
    } catch (_) { /* Audio may become unavailable if the device changes output. */ }
  });

  makeStars();
})();
