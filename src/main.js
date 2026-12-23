// ======================================================
// 1. Player de música com arquivo próprio em loop
// ======================================================
class MusicPlayer {
  constructor(audioEl) {
    this.audio = audioEl;
    this.audio.volume = 0.25;
  }

  get isPlaying() {
    return !this.audio.paused;
  }

  async start() {
    await this.audio.play();
  }

  pause() {
    this.audio.pause();
  }

  async toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    await this.start();
    return true;
  }
}

// ======================================================
// 2. Corações caindo em Canvas (suave para celular)
// ======================================================
function initFallingHearts() {
  const canvas = document.getElementById('hearts-canvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const colors = [
    'rgba(244, 114, 182, 0.45)',
    'rgba(251, 207, 232, 0.40)',
    'rgba(219, 39, 119, 0.35)',
    'rgba(255, 182, 217, 0.42)',
  ];

  const hearts = Array.from({ length: 24 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    size: 7 + (i % 5) * 2.4,
    speedY: 0.00055 + Math.random() * 0.00075,
    swayAmp: 0.008 + Math.random() * 0.012,
    swaySpeed: 0.8 + Math.random() * 1.2,
    phase: Math.random() * Math.PI * 2,
    rot: (Math.random() - 0.5) * 0.4,
    color: colors[i % colors.length],
  }));

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawHeart(x, y, size, rotation, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s * 0.6);
    ctx.bezierCurveTo(-s * 1.2, -s * 0.3, -s * 0.6, -s * 1.4, 0, -s * 0.5);
    ctx.bezierCurveTo(s * 0.6, -s * 1.4, s * 1.2, -s * 0.3, 0, s * 0.6);
    ctx.fill();
    ctx.restore();
  }

  let lastTime = performance.now();
  function animate(now) {
    const dt = Math.min(now - lastTime, 50);
    lastTime = now;
    const t = now * 0.001;

    ctx.clearRect(0, 0, width, height);

    for (const h of hearts) {
      h.y += h.speedY * (dt / 16.67);
      if (h.y > 1.08) {
        h.y = -0.06;
        h.x = Math.random();
      }
      const px = (h.x + Math.sin(t * h.swaySpeed + h.phase) * h.swayAmp) * width;
      const py = h.y * height;
      drawHeart(px, py, h.size, h.rot + Math.sin(t + h.phase) * 0.12, h.color);
    }

    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  requestAnimationFrame(animate);
}

// ======================================================
// 3. Regra de data: 23/12/2026 vs após 23/12/2026
// ======================================================
function renderDateMessage() {
  const titleEl = document.getElementById('date-message');
  const subEl = document.getElementById('date-sub');

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startMidnight = new Date(2026, 10, 23); // 23/11/2026 (mês 10 = novembro)
  const oneMonthCutoff = new Date(2026, 11, 23); // 23/12/2026 (mês 11 = dezembro)

  if (todayMidnight <= oneMonthCutoff) {
    titleEl.textContent = 'Hoje faz 1 mês que nos conhecemos ❤️';
    subEl.textContent = 'Desde 23/11/2026';
  } else {
    const days = Math.floor((todayMidnight - startMidnight) / 86400000);
    titleEl.textContent = `${days} dias desde que nos conhecemos ❤️`;
    subEl.textContent = 'Contando cada dia desde 23/11/2026';
  }
}

// ======================================================
// 4. Fluxo interativo (Envelope -> Motivos -> Final)
// ======================================================
function initApp() {
  initFallingHearts();
  renderDateMessage();

  const musicBox = new MusicPlayer(document.getElementById('bg-music'));
  const envelopeScreen = document.getElementById('envelope-screen');
  const letterScreen = document.getElementById('letter-screen');
  const envelopeBtn = document.getElementById('envelope-btn');
  const musicToggleBtn = document.getElementById('music-toggle');
  const musicIcon = document.getElementById('music-icon');
  const musicLabel = document.getElementById('music-label');

  const firstReasons = [
    'Você é linda ❤️',
    'Você é inteligente ❤️',
    'Você é estudiosa ❤️',
  ];

  const extraReasons = [
    'Você é cheirosa ❤️',
    'Você é esperta ❤️',
    'O seu caráter como pessoa ❤️',
    'Você é educada ❤️',
    'Você é simpática ❤️',
    'Você é uma pessoa incrível de se ter por perto ❤️',
    'Eu estou apaixonado por você ❤️',
    'A cada dia que passa, meu amor por você só aumenta ❤️',
    'Espero te ver logo, meu amor, estou morrendo de saudades ❤️',
    'Quero poder te ver logo, quero poder sentir o seu cheiro de perto, poder te abraçar, te ouvir ❤️',
  ];

  const privateReasons = [
    'Corpão violão ❤️',
    'Corpo que para mim não tem defeito ❤️',
    'Uns peitos que pqp amor ❤️',
    'E além de tudo isso, é uma gostosa que me excita ❤️',
  ];

  let phase = 'first'; // 'first' | 'twist' | 'extra' | 'private-warning' | 'private' | 'finale'
  let cardIndex = 0;
  let envelopeOpened = false;
  let isTransitioning = false;

  const reasonsSection = document.getElementById('reasons-section');
  const reasonsHeading = document.getElementById('reasons-heading');
  const reasonStage = document.getElementById('reason-stage');
  const twistSection = document.getElementById('twist-section');
  const moreBtn = document.getElementById('more-btn');
  const privateWarningSection = document.getElementById('private-warning-section');
  const privateContinueBtn = document.getElementById('private-continue-btn');
  const finaleSection = document.getElementById('finale');
  const finaleLine1 = document.getElementById('finale-line-1');
  const surprisePhoto = document.getElementById('surprise-photo');
  const surprisePhoto2 = document.getElementById('surprise-photo-2');
  const surprisePhoto3 = document.getElementById('surprise-photo-3');

  function updateMusicButton(playing) {
    musicToggleBtn.setAttribute('aria-pressed', String(!playing));
    musicToggleBtn.setAttribute('aria-label', playing ? 'Pausar música' : 'Tocar música');
    musicIcon.textContent = playing ? '🔊' : '🔇';
    musicLabel.textContent = playing ? 'Pausar' : 'Tocar';
  }

  function getActiveList() {
    if (phase === 'first') return firstReasons;
    if (phase === 'extra') return extraReasons;
    return privateReasons;
  }

  function renderCurrentCard() {
    const list = getActiveList();
    const phrase = list[cardIndex];

    const cardBtn = document.createElement('button');
    cardBtn.type = 'button';
    cardBtn.className = 'reason-card';

    const badge = document.createElement('span');
    badge.className = 'reason-badge';
    badge.textContent = `Carta ${cardIndex + 1} de ${list.length}`;

    const text = document.createElement('p');
    text.className = 'reason-phrase';
    text.textContent = phrase;

    const tap = document.createElement('span');
    tap.className = 'reason-tap';
    tap.textContent =
      phase === 'private' && cardIndex === list.length - 1
        ? 'Toque para ver a surpresa final 💌'
        : 'Toque para abrir a próxima 💌';

    cardBtn.appendChild(badge);
    cardBtn.appendChild(text);
    cardBtn.appendChild(tap);

    cardBtn.addEventListener('click', () => {
      if (isTransitioning) return;
      isTransitioning = true;
      cardBtn.classList.add('leaving');

      window.setTimeout(() => {
        isTransitioning = false;
        advanceCard();
      }, 220);
    });

    reasonStage.innerHTML = '';
    reasonStage.appendChild(cardBtn);
  }

  function advanceCard() {
    if (phase === 'first') {
      if (cardIndex < firstReasons.length - 1) {
        cardIndex += 1;
        renderCurrentCard();
      } else {
        phase = 'twist';
        reasonsSection.classList.add('hidden');
        twistSection.classList.remove('hidden');
      }
      return;
    }

    if (phase === 'extra') {
      if (cardIndex < extraReasons.length - 1) {
        cardIndex += 1;
        renderCurrentCard();
      } else {
        phase = 'private-warning';
        reasonsSection.classList.add('hidden');
        privateWarningSection.classList.remove('hidden');
      }
      return;
    }

    if (phase === 'private') {
      if (cardIndex < privateReasons.length - 1) {
        cardIndex += 1;
        renderCurrentCard();
      } else {
        phase = 'finale';
        reasonsSection.classList.add('hidden');
        finaleSection.classList.remove('hidden');
        window.setTimeout(() => {
          finaleLine1.classList.add('visible');
        }, 250);

        window.setTimeout(() => {
          surprisePhoto.classList.add('visible');
        }, 1200);

        window.setTimeout(() => {
          surprisePhoto2.classList.add('visible');
        }, 2100);

        window.setTimeout(() => {
          surprisePhoto3.classList.add('visible');
        }, 3000);
      }
    }
  }

  renderCurrentCard();

  envelopeBtn.addEventListener('click', async () => {
    if (envelopeOpened) return;
    envelopeOpened = true;

    envelopeBtn.classList.add('opening');

    // Inicia a música diretamente no gesto de toque
    try {
      await musicBox.start();
      updateMusicButton(true);
    } catch {
      updateMusicButton(false);
    }

    musicToggleBtn.classList.remove('hidden');

    window.setTimeout(() => {
      envelopeScreen.classList.add('hidden');
      letterScreen.classList.remove('hidden');
    }, 780);
  });

  musicToggleBtn.addEventListener('click', async () => {
    const playing = await musicBox.toggle();
    updateMusicButton(playing);
  });

  moreBtn.addEventListener('click', () => {
    phase = 'extra';
    cardIndex = 0;
    twistSection.classList.add('hidden');
    reasonsHeading.textContent = 'Mais motivos pelos quais gosto de você';
    reasonsSection.classList.remove('hidden');
    renderCurrentCard();
  });

  privateContinueBtn.addEventListener('click', () => {
    phase = 'private';
    cardIndex = 0;
    privateWarningSection.classList.add('hidden');
    reasonsHeading.textContent = 'Só para você 🤫';
    reasonsSection.classList.remove('hidden');
    renderCurrentCard();
  });
}

document.addEventListener('DOMContentLoaded', initApp);
